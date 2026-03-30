import app from './app';
import { config } from '@/config';
import { Logger } from '@/utils/logger';
import { prisma } from '@/repositories';

const startServer = async () => {
  try {
    // Test database connection
    await prisma.$connect();
    Logger.info('Database connected successfully');

    // Start server
    const server = app.listen(config.port, () => {
      Logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode`);
    });

    // Graceful shutdown
    const shutdown = async () => {
      Logger.info('Shutting down server...');
      server.close(async () => {
        await prisma.$disconnect();
        Logger.info('Server shut down successfully');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (error) {
    Logger.error('Failed to start server', error);
    process.exit(1);
  }
};

startServer();
