# Audio Transcription Service

A full-stack audio transcription service built with Node.js, Express, TypeScript, React, and Material-UI. The service supports multiple transcription methods: mock transcription, Azure Speech-to-Text, and local Whisper transcription. All transcriptions are stored in MongoDB with query capabilities.

## 🚀 Features

- **Multiple Transcription Methods**:
  - Mock transcription (for testing)
  - Azure Speech-to-Text integration
  - Local Whisper transcription (using whisper-node)
- **Modern Tech Stack**: TypeScript, Express.js, React, Material-UI
- **MongoDB Storage**: All transcriptions stored with timestamps and source tracking
- **Query Capabilities**: Fetch transcriptions from the last 30 days
- **RESTful API**: Clean API design with proper error handling
- **Responsive UI**: Material-UI based frontend with tab navigation
- **Retry Logic**: Exponential backoff for transcription failures

## 📋 Project Structure

```
AudioTranscription_Assignment/
├── backend/                 # Express.js + TypeScript backend
│   ├── src/
│   │   ├── config/         # Database configuration
│   │   ├── controllers/    # Request handlers
│   │   │   ├── transcription.controller.ts
│   │   │   ├── azure-transcription.controller.ts
│   │   │   └── whisper-transcription.controller.ts
│   │   ├── models/         # MongoDB models
│   │   │   └── Transcription.model.ts
│   │   ├── routes/         # API routes
│   │   │   ├── transcription.routes.ts
│   │   │   ├── azure-transcription.routes.ts
│   │   │   └── whisper-transcription.routes.ts
│   │   ├── services/       # Business logic
│   │   │   ├── audio.service.ts
│   │   │   ├── azure-speech.service.ts
│   │   │   └── whisper.service.ts
│   │   ├── __tests__/      # Test files
│   │   └── index.ts        # Entry point
│   ├── uploads/            # Temporary audio file storage
│   ├── scripts/            # Utility scripts
│   │   ├── create_test_audio.py
│   │   ├── create_greeting_audio.py
│   │   └── serve_test_audio.py
│   ├── package.json
│   ├── tsconfig.json
│   └── env.example
├── frontend/               # React + MUI + Vite frontend
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── TranscriptionForm.tsx
│   │   │   ├── AzureTranscriptionForm.tsx
│   │   │   ├── WhisperTranscriptionForm.tsx
│   │   │   └── TranscriptionList.tsx
│   │   ├── services/       # API service layer
│   │   │   └── api.ts
│   │   ├── App.tsx         # Main app component
│   │   └── main.tsx        # Entry point
│   ├── package.json
│   └── vite.config.ts
├── README.md
├── QUICKSTART.md
└── WHISPER_SETUP.md
```

## 🛠 Tech Stack

### Backend
- **Node.js 20+** - Runtime environment
- **Express.js** - Web framework
- **TypeScript** - Type-safe JavaScript
- **MongoDB** - Database (via Mongoose)
- **Azure Speech SDK** - Speech-to-text service (optional)
- **whisper-node** - Local Whisper transcription
- **Axios** - HTTP client for audio downloads

### Frontend
- **React 18** - UI library
- **Material-UI (MUI) 5** - Component library
- **Vite** - Build tool and dev server
- **TypeScript** - Type-safe JavaScript
- **Axios** - HTTP client

## 📦 Prerequisites

- **Node.js 20+** installed
- **MongoDB** running locally or MongoDB Atlas account
- **Python 3** (for test audio generation scripts)
- **(Optional) Azure Speech Service** credentials for Azure transcription
- **(Optional) FFmpeg** for audio format conversion (recommended for Whisper)

## 🚀 Quick Start

### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/audio-transcription
AZURE_SPEECH_KEY=your_azure_speech_key_here
AZURE_SPEECH_REGION=your_azure_region_here
WHISPER_MODEL_PATH=node_modules/whisper-node/lib/whisper.cpp/models/ggml-base.en.bin
NODE_ENV=development
```

Start the development server:

```bash
npm run dev
```

The backend will be available at `http://localhost:3001`

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in the frontend directory (optional):

```env
VITE_API_URL=http://localhost:3001
```

Start the development server:

```bash
npm run dev
```

The frontend will be available at `http://localhost:5173`

### 3. Whisper Setup (Optional)

