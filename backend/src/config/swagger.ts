import swaggerJSDoc from 'swagger-jsdoc';
import os from 'os';
import dotenv from 'dotenv';
import path from 'path';
import { swaggerTags, commonSchemas } from '../swagger';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const PORT = process.env.PORT;

const getNetworkIp = (): string => {
  const interfaces = os.networkInterfaces();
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

const networkIp = getNetworkIp();

// Standardize glob paths with forward slashes for Windows compatibility
const swaggerGlobPatterns = [
  path.join(__dirname, '../swagger/**/*.ts').replace(/\\/g, '/'),
  path.join(__dirname, '../swagger/paths/*.ts').replace(/\\/g, '/'),
  path.join(__dirname, '../swagger/**/*.js').replace(/\\/g, '/'),
  path.join(__dirname, '../swagger/paths/*.js').replace(/\\/g, '/'),
];

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Jan Samvad Hindi News Platform REST API',
      version: '1.0.0',
      description:
        'Production-ready REST API for Jan Samvad Hindi News Website and Mobile Apps. Switch between Public APIs and Admin APIs using the dropdown selector in Swagger UI.',
      contact: {
        name: 'Jan Samvad API Support',
        email: 'info@jansamvad.com',
      },
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Local Server (Localhost)',
      },
      {
        url: `http://${networkIp}:${PORT}`,
        description: `Physical Wi-Fi / LAN Network Server (${networkIp})`,
      },
    ],
    tags: swaggerTags,
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Enter your JWT access token (e.g. Bearer <token>)',
        },
      },
      schemas: commonSchemas,
    },
  },
  apis: swaggerGlobPatterns,
};

// Base Complete Swagger Specification
export const swaggerSpec = swaggerJSDoc(options);

// Helper function to build filtered specs and clean up empty tags
const filterSpecByAudience = (baseSpec: any, targetAudience: 'public' | 'admin') => {
  const cloned = JSON.parse(JSON.stringify(baseSpec));
  const filteredPaths: Record<string, any> = {};

  if (!cloned.paths) return cloned;

  for (const [pathKey, pathObj] of Object.entries(cloned.paths as Record<string, any>)) {
    const filteredPathObj: Record<string, any> = {};

    for (const [method, operationObj] of Object.entries(pathObj as Record<string, any>)) {
      if (typeof operationObj !== 'object' || !operationObj) continue;

      const operation: any = operationObj;
      const lowerPath = pathKey.toLowerCase();

      const isAdminRoute =
        lowerPath.includes('/create') ||
        lowerPath.includes('/update') ||
        lowerPath.includes('/delete') ||
        lowerPath.includes('/workflow/') ||
        lowerPath.includes('/status') ||
        lowerPath.includes('/roles') ||
        lowerPath.includes('/permissions') ||
        lowerPath.includes('/platform-settings') ||
        lowerPath.includes('/upload-url') ||
        lowerPath.includes('/revisions') ||
        lowerPath.includes('/notifications/send') ||
        lowerPath.startsWith('/api/v1/users') ||
        (operation.security && Array.isArray(operation.security) && operation.security.some((sec: any) => sec.BearerAuth) && !lowerPath.includes('/auth/logout'));

      if (targetAudience === 'admin' && isAdminRoute) {
        filteredPathObj[method] = operation;
      } else if (targetAudience === 'public' && !isAdminRoute) {
        filteredPathObj[method] = operation;
      }
    }

    if (Object.keys(filteredPathObj).length > 0) {
      filteredPaths[pathKey] = filteredPathObj;
    }
  }

  // Extract active tags present in the filtered operations
  const activeTagNames = new Set<string>();
  for (const pathObj of Object.values(filteredPaths)) {
    for (const operationObj of Object.values(pathObj as Record<string, any>)) {
      const op: any = operationObj;
      if (op && op.tags && Array.isArray(op.tags)) {
        op.tags.forEach((tag: string) => activeTagNames.add(tag));
      }
    }
  }

  cloned.paths = filteredPaths;
  if (cloned.tags && Array.isArray(cloned.tags)) {
    cloned.tags = cloned.tags.filter((tagObj: any) => activeTagNames.has(tagObj.name));
  }

  cloned.info.title =
    targetAudience === 'public'
      ? 'Jan Samvad Hindi News Platform - Public APIs'
      : 'Jan Samvad Hindi News Platform - Admin & Staff APIs';
  cloned.info.description =
    targetAudience === 'public'
      ? 'Public unauthenticated REST API endpoints for Frontend, Mobile Apps, News Feeds & Discovery.'
      : 'Protected Admin & Staff REST API endpoints for Content Management, Editorial Workflows, Ads, and Administration.';

  return cloned;
};

export const swaggerSpecPublic = filterSpecByAudience(swaggerSpec, 'public');
export const swaggerSpecAdmin = filterSpecByAudience(swaggerSpec, 'admin');
