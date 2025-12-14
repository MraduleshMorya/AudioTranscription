import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import axios from 'axios';
// @ts-ignore - whisper-node doesn't have TypeScript definitions
import whisper from 'whisper-node';


export interface WhisperTranscriptionOptions {
  language?: string;
  model?: string;
  modelPath?: string; // Custom path to model file (cannot use along with 'modelName')
}

/**
 * Transcribe audio using Whisper
 * Downloads the audio file and processes it with whisper-node
 */
export const transcribeWithWhisper = async (
  audioUrl: string,
  options: WhisperTranscriptionOptions = {}
): Promise<string> => {
  let audioFilePath: string | null = null;
  let vttFilePath: string | null = null;

  try {
    // Download the audio file
    console.log(`Downloading audio from: ${audioUrl}`);
    const response = await axios.get(audioUrl, {
      responseType: 'arraybuffer',
      timeout: 30000, // 30 second timeout
    });

    // Create permanent directory for audio files in backend/uploads
    // IMPORTANT: whisper-node requires .wav format at 16kHz sample rate
    // If the audio is not 16kHz, whisper.cpp may fail silently or produce unexpected output
    // For production, you should convert audio formats using FFmpeg before processing:
    // Example: ffmpeg -i input.mp3 -ar 16000 -ac 1 output.wav
    // Note: The audio file from the URL may not be 16kHz, which could cause transcription to fail
    const backendDir = path.resolve(__dirname, '../..');
    const uploadsDir = path.join(backendDir, 'uploads');
    
    // Create uploads directory if it doesn't exist
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const fileExtension = path.extname(new URL(audioUrl).pathname) || '.wav';
    const fileName = `whisper-${Date.now()}${fileExtension}`;
    audioFilePath = path.join(uploadsDir, fileName);

    // Write audio data to permanent file
    fs.writeFileSync(audioFilePath, Buffer.from(response.data));
    console.log(`Audio saved to permanent location: ${audioFilePath}`);

    // Transcribe using whisper
    // Following the exact structure from documentation: https://www.npmjs.com/package/whisper-node
    let model = options.model || 'base'; // Default to 'base' model
    const language = options.language || 'en'; // Default to English


    console.log(`Transcribing with Whisper (model: ${model}, language: ${language})...`);

    // Hardcoded model path to the downloaded model
    // Use absolute path resolved from backend directory (backendDir already defined above)
    const modelPath = path.resolve(backendDir, 'node_modules/whisper-node/lib/whisper.cpp/models/ggml-base.en.bin');
    
    // Verify model exists
    if (!fs.existsSync(modelPath)) {
      throw new Error(`Model file not found at: ${modelPath}. Please run 'npx whisper-node download' to download the model.`);
    }
    
    // whisper-node API: whisper(filePath, options)
    // Following documentation structure exactly
    // Note: gen_file_vtt needs to be true for the parser to work correctly
    const whisperOptions: any = {
      modelPath: modelPath, // Hardcoded path to downloaded model
      whisperOptions: {
        language: language === 'auto' ? 'auto' : language,
        gen_file_txt: false,
        gen_file_subtitle: false,
        gen_file_vtt: true, // Required for parser to extract transcript
        word_timestamps: false,
      },
    };

    console.log(`Using model path: ${modelPath}`);

    const transcriptionResult = await whisper('/home/mmorya/Projects/Practice/AudioTranscription_Assignment/backend/uploads/test_greeting.wav', whisperOptions);

    // Check if VTT file was generated
    // whisper.cpp runs from its own directory, so it writes the VTT file there
    // The VTT file has the same name as the input file but with .vtt extension
    const baseName = path.basename(audioFilePath, path.extname(audioFilePath));
    
    // Check in whisper.cpp directory (where whisper runs from)
    const whisperCppDir = path.resolve(backendDir, 'node_modules/whisper-node/lib/whisper.cpp');
    vttFilePath = path.join(whisperCppDir, `${baseName}.vtt`);
    
    // Also check next to the audio file as fallback
    if (!fs.existsSync(vttFilePath)) {
      const vttDir = path.dirname(audioFilePath);
      vttFilePath = path.join(vttDir, `${baseName}.vtt`);
    }

    // Also check if VTT file exists with full audio filename (with extension)
    const audioFileName = path.basename(audioFilePath);
    const vttWithExtension = path.join(whisperCppDir, `${audioFileName}.vtt`);
    if (!fs.existsSync(vttFilePath) && fs.existsSync(vttWithExtension)) {
      vttFilePath = vttWithExtension;
      console.log(`Found VTT file with extension: ${vttFilePath}`);
    }

    console.log(`Checking for VTT file at: ${vttFilePath}`);
    console.log(`VTT file exists: ${fs.existsSync(vttFilePath)}`);

    // If whisper-node parsing failed but VTT file exists, try to read it directly
    if (!transcriptionResult && fs.existsSync(vttFilePath)) {
      console.log(`Reading VTT file directly: ${vttFilePath}`);
      console.log(`Reading VTT file directly: ${vttFilePath}`);
      const vttContent = fs.readFileSync(vttFilePath, 'utf-8');
      console.log(`VTT file content length: ${vttContent.length} characters`);
      console.log(`First 500 chars of VTT:`, vttContent.substring(0, 500));
      
      // Parse VTT content manually (similar to whisper-node's parser)
      const lines: string[] = vttContent.match(/\[[0-9:.]+\s-->\s[0-9:.]+\].*/g) || [];
      if (lines.length > 0) {
        // Remove first empty line if present
        if (lines[0] && lines[0].trim() === '') {
          lines.shift();
        }
        
        // Parse each line
        const segments = lines.map(line => {
          const [timestamp, speech] = line.split(']  ');
          const cleanTimestamp = timestamp.substring(1);
          const [start, end] = cleanTimestamp.split(' --> ');
          const cleanSpeech = (speech || '').replace(/\n/g, '').trim();
          return { start, end, speech: cleanSpeech };
        }).filter(seg => seg.speech.length > 0);

        if (segments.length > 0) {
          const fullText = segments.map(seg => seg.speech).join(' ');
          console.log(`Successfully parsed VTT file with ${segments.length} segments`);
          
          // Clean up files
          if (audioFilePath && fs.existsSync(audioFilePath)) {
            fs.unlinkSync(audioFilePath);
          }
          if (vttFilePath && fs.existsSync(vttFilePath)) {
            fs.unlinkSync(vttFilePath);
          }
          
          return fullText;
        }
      }
    }

    // Clean up audio file (keep VTT for debugging if needed)
    // We'll clean up VTT after successful parsing

    // Check if transcription failed (whisper-node returns undefined when there's an error)
    // The error is caught and logged by whisper-node, but it returns undefined
    if (!transcriptionResult) {
      // Check if VTT file was created (even if parsing failed)
      if (!fs.existsSync(vttFilePath)) {
        throw new Error(
          `Whisper transcription failed. No transcription results and no VTT file was generated. ` +
          `This is likely due to: ` +
          `1. Audio format issues - The audio file MUST be 16kHz WAV format (current file may be a different sample rate). ` +
          `2. Audio file may be corrupted or in an unsupported format. ` +
          `3. Model path issues or whisper.cpp execution failure. ` +
          `\nTo fix: Convert your audio to 16kHz WAV using: ffmpeg -i input.wav -ar 16000 -ac 1 output.wav`
        );
      }
      // If we get here, VTT file exists but parsing failed - this is handled in the VTT reading section above
      // If VTT file doesn't exist, throw the error above
    }

    // Extract text from transcription result
    // whisper-node returns an array of {start, end, speech} objects
    if (!Array.isArray(transcriptionResult)) {
      // If it's not an array, it might be an error object or unexpected format
      console.error('Unexpected transcription result format:', transcriptionResult);
      throw new Error(
        `Invalid transcription result format from whisper-node. ` +
        `Expected array but got ${typeof transcriptionResult}. ` +
        `Make sure the model '${model}' is downloaded: npx whisper-node download`
      );
    }

    // Check if array is empty
    if (transcriptionResult.length === 0) {
      throw new Error('Transcription completed but no speech segments were found in the audio.');
    }

    // Combine all speech segments into a single text
    const fullText = transcriptionResult
      .map((segment: any) => segment.speech || segment.text || '')
      .filter((text: string) => text.trim().length > 0)
      .join(' ');

    if (!fullText) {
      throw new Error('No transcription text extracted from audio');
    }

    return fullText;
  } catch (error) {
    // Clean up files on error
    if (audioFilePath && fs.existsSync(audioFilePath)) {
      try {
        fs.unlinkSync(audioFilePath);
      } catch (cleanupError) {
        console.error('Error cleaning up audio file:', cleanupError);
      }
    }
    if (vttFilePath && fs.existsSync(vttFilePath)) {
      try {
        fs.unlinkSync(vttFilePath);
      } catch (cleanupError) {
        console.error('Error cleaning up VTT file:', cleanupError);
      }
    }

    console.error('Whisper transcription error:', error);

    // Provide helpful error messages
    if (error instanceof Error) {
      if (
        error.message.includes('ENOENT') ||
        error.message.includes('not found') ||
        error.message.includes('model') ||
        error.message.includes('download')
      ) {
        const modelName = options.model || 'base';
        throw new Error(
          `Whisper model '${modelName}' not found. Please run 'npx whisper-node download' to download the model. ` +
          `Available models: tiny, base, small, medium, large`
        );
      }
      if (error.message.includes('timeout')) {
        throw new Error('Audio download or transcription timeout');
      }
      throw new Error(`Whisper transcription failed: ${error.message}`);
    }

    throw new Error('Failed to transcribe with Whisper');
  }
};

/**
 * Transcribe with retry logic and exponential backoff
 */
export const transcribeWithWhisperWithRetry = async (
  audioUrl: string,
  options: WhisperTranscriptionOptions = {},
  maxRetries: number = 3
): Promise<string> => {
  let lastError: Error;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await transcribeWithWhisper(audioUrl, options);
    } catch (error) {
      lastError = error as Error;
      if (attempt < maxRetries) {
        const waitTime = 2000 * Math.pow(2, attempt - 1); // Exponential backoff (2s, 4s, 8s)
        console.log(`Whisper transcription attempt ${attempt} failed, retrying in ${waitTime}ms...`);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  throw lastError!;
};

