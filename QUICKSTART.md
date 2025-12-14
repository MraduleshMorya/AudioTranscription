# Quick Start Guide

## Prerequisites Check

Make sure you have:
- Node.js 20+ installed (check with `node --version`)
- MongoDB running locally or MongoDB Atlas account

## Installation Steps

### 1. Backend Setup

```bash
cd backend
npm install
cp env.example .env
# Edit .env with your MongoDB URI and optional Azure credentials
npm run dev
```

The backend will start on `http://localhost:3000`

### 2. Frontend Setup

In a new terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will start on `http://localhost:5173`

### 3. Access the Application

Open your browser and navigate to `http://localhost:5173`

## Testing the API

### Using curl

**Create a mock transcription:**
```bash
curl -X POST http://localhost:3000/transcription \
  -H "Content-Type: application/json" \
  -d '{"audioUrl": "https://example.com/sample.mp3"}'
```

**Get recent transcriptions:**
```bash
curl http://localhost:3000/transcription
```

**Create Azure transcription:**
```bash
curl -X POST http://localhost:3000/azure-transcription \
  -H "Content-Type: application/json" \
  -d '{"audioUrl": "https://example.com/sample.mp3", "language": "en-US"}'
```

## Troubleshooting

### MongoDB Connection Issues
- Make sure MongoDB is running: `mongod` or check your MongoDB Atlas connection string
- Verify the `MONGODB_URI` in your `.env` file

### Port Already in Use
- Change the `PORT` in backend `.env` file
- Update `VITE_API_URL` in frontend `.env` if you changed the backend port

### Module Not Found Errors
- Make sure you've run `npm install` in both backend and frontend directories
- Delete `node_modules` and `package-lock.json`, then run `npm install` again