For local Whisper transcription, you need to download the Whisper model:

```bash
cd backend
npx whisper-node download
```

This will download the default `base.en` model. See [WHISPER_SETUP.md](./WHISPER_SETUP.md) for detailed instructions.

## 📡 API Endpoints

### Health Check

**GET** `/health`

Returns server status.

**Response:**
```json
{
  "status": "ok",
  "message": "Audio Transcription API is running"
}
```

### Mock Transcription

**POST** `/transcription`

Creates a mock transcription from an audio URL.

**Request:**
```json
{
  "audioUrl": "https://example.com/sample.wav"
}
```

**Response:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "message": "Transcription created successfully"
}
```

### Get Transcriptions

**GET** `/transcription`

Fetches all transcriptions created in the last 30 days.

**Response:**
```json
{
  "count": 2,
  "transcriptions": [
    {
      "id": "507f1f77bcf86cd799439011",
      "audioUrl": "https://example.com/sample.wav",
      "transcription": "transcribed text",
      "source": "mock",
      "createdAt": "2024-01-15T10:30:00.000Z"
    }
  ]
}
```

### Azure Transcription

**POST** `/azure-transcription`

Creates a transcription using Azure Speech-to-Text service.

**Request:**
```json
{
  "audioUrl": "https://example.com/sample.wav",
  "language": "en-US"
}
```

**Response:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "message": "Azure transcription created successfully"
}
```

### Whisper Transcription

**POST** `/whisper-transcription`

Creates a transcription using local Whisper model.

**Request:**
```json
{
  "audioUrl": "https://example.com/sample.wav",
  "language": "en",
  "model": "base"
}
```

**Response:**
```json
{
  "id": "507f1f77bcf86cd799439011",
  "message": "Whisper transcription created successfully"
}
```

**Request Parameters:**
- `audioUrl` (required): URL of the audio file to transcribe
- `language` (optional): Language code (default: "en")
- `model` (optional): Whisper model name (default: "base")
- `modelPath` (optional): Custom path to model file (cannot use with `model`)

**Important Notes:**
- Audio files **MUST** be 16kHz WAV format for Whisper
- If audio is not 16kHz, convert using: `ffmpeg -i input.wav -ar 16000 -ac 1 output.wav`
- The model path is hardcoded to `ggml-base.en.bin` in the service

## 🎯 How It Works

### Transcription Flow

1. **Audio Download**: The service downloads the audio file from the provided URL
2. **Transcription**: Based on the endpoint, it uses:
   - Mock: Returns a simple mock transcription
   - Azure: Sends audio to Azure Speech-to-Text API
   - Whisper: Processes audio locally using whisper-node
3. **Storage**: Transcription result is saved to MongoDB with metadata
4. **Response**: Returns the transcription ID to the client

### Whisper Transcription Details

1. Audio file is downloaded to `backend/uploads/` directory
2. whisper-node processes the file using the downloaded model
3. VTT file is generated by whisper.cpp
4. The service reads and parses the VTT file to extract transcription
5. Temporary files are cleaned up after processing

### Error Handling

- **Retry Logic**: All transcription methods include exponential backoff retry (3 attempts)
- **Error Messages**: Detailed error messages for common issues
- **Validation**: URL validation and format checking
- **Graceful Degradation**: Azure falls back to mock if credentials are missing

## 🧪 Testing

### Create Test Audio File

A Python script is provided to create test audio files:

```bash
cd backend
python3 scripts/create_test_audio.py
```

This creates a 16kHz mono WAV file at `backend/uploads/test_greeting.wav`.

### Serve Test File Locally

To test with a local file, use the file server script:

```bash
cd backend
python3 scripts/serve_test_audio.py
```

Then use: `http://localhost:8000/test_greeting.wav`

### Run Tests

```bash
cd backend
npm test
```

## 📊 Database Schema

### Transcription Model

```typescript
{
  audioUrl: string;        // URL of the audio file
  transcription: string;   // Transcribed text
  source: string;          // 'mock' | 'azure' | 'whisper'
  createdAt: Date;        // Timestamp (indexed)
}
```

### Indexing Strategy

- **Single Index**: `createdAt: -1` (descending) for efficient date range queries
- **Compound Index** (optional): `{ source: 1, createdAt: -1 }` if filtering by source

