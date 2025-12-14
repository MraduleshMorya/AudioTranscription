import { Request, Response } from 'express';
import Transcription from '../models/Transcription.model';
import { downloadAudio, retryOperation } from '../services/audio.service';
import { transcribeWithAzureWithRetry } from '../services/azure-speech.service';

export interface AzureTranscriptionRequest {
  audioUrl: string;
  language?: string;
}

export interface AzureTranscriptionResponse {
  id: string;
  message?: string;
}

/**
 * POST /azure-transcription
 * Transcribe audio using Azure Speech-to-Text service
 */
export const createAzureTranscription = async (req: Request, res: Response): Promise<void> => {
  try {
    const { audioUrl, language }: AzureTranscriptionRequest = req.body;

    if (!audioUrl) {
      res.status(400).json({ error: 'audioUrl is required' });
      return;
    }

    // Download audio (mocked)
    const audioBuffer = await retryOperation(() => downloadAudio(audioUrl));

    // Transcribe with Azure (or mock if credentials unavailable)
    const transcription = await transcribeWithAzureWithRetry(
      audioUrl,
      { language: language || 'en-US' },
      3
    );

    // Save to MongoDB
    const transcriptionRecord = new Transcription({
      audioUrl,
      transcription,
      source: 'azure',
      createdAt: new Date(),
    });

    const savedRecord = await transcriptionRecord.save();

    res.status(201).json({
      id: savedRecord._id.toString(),
      message: 'Azure transcription created successfully',
    });
  } catch (error) {
    console.error('Error creating Azure transcription:', error);
    
    // Handle timeout errors
    if (error instanceof Error && error.message.includes('timeout')) {
      res.status(504).json({
        error: 'Request timeout',
        message: 'Azure Speech service request timed out',
      });
      return;
    }

    res.status(500).json({
      error: 'Failed to create Azure transcription',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

