import axios from 'axios';

/**
 * Mock audio download service
 * In production, this would download the actual audio file
 */
export const downloadAudio = async (audioUrl: string): Promise<Buffer> => {
  try {
    // Mock download - in production, this would fetch the actual file
    console.log(`Mock downloading audio from: ${audioUrl}`);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Return mock buffer
    return Buffer.from('mock-audio-data');
  } catch (error) {
    console.error('Error downloading audio:', error);
    throw new Error('Failed to download audio file');
  }
};

/**
 * Mock transcription service
 * In production, this would use an actual transcription service
 */
export const transcribeAudio = async (audioBuffer: Buffer): Promise<string> => {
  try {
    // Mock transcription - in production, this would process the audio
    console.log('Mock transcribing audio...');
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 200));
    
    return 'transcribed text';
  } catch (error) {
    console.error('Error transcribing audio:', error);
    throw new Error('Failed to transcribe audio');
  }
};

/**
 * Retry wrapper for operations that might fail
 */
export const retryOperation = async <T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  delay: number = 1000
): Promise<T> => {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries) {
        const waitTime = delay * Math.pow(2, attempt - 1); // Exponential backoff
        console.log(`Attempt ${attempt} failed, retrying in ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }
  
  throw lastError!;
};

