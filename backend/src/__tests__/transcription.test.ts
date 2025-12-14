import request from 'supertest';
import express from 'express';
import transcriptionRoutes from '../routes/transcription.routes';
import { connectDatabase } from '../config/database';
import mongoose from 'mongoose';

const app = express();
app.use(express.json());
app.use('/transcription', transcriptionRoutes);

describe('Transcription API', () => {
  beforeAll(async () => {
    // Use in-memory MongoDB or test database
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/audio-transcription-test';
    process.env.MONGODB_URI = mongoUri;
    await connectDatabase();
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  describe('POST /transcription', () => {
    it('should create a transcription successfully', async () => {
      const response = await request(app)
        .post('/transcription')
        .send({ audioUrl: 'https://example.com/sample.mp3' })
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('message');
    });

    it('should return 400 if audioUrl is missing', async () => {
      const response = await request(app)
        .post('/transcription')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error');
    });
  });

  describe('GET /transcription', () => {
    it('should return transcriptions from the last 30 days', async () => {
      const response = await request(app)
        .get('/transcription')
        .expect(200);

      expect(response.body).toHaveProperty('count');
      expect(response.body).toHaveProperty('transcriptions');
      expect(Array.isArray(response.body.transcriptions)).toBe(true);
    });
  });
});

