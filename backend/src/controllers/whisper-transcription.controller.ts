import { Request, Response } from 'express';
import Transcription from '../models/Transcription.model';
import { transcribeWithWhisperWithRetry } from '../services/whisper.service';

export interface WhisperTranscriptionRequest {
  audioUrl: string;
  language?: string;
  model?: string;
  modelPath?: string; // Custom path to model file (cannot use along with 'model')
}

export interface WhisperTranscriptionResponse {
  id: string;
  message?: string;
}

/**
 * POST /whisper-transcription
 * Transcribe audio using Whisper
 */
export const createWhisperTranscription = async (req: Request, res: Response): Promise<void> => {
  try {
    const { audioUrl, language, model }: WhisperTranscriptionRequest = req.body;

    if (!audioUrl) {
      res.status(400).json({ error: 'audioUrl is required' });
      return;
    }

    // Validate URL format
    try {
      new URL(audioUrl);
    } catch {
      res.status(400).json({ error: 'Invalid audioUrl format' });
      return;
    }

    // Validate that model and modelPath are not both provided
    if (model && req.body.modelPath) {
      res.status(400).json({
        error: 'Invalid request',
        message: 'Cannot specify both "model" and "modelPath". Use one or the other.',
      });
      return;
    }

    // Transcribe with Whisper (with retry logic)
    // Use modelPath from request or environment variable, otherwise use model name
    const modelPath = req.body.modelPath || process.env.WHISPER_MODEL_PATH;
    const transcriptionOptions: any = {
      language: language || 'en',
    };

    if (modelPath) {
      transcriptionOptions.modelPath = modelPath;
    } else {
      transcriptionOptions.model = model || 'base';
    }

    const transcription = await transcribeWithWhisperWithRetry(
      audioUrl,
      transcriptionOptions,
      3
    );

    // Save to MongoDB
    const transcriptionRecord = new Transcription({
      audioUrl,
      transcription,
      source: 'whisper',
      createdAt: new Date(),
    });

    const savedRecord = await transcriptionRecord.save();

    res.status(201).json({
      id: savedRecord._id.toString(),
      message: 'Whisper transcription created successfully',
    });
  } catch (error) {
    console.error('Error creating Whisper transcription:', error);

    // Handle specific error types
    if (error instanceof Error) {
      if (error.message.includes('timeout')) {
        res.status(504).json({
          error: 'Request timeout',
          message: 'Audio download or transcription process timed out',
        });
        return;
      }

      if (
        error.message.includes('not found') ||
        error.message.includes('ENOENT') ||
        error.message.includes('model') ||
        error.message.includes('download')
      ) {
        res.status(500).json({
          error: 'Whisper model not found',
          message:
            error.message ||
            'Whisper model not found. Please run "npx whisper-node download" in the backend directory to download the model. Available models: tiny, base, small, medium, large',
        });
        return;
      }

      if (error.message.includes('download') && !error.message.includes('whisper-node download')) {
        res.status(400).json({
          error: 'Download failed',
          message: 'Failed to download audio file from the provided URL',
        });
        return;
      }
    }

    res.status(500).json({
      error: 'Failed to create Whisper transcription',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

