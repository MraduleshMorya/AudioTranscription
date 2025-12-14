import { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Paper,
  CircularProgress,
} from '@mui/material';
import { transcriptionApi } from '../services/api';

const TranscriptionForm = () => {
  const [audioUrl, setAudioUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ id: string; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await transcriptionApi.createTranscription({ audioUrl });
      setResult(response);
      setAudioUrl('');
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to create transcription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h5" gutterBottom>
        Create Mock Transcription
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Enter an audio URL to create a mock transcription
      </Typography>

      <Box component="form" onSubmit={handleSubmit}>
        <TextField
          fullWidth
          label="Audio URL"
          variant="outlined"
          value={audioUrl}
          onChange={(e) => setAudioUrl(e.target.value)}
          placeholder="https://example.com/sample.mp3"
          required
          disabled={loading}
          sx={{ mb: 2 }}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={loading || !audioUrl}
          sx={{ mb: 2 }}
        >
          {loading ? <CircularProgress size={24} /> : 'Transcribe'}
        </Button>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {result && (
          <Alert severity="success" sx={{ mb: 2 }}>
            <Typography variant="body2">
              <strong>Transcription ID:</strong> {result.id}
            </Typography>
            {result.message && (
              <Typography variant="body2">{result.message}</Typography>
            )}
          </Alert>
        )}
      </Box>
    </Paper>
  );
};

export default TranscriptionForm;

