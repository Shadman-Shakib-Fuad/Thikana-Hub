import "dotenv/config";
import { z } from "zod";

const mongoUriSchema = z
  .string()
  .regex(/^mongodb(\+srv)?:\/\//)
  .refine(
    (value) => !/<[^>]+>|MAIN_PASSWORD|AUDIT_PASSWORD/.test(value)
  );

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(5000),

  CLIENT_URL: z.string().url(),

  MOBILE_AUTH_ENABLED: z.enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),

  MONGODB_URI: mongoUriSchema,

  MONGODB_DB_NAME: z.string().min(1),

  AUDIT_MONGODB_URI: mongoUriSchema,

  AUDIT_DB_NAME: z.string().min(1),

  GMAIL_CLIENT_ID: z.string().min(1).endsWith(".apps.googleusercontent.com"),
  GMAIL_CLIENT_SECRET: z.string().min(1),
  GMAIL_REFRESH_TOKEN: z.string().min(1),
  GMAIL_SENDER_EMAIL: z.string().email(),
  LOGIN_OTP_KEY: z.string().regex(/^[a-f0-9]{64}$/i),

  ADDRESS_ENCRYPTION_KEY: z
    .string()
    .regex(/^[a-f0-9]{64}$/i),
});

const result = envSchema.safeParse(process.env);

if (!result.success) {
  const invalidFields = [
    ...new Set(
      result.error.issues.map(
        (issue) => issue.path.join(".")
      )
    ),
  ];

  console.error(
    "[CONFIG] Invalid environment variables:",
    invalidFields.join(", ")
  );

  process.exit(1);
}

if (
  result.data.MONGODB_DB_NAME ===
  result.data.AUDIT_DB_NAME
) {
  console.error(
    "[CONFIG] Main and audit databases must be different."
  );

  process.exit(1);
}

if (
  result.data.MONGODB_URI ===
  result.data.AUDIT_MONGODB_URI
) {
  console.error(
    "[CONFIG] Database connection strings must be separate."
  );

  process.exit(1);
}

if (result.data.MOBILE_AUTH_ENABLED &&
    new URL(result.data.CLIENT_URL).origin === "https://localhost") {
  console.error("[CONFIG] Mobile and website origins must be distinct.");
  process.exit(1);
}

export const env = Object.freeze(result.data);