## 🔧 Configuration

### Environment Variables

#### Backend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `3001` |
| `MONGODB_URI` | MongoDB connection string | Required |
| `AZURE_SPEECH_KEY` | Azure Speech API key | Optional |
| `AZURE_SPEECH_REGION` | Azure Speech region | Optional |
| `WHISPER_MODEL_PATH` | Path to Whisper model | Auto-detected |
| `NODE_ENV` | Environment | `development` |

#### Frontend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_URL` | Backend API URL | `http://localhost:3001` |

## 🚀 Scalability Design

For handling 10k+ concurrent requests:

1. **Load Balancing**: Multiple instances behind Nginx/ALB
2. **Caching**: Redis for frequently accessed transcriptions
3. **Message Queue**: RabbitMQ/SQS for async transcription processing
4. **Database**: Read replicas, connection pooling, sharding
5. **CDN**: Serve static assets via CDN
6. **Monitoring**: APM, distributed tracing, logging
7. **Rate Limiting**: Per-IP/user rate limits with Redis
8. **Auto-scaling**: Kubernetes/ECS with metrics-based scaling

## 🐛 Troubleshooting

### Whisper Transcription Issues

**Problem**: `TypeError: Cannot read properties of null (reading 'shift')`

**Solution**: 
- Ensure audio file is 16kHz WAV format
- Check that Whisper model is downloaded: `npx whisper-node download`
- Verify model path is correct

**Problem**: `Whisper model not found`

**Solution**:
```bash
cd backend
npx whisper-node download
```

**Problem**: Transcription returns empty results

**Solution**:
- Check audio file format (must be 16kHz WAV)
- Convert audio: `ffmpeg -i input.wav -ar 16000 -ac 1 output.wav`
- Check VTT file generation in `backend/uploads/` or `node_modules/whisper-node/lib/whisper.cpp/`

### MongoDB Connection Issues

**Problem**: Cannot connect to MongoDB

**Solution**:
- Verify MongoDB is running: `mongod --version`
- Check `MONGODB_URI` in `.env` file
- For MongoDB Atlas, ensure IP is whitelisted

### Azure Transcription Issues

**Problem**: Azure transcription fails

**Solution**:
- Verify `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` in `.env`
- Check Azure service status
- Ensure audio format is supported by Azure

## 📝 Development

### Project Scripts

#### Backend
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Start production server
- `npm test` - Run tests

#### Frontend
- `npm run dev` - Start Vite dev server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

### Code Structure

#### Backend Architecture

- **Routes** (`src/routes/`) - API endpoint definitions
- **Controllers** (`src/controllers/`) - Request/response handling
- **Services** (`src/services/`) - Business logic (transcription, audio processing)
- **Models** (`src/models/`) - MongoDB schemas
- **Config** (`src/config/`) - Database and app configuration

#### Frontend Architecture

- **Components** (`src/components/`) - React UI components
- **Services** (`src/services/`) - API client layer
- **App.tsx** - Main application with tab navigation

## 🔒 Security Considerations

- Input validation for URLs and parameters
- CORS configuration for production
- Environment variable protection
- Error message sanitization
- Rate limiting (to be implemented)
- Authentication/authorization (to be implemented)

## 📚 Additional Documentation

- [QUICKSTART.md](./QUICKSTART.md) - Quick setup guide
- [WHISPER_SETUP.md](./WHISPER_SETUP.md) - Detailed Whisper setup instructions

## 🤝 Contributing

This project is created for evaluation purposes. For production use, consider:

1. Adding authentication/authorization
2. Implementing rate limiting
3. Adding comprehensive error logging
4. Setting up CI/CD pipeline
5. Adding more comprehensive tests
6. Implementing audio format conversion
7. Adding WebSocket support for real-time transcription

## 📄 License

This project is created for evaluation purposes.

## 🙏 Acknowledgments

- [Whisper OpenAI](https://github.com/openai/whisper) - Original Whisper model
- [whisper.cpp](https://github.com/ggerganov/whisper.cpp) - C++ port by Georgi Gerganov
- [whisper-node](https://www.npmjs.com/package/whisper-node) - Node.js bindings
- [Azure Speech Service](https://azure.microsoft.com/en-us/services/cognitive-services/speech-services/) - Cloud transcription service
