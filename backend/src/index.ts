import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import { createServer } from 'http';
import { WebSocketService } from './services/websocket';
import { SearchService } from './services/search';
import { connectMongoDB, getConnectionStatus } from './services/mongodb';

// Import routes
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import feedRoutes from './routes/feed';
import jobRoutes from './routes/jobs';
import profileRoutes from './routes/profile';
import messageRoutes from './routes/messages';
import newsRoutes from './routes/news';
import communityRoutes from './routes/community';
import exploreRoutes from './routes/explore';
import connectionRoutes from './routes/connections';

const app = express();
const server = createServer(app);
const PORT = process.env.PORT || 3001;

// Initialize WebSocket service
const webSocketService = new WebSocketService(server);

// Initialize Search service
const searchService = new SearchService();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:8080',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Rate limiting
const rateLimitConfig = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/', rateLimitConfig);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
app.use(morgan('dev'));

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    const mongoStatus = getConnectionStatus();

    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      database: {
        type: 'mongodb',
        status: mongoStatus.isConnected ? 'healthy' : 'unhealthy',
        host: mongoStatus.host,
        database: mongoStatus.database,
        collections: mongoStatus.collections
      },
      websocket: {
        connectedUsers: webSocketService.getConnectedUsersCount(),
        onlineUsers: webSocketService.getOnlineUsers().length
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      timestamp: new Date().toISOString(),
      error: 'Health check failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Search endpoint
app.get('/api/search', async (req, res) => {
  try {
    const { q: query, ...filters } = req.query;
    
    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        error: 'Query parameter is required',
        message: 'Please provide a search query'
      });
    }

    const results = await searchService.searchAll(query, filters as any);
    
    res.json({
      query,
      results,
      total: results.length,
      suggestions: searchService.getSearchSuggestions(query),
      trending: searchService.getTrendingSearches()
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      error: 'Search failed',
      message: 'An error occurred while searching'
    });
  }
});

// Search suggestions endpoint
app.get('/api/search/suggestions', (req, res) => {
  try {
    const { q: query } = req.query;
    
    if (!query || typeof query !== 'string') {
      return res.status(400).json({
        error: 'Query parameter is required',
        message: 'Please provide a search query'
      });
    }

    const suggestions = searchService.getSearchSuggestions(query);
    
    res.json({
      query,
      suggestions
    });
  } catch (error) {
    console.error('Search suggestions error:', error);
    res.status(500).json({
      error: 'Failed to get suggestions',
      message: 'An error occurred while getting search suggestions'
    });
  }
});

// Trending searches endpoint
app.get('/api/search/trending', (req, res) => {
  try {
    const trending = searchService.getTrendingSearches();
    
    res.json({
      trending
    });
  } catch (error) {
    console.error('Trending searches error:', error);
    res.status(500).json({
      error: 'Failed to get trending searches',
      message: 'An error occurred while getting trending searches'
    });
  }
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/feed', feedRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/community', communityRoutes);
app.use('/api/explore', exploreRoutes);
app.use('/api/connections', connectionRoutes);

// WebSocket status endpoint
app.get('/api/websocket/status', (req, res) => {
  res.json({
    connectedUsers: webSocketService.getConnectedUsersCount(),
    onlineUsers: webSocketService.getOnlineUsers(),
    isUserOnline: (userId: number) => webSocketService.isUserOnline(userId)
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.originalUrl} not found`,
    availableRoutes: [
      '/api/health',
      '/api/auth/*',
      '/api/users/*',
      '/api/feed/*',
      '/api/jobs/*',
      '/api/profile/*',
      '/api/messages/*',
      '/api/news/*',
      '/api/community/*',
      '/api/explore/*',
      '/api/connections/*',
      '/api/search',
      '/api/websocket/status'
    ]
  });
});

// Global error handling middleware
app.use((error: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Global error handler:', error);
  
  res.status(error.status || 500).json({
    error: error.message || 'Internal Server Error',
    message: 'An unexpected error occurred',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

// Start server
// Initialize MongoDB and start server
async function startServer() {
  try {
    // Initialize MongoDB connection
    await connectMongoDB();
    console.log('✅ MongoDB connected successfully');

    server.listen(PORT, () => {
      console.log(`🚀 Backend server running on http://localhost:${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
      console.log(`🔍 Search API: http://localhost:${PORT}/api/search`);
      console.log(`🔌 WebSocket: ws://localhost:${PORT}`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🗄️ Database: MongoDB`);
      console.log(`👥 WebSocket users: ${webSocketService.getConnectedUsersCount()}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('🛑 SIGTERM received, shutting down gracefully...');
  server.close(async () => {
    console.log('✅ Server closed');
    await import('./services/mongodb').then(({ disconnectMongoDB }) => disconnectMongoDB());
    console.log('✅ MongoDB disconnected');
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  console.log('🛑 SIGINT received, shutting down gracefully...');
  server.close(async () => {
    console.log('✅ Server closed');
    await import('./services/mongodb').then(({ disconnectMongoDB }) => disconnectMongoDB());
    console.log('✅ MongoDB disconnected');
    process.exit(0);
  });
});

export { webSocketService, searchService };
