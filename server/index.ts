import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import authRoutes from './routes/auth.js';
import apiKeyRoutes from './routes/apiKeys.js';
import apiV1Routes from './routes/apiV1.js';
import publicApiRoutes from './routes/publicApi.js';
import sudokuRoutes from './routes/sudoku.js';

// Set default encoding to UTF-8
process.env.NODE_ENV = process.env.NODE_ENV || 'development';

const app = express();
const PORT = process.env.PORT || 3000;

// Ensure UTF-8 encoding for all responses
app.use((req, res, next) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.charset = 'utf-8';
  next();
});

// Middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));

// Configure Express to use UTF-8 encoding
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/api-keys', apiKeyRoutes);
app.use('/api/v1', apiV1Routes);
app.use('/api/public', publicApiRoutes);
app.use('/api/sudoku', sudokuRoutes);

// Health check endpoint (no auth required)
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    version: '1.0.0',
    database: 'connected',
    timestamp: new Date().toISOString(),
  });
});

// API info endpoint (no auth required)
app.get('/', (req, res) => {
  res.json({
    name: 'Riddle Hub API',
    version: '1.0.0',
    authentication: 'API Key',
    endpoints: {
      search: '/api/v1/search',
      riddles: '/api/v1/riddles',
      categories: '/api/v1/categories',
      health: '/health',
    },
  });
});

// Error handling
app.use((err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err.stack);
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Something went wrong',
    },
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Riddle Hub API server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`API info: http://localhost:${PORT}/`);
});

export default app;
