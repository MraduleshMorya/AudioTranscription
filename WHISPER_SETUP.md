# Whisper Transcription Setup Guide

## Installation

The `whisper-node` package has been added to the backend dependencies. To use it:

```bash
cd backend
npm install
```

## Important Notes

### Package Requirements

The `whisper-node` package may require:
1. **Python** - Whisper models typically run on Python
2. **FFmpeg** - For audio file processing
3. **Model Files** - Whisper models need to be downloaded (usually done automatically on first use)

### System Dependencies

Before using Whisper transcription, ensure you have:

1. **FFmpeg installed:**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install ffmpeg
   
   # macOS
   brew install ffmpeg
   
   # Windows
   # Download from https://ffmpeg.org/download.html
   ```

2. **Python 3.8+** (if required by whisper-node):
   ```bash
   python3 --version
   ```

### Model Download

Whisper models are typically downloaded automatically on first use. The available models are:
- `tiny` - Fastest, least accurate (~39 MB)
- `base` - Balanced speed/accuracy (~74 MB)
- `small` - Better accuracy (~244 MB)
- `medium` - Good accuracy (~769 MB)
- `large` - Best accuracy, slowest (~1550 MB)

Models are cached after first download.

## API Usage

### Endpoint

**POST** `/whisper-transcription`

### Request Body

```json
{
  "audioUrl": "https://example.com/audio.mp3",
  "language": "en",
  "model": "base"
}
```

### Parameters

- `audioUrl` (required): URL of the audio file to transcribe
- `language` (optional): Language code (e.g., 'en', 'es', 'fr'). Default: 'en'
- `model` (optional): Whisper model to use. Default: 'base'

### Response

```json
{
  "id": "507f1f77bcf86cd799439011",
  "message": "Whisper transcription created successfully"
}
```

## Troubleshooting

### "Whisper model not found" Error

- Ensure the model name is correct (tiny, base, small, medium, large)
- Check that the model was downloaded successfully
- Verify internet connection for first-time model download

### "FFmpeg not found" Error

- Install FFmpeg (see System Dependencies above)
- Ensure FFmpeg is in your system PATH

### "Python not found" Error

- Install Python 3.8 or higher
- Ensure Python is in your system PATH

### Slow Transcription

- Use a smaller model (tiny or base) for faster processing
- Large audio files will take longer to process
- Consider using async processing for production

## Performance Considerations

- **Model Size**: Larger models are more accurate but slower
- **File Size**: Larger audio files take longer to process
- **First Run**: First transcription may be slower due to model download
- **Concurrent Requests**: Multiple simultaneous transcriptions may be resource-intensive

## Production Recommendations

1. **Async Processing**: Consider implementing a job queue for Whisper transcriptions
2. **Caching**: Cache transcriptions for the same audio URL
3. **Model Selection**: Use appropriate model size based on accuracy requirements
4. **Resource Limits**: Set appropriate timeouts and resource limits
5. **Error Handling**: Implement retry logic for transient failures

