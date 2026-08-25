import os from 'os';
import dotenv from 'dotenv';
import path from 'path';
import app from './app';
import { connectDatabase, closeDatabase } from './config/database';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const PORT = parseInt(process.env.PORT || '7362', 10);
const NODE_ENV = process.env.NODE_ENV || 'development';

export const getNetworkIp = (): string => {
  const interfaces = os.networkInterfaces();
  
  // First priority: Real Physical Wi-Fi / LAN interface (filtering out virtual adapters & APIPA)
  for (const name of Object.keys(interfaces)) {
    const lowerName = name.toLowerCase();
    if (
      lowerName.includes('wsl') ||
      lowerName.includes('vethernet') ||
      lowerName.includes('virtual') ||
      lowerName.includes('vmware') ||
      lowerName.includes('hyper-v') ||
      lowerName.includes('loopback') ||
      lowerName.includes('bluetooth')
    ) {
      continue;
    }
    for (const iface of interfaces[name] || []) {
      if (
        iface.family === 'IPv4' &&
        !iface.internal &&
        iface.address !== '127.0.0.1' &&
        !iface.address.startsWith('169.254.')
      ) {
        return iface.address;
      }
    }
  }

  // Second priority: Any non-internal IPv4
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (
        iface.family === 'IPv4' &&
        !iface.internal &&
        iface.address !== '127.0.0.1' &&
        !iface.address.startsWith('169.254.')
      ) {
        return iface.address;
      }
    }
  }

  return '127.0.0.1';
};

const startServer = async () => {
  try {
    await connectDatabase();

    const networkIp = getNetworkIp();

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Jan Samvad News API Server running on port ${PORT} [${NODE_ENV}]`);
      console.log(`🏠 Local URL:            http://localhost:${PORT}`);
      console.log(`🌐 Physical Network IP:   http://${networkIp}:${PORT}`);
      console.log(`📑 Swagger Docs (Local):  http://localhost:${PORT}/api-docs`);
      console.log(`📑 Swagger Docs (Net):    http://${networkIp}:${PORT}/api-docs`);
      console.log(`🏥 Health Endpoint:       http://localhost:${PORT}/api/v1/health`);
    });

    server.on('error', (err: any) => {
      if (err.code === 'EADDRINUSE') {
        console.error(`\n❌ PORT CONFLICT ERROR: Port ${PORT} is already in use by another running server process.`);
        console.error(`💡 SOLUTION: Stop the other server terminal or run: npx kill-port ${PORT}\n`);
        process.exit(1);
      } else {
        console.error('💥 Server Listen Error:', err);
        process.exit(1);
      }
    });

    const shutdown = async (signal: string) => {
      console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);
      server.close(async () => {
        console.log('🔒 HTTP Server closed.');
        await closeDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));

    process.on('unhandledRejection', (reason: unknown) => {
      console.error('💥 Unhandled Rejection:', reason);
    });

    process.on('uncaughtException', (error: Error) => {
      console.error('💥 Uncaught Exception:', error);
      process.exit(1);
    });
  } catch (error) {
    console.error('💥 Failed to start server:', error);
    process.exit(1);
  }
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}
