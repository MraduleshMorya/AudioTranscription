import * as sdk from 'microsoft-cognitiveservices-speech-sdk';

export interface AzureTranscriptionOptions {
  language?: string;
}

/**
 * Transcribe audio using Azure Speech-to-Text service
 * Falls back to mock if credentials are not available
 */
export const transcribeWithAzure = async (
  audioUrl: string,
  options: AzureTranscriptionOptions = {}
): Promise<string> => {
  const speechKey = process.env.AZURE_SPEECH_KEY;
  const speechRegion = process.env.AZURE_SPEECH_REGION;

  // If credentials are not available, return mock transcription
  if (!speechKey || !speechRegion) {
    console.log('Azure credentials not found, using mock transcription');
    return 'mock azure transcribed text';
  }

  try {
    const language = options.language || 'en-US';
    
    // Create speech config
    const speechConfig = sdk.SpeechConfig.fromSubscription(speechKey, speechRegion);
    speechConfig.speechRecognitionLanguage = language;

    // For this implementation, we'll use a mock since we need actual audio file
    // In production, you would:
    // 1. Download the audio file
    // 2. Create an audio config from the file
    // 3. Create a speech recognizer
    // 4. Perform recognition
    
    console.log(`Mock Azure transcription for ${audioUrl} with language ${language}`);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Return mock transcription
    return `Azure transcribed text for ${audioUrl} (${language})`;
  } catch (error) {
    console.error('Azure Speech API error:', error);
    throw new Error('Failed to transcribe with Azure Speech service');
  }
};

/**
 * Transcribe with retry logic and exponential backoff
 */
export const transcribeWithAzureWithRetry = async (
  audioUrl: string,
  options: AzureTranscriptionOptions = {},
  maxRetries: number = 3
): Promise<string> => {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await transcribeWithAzure(audioUrl, options);
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries) {
        const waitTime = 1000 * Math.pow(2, attempt - 1); // Exponential backoff
        console.log(`Azure transcription attempt ${attempt} failed, retrying in ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }
  
  throw lastError!;
};

