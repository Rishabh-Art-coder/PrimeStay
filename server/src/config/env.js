import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProduction = NODE_ENV === 'production';

function requireSecret(name, minLength = 32) {
  const value = process.env[name];
  if (!value || value.trim().length < minLength) {
    throw new Error(
      `Missing or weak ${name}. Set a strong random value (at least ${minLength} characters) in server/.env.`
    );
  }
  const lower = value.toLowerCase();
  if (lower.includes('replace_with') || lower.includes('primestay_dev_secret')) {
    throw new Error(
      `Insecure placeholder detected for ${name}. Generate a strong random secret before starting the server.`
    );
  }
  return value.trim();
}

const rawClientUrls = [
  process.env.CLIENT_URL,
  ...(process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : []),
  ...(!isProduction
    ? [
        'http://localhost:5173',
        'http://localhost:5174',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174',
      ]
    : []),
]
  .map((url) => url?.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const env = {
  NODE_ENV,
  isProduction,
  PORT: Number(process.env.PORT) || 5000,
  MONGO_URI: (process.env.MONGO_URI || '').trim(),
  JWT_SECRET: requireSecret('JWT_SECRET', 32),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  JWT_ISSUER: process.env.JWT_ISSUER || 'primestay-api',
  JWT_AUDIENCE: process.env.JWT_AUDIENCE || 'primestay-client',
  COOKIE_NAME: process.env.COOKIE_NAME || 'primestay_token',
  BCRYPT_SALT_ROUNDS: Math.min(14, Math.max(10, Number(process.env.BCRYPT_SALT_ROUNDS) || 12)),
  MAX_LOGIN_ATTEMPTS: Math.max(3, Number(process.env.MAX_LOGIN_ATTEMPTS) || 5),
  LOCK_TIME_MINUTES: Math.max(5, Number(process.env.LOCK_TIME_MINUTES) || 15),
  ALLOWED_ORIGINS: [...new Set(rawClientUrls)],
  TRUST_PROXY: process.env.TRUST_PROXY === 'true' || isProduction,
  ALLOW_SEED_RESET: process.env.ALLOW_SEED_RESET === 'true',
  ADMIN_NAME: (process.env.ADMIN_NAME || 'PrimeStay Admin').trim(),
  ADMIN_EMAIL: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
};

if (!env.MONGO_URI) {
  throw new Error(
    'MONGO_URI is not defined. Add your MongoDB Atlas connection string (or local URI) in server/.env.'
  );
}

export default env;
