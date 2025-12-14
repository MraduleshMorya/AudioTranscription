import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import { transcriptionApi, Transcription } from '../services/api';

const TranscriptionList = () => {
  const [transcriptions, setTranscriptions] = useState<Transcription[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTranscriptions = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await transcriptionApi.getTranscriptions();
      setTranscriptions(response.transcriptions);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to fetch transcriptions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTranscriptions();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  return (
    <Paper elevation={3} sx={{ p: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h5">
          Recent Transcriptions (Last 30 Days)
        </Typography>
        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={fetchTranscriptions}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {!loading && !error && transcriptions.length === 0 && (
        <Alert severity="info">
          No transcriptions found in the last 30 days.
        </Alert>
      )}

      {!loading && !error && transcriptions.length > 0 && (
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell><strong>ID</strong></TableCell>
                <TableCell><strong>Audio URL</strong></TableCell>
                <TableCell><strong>Transcription</strong></TableCell>
                <TableCell><strong>Source</strong></TableCell>
                <TableCell><strong>Created At</strong></TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {transcriptions.map((transcription) => (
                <TableRow key={transcription.id}>
                  <TableCell>{transcription.id}</TableCell>
                  <TableCell>
                    <Typography variant="body2" sx={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {transcription.audioUrl}
                    </Typography>
                  </TableCell>
                  <TableCell>{transcription.transcription}</TableCell>
                  <TableCell>
                    <Chip
                      label={transcription.source}
                      color={
                        transcription.source === 'azure'
                          ? 'primary'
                          : transcription.source === 'whisper'
                          ? 'secondary'
                          : 'default'
                      }
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{formatDate(transcription.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Paper>
  );
};

export default TranscriptionList;

