import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface TranscriptionRequest {
  audioUrl: string;
}

export interface AzureTranscriptionRequest extends TranscriptionRequest {
  language?: string;
}

export interface WhisperTranscriptionRequest extends TranscriptionRequest {
  language?: string;
  model?: string;
  modelPath?: string; // Custom path to model file (cannot use along with 'model')
}

export interface TranscriptionResponse {
  id: string;
  message?: string;
}

export interface Transcription {
  id: string;
  audioUrl: string;
  transcription: string;
  source: string;
  createdAt: string;
}

export interface TranscriptionsResponse {
  count: number;
  transcriptions: Transcription[];
}

export const transcriptionApi = {
  createTranscription: async (data: TranscriptionRequest): Promise<TranscriptionResponse> => {
    const response = await api.post<TranscriptionResponse>('/transcription', data);
    return response.data;
  },

  createAzureTranscription: async (data: AzureTranscriptionRequest): Promise<TranscriptionResponse> => {
    const response = await api.post<TranscriptionResponse>('/azure-transcription', data);
    return response.data;
  },

  createWhisperTranscription: async (data: WhisperTranscriptionRequest): Promise<TranscriptionResponse> => {
    const response = await api.post<TranscriptionResponse>('/whisper-transcription', data);
    return response.data;
  },

  getTranscriptions: async (): Promise<TranscriptionsResponse> => {
    const response = await api.get<TranscriptionsResponse>('/transcription');
    return response.data;
  },
};

