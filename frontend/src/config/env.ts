import { z } from "zod"

const envSchema = z.object({
  VITE_API_URL: z.string().url().default("http://localhost:8000/api/v1"),
  VITE_MOCK_API: z.string().transform((s) => s === "true").default("true"),
  VITE_APP_ENV: z.enum(["development", "staging", "production"]).default("development"),
  VITE_APP_VERSION: z.string().default("0.1.0"),
})

// Process import.meta.env through Zod for type safety and defaults
const _env = envSchema.safeParse(import.meta.env)

if (!_env.success) {
  console.error("❌ Invalid environment variables:", _env.error.format())
  throw new Error("Invalid environment variables")
}

export const env = _env.data
