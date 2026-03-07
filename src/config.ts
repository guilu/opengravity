import { config } from 'dotenv';
import { z } from 'zod';

// Load .env variables into process.env
config();

const envSchema = z.object({
  TELEGRAM_BOT_TOKEN: z.string().min(1, "Telegram token is required"),
  TELEGRAM_ALLOWED_USER_IDS: z.string().min(1, "Allowed user IDs are required")
    .transform((str) => str.split(',').map((s) => Number(s.trim())).filter(n => !isNaN(n))),
  GROQ_API_KEY: z.string().min(1, "Groq API key is required"),
  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_MODEL: z.string().default("test/free"),
  DB_PATH: z.string().default("./memory.db"),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().min(1, "Google Application Credentials path is required"),
});

const parseResult = envSchema.safeParse(process.env);

if (!parseResult.success) {
  console.error('❌ Invalid environment variables:', JSON.stringify(parseResult.error.format(), null, 2));
  process.exit(1);
}

export const ENV = parseResult.data;
