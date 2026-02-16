// import { z } from "zod";

// const envSchema = z.object({
//   PORT: z.coerce.number().default(3000),
//   REACT_ENV: z.enum(["development", "production", "test"]).default("development"),
//   REACT_SERVER_BASE_URL: z.string(),
// });

// export const env = envSchema.parse(import.meta.env);


import { z } from "zod";

// Define schema
const envSchema = z.object({
  PORT: z
    .string()
    .optional()
    .transform((port) => (port ? parseInt(port, 10) : 3000)),

  REACT_ENV: z
    .enum(["development", "production", "test"])
    .default(process.env.NODE_ENV || "development"),

  REACT_SERVER_BASE_URL: z
    .string()
    .min(1)
    .default("https://backenddev.cureka.com"),
    // .default("https://curekamongo.openteqdev.com"),
    // .default("http://localhost:4002")

  NEXT_PUBLIC_GOKWIK_MID: z
    .string()
    .min(1)
    .optional(),
});

// Parse
let parsedEnv;
try {
  parsedEnv = envSchema.parse({
    PORT: process.env.PORT,
    REACT_ENV: process.env.NODE_ENV,
    REACT_SERVER_BASE_URL: process.env.REACT_SERVER_BASE_URL,
    NEXT_PUBLIC_GOKWIK_MID: process.env.NEXT_PUBLIC_GOKWIK_MID,
  });
} catch (err) {
  console.error("Zod Validation Error:", err.errors);
  if (typeof process !== "undefined" && process.exit) process.exit(1);
}

// Export
export { parsedEnv as env };

