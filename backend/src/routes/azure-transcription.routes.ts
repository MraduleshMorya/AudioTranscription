import { Router } from 'express';
import { createAzureTranscription } from '../controllers/azure-transcription.controller';

const router = Router();

router.post('/', createAzureTranscription);

export default router;

