import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Service URLs
const LM_SERVICE_URL = process.env.LM_SERVICE_URL || 'http://lm-service:8001';
const NER_SERVICE_URL = process.env.NER_SERVICE_URL || 'http://ner-service:8002';

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({ status: 'healthy', service: 'Khmer AI Writer API' });
});

// Auto-suggest endpoint
app.post('/api/suggest', async (req: Request, res: Response) => {
  try {
    const { text, top_k = 5 } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const response = await axios.post(`${LM_SERVICE_URL}/predict`, {
      text,
      top_k
    });

    res.json({
      suggestions: response.data.suggestions
    });
  } catch (error: any) {
    console.error('Error calling LM service:', error.message);
    res.status(500).json({
      error: 'Failed to get suggestions',
      details: error.message
    });
  }
});

// Named Entity Recognition endpoint
app.post('/api/ner', async (req: Request, res: Response) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const response = await axios.post(`${NER_SERVICE_URL}/predict`, {
      text
    });

    res.json({
      text: response.data.text,
      entities: response.data.entities
    });
  } catch (error: any) {
    console.error('Error calling NER service:', error.message);
    res.status(500).json({
      error: 'Failed to extract entities',
      details: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Khmer AI Writer Backend running on port ${PORT}`);
  console.log(`   LM Service: ${LM_SERVICE_URL}`);
  console.log(`   NER Service: ${NER_SERVICE_URL}`);
});
