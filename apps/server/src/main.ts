import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const port = process.env.PORT ?? 3000;
  const url = `http://localhost:${port}`;

  app.use(helmet());
  const allowedOrigins = [
    ...new Set(
      [
        ...(process.env.ALLOWED_ORIGINS?.split(',').map((s) =>
          s.trim().replace(/\/+$/, ''),
        ) || []), // remove trailing slashes
      ].map((o) => o.replace(/\/+$/, '')), // normalize all
    ),
  ].filter(Boolean);

  console.log('🟢 CORS allowed origins (normalized):', allowedOrigins);

  app.enableCors({
    origin: (origin: any, callback: any) => {
      if (!origin) {
        console.log('CORS: No origin (allowed for curl/Postman)');
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/+$/, '');

      // Helper to check if the origin matches any allowed pattern (including wildcards)
      const isValidlyAllowed = allowedOrigins.some((pattern) => {
        if (pattern === normalizedOrigin) return true;

        // Handle wildcard patterns like https://*.develop.maartly.com
        if (pattern.includes('*')) {
          // Escape dots and replace * with a regex-friendly match for subdomains
          const regexPattern = new RegExp(
            '^' +
              pattern.replace(/\./g, '\\.').replace(/\*/g, '[a-z0-9-]+') +
              '$',
          );
          return regexPattern.test(normalizedOrigin);
        }

        return false;
      });

      console.log('Incoming CORS Origin header (normalized):', {
        normalizedOrigin,
        allowedOrigins,
      });

      const isAllowed =
        isValidlyAllowed ||
        normalizedOrigin.startsWith('http://localhost:') ||
        normalizedOrigin.startsWith('http://127.0.0.1:') ||
        normalizedOrigin.startsWith('http://[::1]:') ||
        process.env.NODE_ENV === 'development';

      if (isAllowed) {
        callback(null, true);
      } else {
        console.warn(
          `🚫 CORS blocked request from: ${origin} (normalized: ${normalizedOrigin})`,
        );
        callback(
          new Error(`CORS policy: ${origin} not allowed by server`),
          false,
        );
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: [
      'Content-Type',
      'Authorization',
      'Accept',
      'Origin',
      'Referer',
      'User-Agent',
    ],
    exposedHeaders: ['x-amzn-requestid', 'content-type', 'authorization'],
  });

  // Performance middlewares
  app.use(compression());
  app.use(cookieParser());

  await app.listen(port);
  console.log(`Application running at ${url}`);
}
bootstrap();
