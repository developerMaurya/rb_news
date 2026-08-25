import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import dotenv from 'dotenv';
import path from 'path';
import { swaggerSpec, swaggerSpecPublic, swaggerSpecAdmin } from './config/swagger';
import apiV1Router from './routes';
import { sitemapRouter } from './routes/sitemap.router';
import { requestLogger } from './middleware/requestLogger.middleware';
import { apiRateLimiter } from './middleware/rateLimit.middleware';
import { requestIdMiddleware } from './middleware/requestId.middleware';
import { checkMaintenanceMode } from './middleware/maintenance.middleware';
import { errorHandler } from './middleware/error.middleware';
import { ApiError } from './common/errors/apiError';
import { sanitizeQueryObject } from './common/utils/sanitize';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const PORT = process.env.PORT;
const NODE_ENV = process.env.NODE_ENV || 'development';
const CORS_ORIGINS = process.env.CORS_ORIGINS || 'http://localhost:5173,http://localhost:3000';

const app: Application = express();

// Correlation Request ID Tracking
app.use(requestIdMiddleware);

// Security Headers (Disable CSP for Swagger UI inline scripts)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  }),
);

// CORS
const allowedOrigins = CORS_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (like mobile apps, curl, postman)
      if (!origin) return callback(null, true);

      const isLanIp = /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[0-1])\.\d+\.\d+)(:\d+)?$/.test(origin);

      if (allowedOrigins.includes(origin) || NODE_ENV === 'development' || isLanIp) {
        callback(null, true);
      } else {
        callback(new Error(`CORS Policy restriction for origin: ${origin}`));
      }
    },
    credentials: true,
  }),
);

// Body Parsing & Request Limits
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request Sanitization Middleware against Mongo Operator Injection
app.use((req: Request, _res: Response, next: NextFunction) => {
  if (req.query) {
    req.query = sanitizeQueryObject(req.query as Record<string, any>) as any;
  }
  next();
});

import { auditLogMiddleware } from './middleware/auditLog.middleware';

// Logging & Rate Limiting
app.use(requestLogger);
app.use(auditLogMiddleware);
app.use('/api/', apiRateLimiter);

// Maintenance Mode Enforcement Middleware
app.use(checkMaintenanceMode);

// Root Sitemap & Robots.txt Routes
app.use('/', sitemapRouter);

// Direct Postman Collection Download Routes (All Roles & Project Wide)
app.get('/postman_collection.json', (_req: Request, res: Response) => {
  res.sendFile(path.resolve(process.cwd(), 'JanSamvad_Master_Postman_Collection.json'));
});

app.get('/postman_master_collection.json', (_req: Request, res: Response) => {
  res.sendFile(path.resolve(process.cwd(), 'JanSamvad_Master_Postman_Collection.json'));
});

app.get('/admin_postman_collection.json', (_req: Request, res: Response) => {
  res.sendFile(path.resolve(process.cwd(), 'Admin_API_Postman_Collection.json'));
});

// Swagger Documentation JSON Specifications
app.get('/api-docs.json', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});
app.post('/api-docs.json', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.get('/api-docs/all.json', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});
app.post('/api-docs/all.json', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.get('/api-docs/public.json', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpecPublic);
});
app.post('/api-docs/public.json', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpecPublic);
});

app.get('/api-docs/admin.json', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpecAdmin);
});
app.post('/api-docs/admin.json', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpecAdmin);
});

const swaggerUiOptions = {
  swaggerOptions: {
    urls: [
      { url: '/api-docs/public.json', name: '01. Public APIs' },
      { url: '/api-docs/admin.json', name: '02. Admin & Staff APIs' },
      { url: '/api-docs/all.json', name: '03. All Combined APIs' },
    ],
  },
};

// Dedicated Public Swagger UI
app.use('/api-docs/public', swaggerUi.serveFiles(swaggerSpecPublic), swaggerUi.setup(swaggerSpecPublic, swaggerUiOptions));

// Dedicated Admin Swagger UI
app.use('/api-docs/admin', swaggerUi.serveFiles(swaggerSpecAdmin), swaggerUi.setup(swaggerSpecAdmin, swaggerUiOptions));

// Default Main Swagger UI with Top Spec Switcher Dropdown
app.use('/api-docs', swaggerUi.serveFiles(swaggerSpec), swaggerUi.setup(swaggerSpec, swaggerUiOptions));

// Mount Versioned API Routes
app.use('/api/v1', apiV1Router);

// Direct Prompt Compatibility Endpoints
import { handlePublicHome, getPublicNewsBySlug } from './modules/discovery/public.controller';
import { getPublicMausam } from './modules/other-content/mausam.controller';
import { getDashboardHome } from './modules/dashboard/dashboard.controller';
import { optionalAuthenticate } from './middleware/auth.middleware';

app.post('/api/public/home', optionalAuthenticate, handlePublicHome);
app.get('/api/public/home', optionalAuthenticate, handlePublicHome);
app.post('/api/v1/public/home', optionalAuthenticate, handlePublicHome);
app.get('/api/v1/public/home', optionalAuthenticate, handlePublicHome);
app.get('/api/v1/public/news/:slug', optionalAuthenticate, getPublicNewsBySlug);
app.get('/api/public/news/:slug', optionalAuthenticate, getPublicNewsBySlug);
app.post('/api/v1/public/news-detail', optionalAuthenticate, getPublicNewsBySlug);
app.post('/api/public/news-detail', optionalAuthenticate, getPublicNewsBySlug);
app.get('/api/v1/public/mausam', optionalAuthenticate, getPublicMausam);
app.post('/api/v1/public/mausam', optionalAuthenticate, getPublicMausam);
app.get('/api/public/mausam', optionalAuthenticate, getPublicMausam);
app.post('/api/public/mausam', optionalAuthenticate, getPublicMausam);
app.get('/api/v1/public/weather', optionalAuthenticate, getPublicMausam);
app.post('/api/v1/public/weather', optionalAuthenticate, getPublicMausam);
app.get('/api/public/weather', optionalAuthenticate, getPublicMausam);
app.post('/api/public/weather', optionalAuthenticate, getPublicMausam);
app.post('/api/dashboard/home', optionalAuthenticate, getDashboardHome);
app.post('/api/v1/dashboard/home', optionalAuthenticate, getDashboardHome);

// Root Welcome Route
const rootWelcomeHandler = (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: '🗞️ Jan Samvad Hindi News Platform REST API',
    version: 'v1',
    docs: `http://localhost:${PORT}/api-docs`,
    publicDocs: `http://localhost:${PORT}/api-docs/public`,
    adminDocs: `http://localhost:${PORT}/api-docs/admin`,
    postmanCollection: `http://localhost:${PORT}/postman_collection.json`,
  });
};
app.get('/', rootWelcomeHandler);
app.post('/', rootWelcomeHandler);

// 404 Route Handler
app.use((req: Request, _res: Response, next: NextFunction) => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
});

// Centralized Error Handler
app.use(errorHandler);

export default app;
