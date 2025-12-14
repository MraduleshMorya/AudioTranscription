import { useState } from 'react';
import { Container, Typography, Box, Tabs, Tab } from '@mui/material';
import TranscriptionForm from './components/TranscriptionForm';
import TranscriptionList from './components/TranscriptionList';
import AzureTranscriptionForm from './components/AzureTranscriptionForm';
import WhisperTranscriptionForm from './components/WhisperTranscriptionForm';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`tabpanel-${index}`}
      aria-labelledby={`tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function App() {
  const [tabValue, setTabValue] = useState(0);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h3" component="h1" gutterBottom align="center" sx={{ mb: 4 }}>
        Audio Transcription Service
      </Typography>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={handleTabChange} aria-label="transcription tabs">
          <Tab label="Mock Transcription" />
          <Tab label="Azure Transcription" />
          <Tab label="Whisper Transcription" />
          <Tab label="View Transcriptions" />
        </Tabs>
      </Box>

      <TabPanel value={tabValue} index={0}>
        <TranscriptionForm />
      </TabPanel>

      <TabPanel value={tabValue} index={1}>
        <AzureTranscriptionForm />
      </TabPanel>

      <TabPanel value={tabValue} index={2}>
        <WhisperTranscriptionForm />
      </TabPanel>

      <TabPanel value={tabValue} index={3}>
        <TranscriptionList />
      </TabPanel>
    </Container>
  );
}

export default App;

