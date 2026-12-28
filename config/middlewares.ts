import type { Core } from '@strapi/strapi';

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 5;
const contactRequests = new Map<string, { count: number; resetAt: number }>();

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Middlewares => {
  const allowedOrigins = env('CORS_ORIGINS', 'http://localhost:3000')
    .split(',')
    .map((origin: string) => origin.trim())
    .filter(Boolean);

  return [
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::security',
    config: {
      contentSecurityPolicy: {
        useDefaults: true,
        directives: {
          'img-src': [
            "'self'",
            'data:',
            'blob:',
            'res.cloudinary.com',
          ],
          'media-src': [
            "'self'",
            'data:',
            'blob:',
            'res.cloudinary.com',
          ],
          'connect-src': [
            "'self'",
            'https:',
          ],
        },
      },
    },
  },
  {
    name: 'strapi::cors',
    config: {
      origin: (ctx: { get(name: string): string }) => {
        const requestOrigin = ctx.get('Origin');
        return allowedOrigins.includes(requestOrigin) ? requestOrigin : '';
      },
      credentials: true,
    },
  },
  async (ctx, next) => {
    if (ctx.method !== 'POST' || ctx.path !== '/api/contact-messages') {
      return next();
    }

    const now = Date.now();
    const key = ctx.ip;
    const current = contactRequests.get(key);

    if (contactRequests.size > 1000) {
      for (const [requestKey, entry] of contactRequests) {
        if (entry.resetAt <= now) contactRequests.delete(requestKey);
      }
    }

    if (!current || current.resetAt <= now) {
      contactRequests.set(key, {
        count: 1,
        resetAt: now + RATE_LIMIT_WINDOW_MS,
      });
      return next();
    }

    if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
      ctx.status = 429;
      ctx.set('Retry-After', String(Math.ceil((current.resetAt - now) / 1000)));
      ctx.body = { error: { message: 'Too many contact requests. Please try again later.' } };
      return;
    }

    current.count += 1;
    return next();
  },
  'strapi::poweredBy',
  'strapi::query',
  'strapi::body',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
  ];
};

export default config;
