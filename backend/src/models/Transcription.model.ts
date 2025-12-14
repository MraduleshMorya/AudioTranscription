import mongoose, { Schema, Document } from 'mongoose';

export interface ITranscription extends Document {
  audioUrl: string;
  transcription: string;
  source?: string;
  createdAt: Date;
}

const TranscriptionSchema: Schema = new Schema({
  audioUrl: {
    type: String,
    required: true,
    index: true,
  },
  transcription: {
    type: String,
    required: true,
  },
  source: {
    type: String,
    default: 'mock',
    enum: ['mock', 'azure', 'whisper'],
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true, // Index for querying by date
  },
});

// Compound index for efficient querying of recent transcriptions
TranscriptionSchema.index({ createdAt: -1 });

export default mongoose.model<ITranscription>('Transcription', TranscriptionSchema);

