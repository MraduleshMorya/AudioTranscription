import { Request, Response } from 'express';
import Transcription from '../models/Transcription.model';
import { downloadAudio, transcribeAudio, retryOperation } from '../services/audio.service';

export interface TranscriptionRequest {
  audioUrl: string;
}

export interface TranscriptionResponse {
  id: string;
  message?: string;
}

/**
 * POST /transcription
 * Accepts audio URL, mocks transcription, and saves to MongoDB
 */
export const createTranscription = async (req: Request, res: Response): Promise<void> => {
  try {
    const { audioUrl }: TranscriptionRequest = req.body;

    if (!audioUrl) {
      res.status(400).json({ error: 'audioUrl is required' });
      return;
    }

    // Download audio (mocked)
    const audioBuffer = await retryOperation(() => downloadAudio(audioUrl));

    // Transcribe audio (mocked)
    const transcription = await transcribeAudio(audioBuffer);

    // Save to MongoDB
    const transcriptionRecord = new Transcription({
      audioUrl,
      transcription,
      source: 'mock',
      createdAt: new Date(),
    });

    const savedRecord = await transcriptionRecord.save();

    res.status(201).json({
      id: savedRecord._id.toString(),
      message: 'Transcription created successfully',
    });
  } catch (error) {
    console.error('Error creating transcription:', error);
    res.status(500).json({
      error: 'Failed to create transcription',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

/**
 * GET /transcriptions
 * Fetch transcriptions created in the last 30 days
 */
export const getTranscriptions = async (req: Request, res: Response): Promise<void> => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const transcriptions = await Transcription.find({
      createdAt: { $gte: thirtyDaysAgo },
    })
      .sort({ createdAt: -1 })
      .select('_id audioUrl transcription source createdAt')
      .lean();

    res.json({
      count: transcriptions.length,
      transcriptions: transcriptions.map((t) => ({
        id: t._id.toString(),
        audioUrl: t.audioUrl,
        transcription: t.transcription,
        source: t.source,
        createdAt: t.createdAt,
      })),
    });
  } catch (error) {
    console.error('Error fetching transcriptions:', error);
    res.status(500).json({
      error: 'Failed to fetch transcriptions',
      message: error instanceof Error ? error.message : 'Unknown error',
    });
  }
};

