import { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Alert,
  Paper,
  CircularProgress,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Grid,
} from '@mui/material';
import { transcriptionApi } from '../services/api';

const languages = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'it', label: 'Italian' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'ja', label: 'Japanese' },
  { value: 'ko', label: 'Korean' },
  { value: 'zh', label: 'Chinese' },
  { value: 'ru', label: 'Russian' },
];

const models = [
  { value: 'tiny', label: 'Tiny (Fastest, least accurate)' },
  { value: 'base', label: 'Base (Balanced)' },
  { value: 'small', label: 'Small (Better accuracy)' },
  { value: 'medium', label: 'Medium (Good accuracy)' },
  { value: 'large', label: 'Large (Best accuracy, slowest)' },
];

const WhisperTranscriptionForm = () => {
  const [audioUrl, setAudioUrl] = useState('');
  const [language, setLanguage] = useState('en');
  const [model, setModel] = useState('base');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ id: string; message: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await transcriptionApi.createWhisperTranscription({
        audioUrl,
        language,
        model,
      });
      setResult(response);
      setAudioUrl('');
    } catch (err: any) {
      setError(
        err.response?.data?.error || err.response?.data?.message || err.message || 'Failed to create Whisper transcription'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 4, maxWidth: 600, mx: 'auto' }}>
      <Typography variant="h5" gutterBottom>
        Create Whisper Transcription
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        Transcribe audio using OpenAI Whisper (whisper-node). This uses local processing and may take longer for large files.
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

        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel>Language</InputLabel>
              <Select
                value={language}
                label="Language"
                onChange={(e) => setLanguage(e.target.value)}
                disabled={loading}
              >
                {languages.map((lang) => (
                  <MenuItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel>Model</InputLabel>
              <Select
                value={model}
                label="Model"
                onChange={(e) => setModel(e.target.value)}
                disabled={loading}
              >
                {models.map((mod) => (
                  <MenuItem key={mod.value} value={mod.value}>
                    {mod.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Button
          type="submit"
          variant="contained"
          fullWidth
          disabled={loading || !audioUrl}
          sx={{ mb: 2 }}
        >
          {loading ? <CircularProgress size={24} /> : 'Transcribe with Whisper'}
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

export default WhisperTranscriptionForm;

