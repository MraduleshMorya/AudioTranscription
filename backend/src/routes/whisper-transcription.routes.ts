import { Router } from 'express';
import { createWhisperTranscription } from '../controllers/whisper-transcription.controller';

const router = Router();

router.post('/', createWhisperTranscription);

export default router;

