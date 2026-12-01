import './instrument';
import http from 'http';
import app from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { initSockets } from './sockets';
import { startCronJobs } from './services/cron.service';
import logger from './utils/logger';

const startServer = async (): Promise<void> => {
  // Connect to Database
  await connectDB();

  // Create HTTP Server
  const server = http.createServer(app);

  // Initialize WebSockets
  initSockets(server);

  // Start Cron Background Worker
  startCronJobs();

  const PORT = env.PORT;

  server.listen(PORT, () => {
    logger.info(`🚀 Spendtracker Backend running on port ${PORT} [${env.NODE_ENV}]`);
    logger.info(`👉 Health check: http://localhost:${PORT}/health`);
  });

  const gracefulShutdown = (signal: string) => {
    logger.info(`Received ${signal}. Shutting down gracefully...`);
    server.close(() => {
      logger.info('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
};

startServer();
