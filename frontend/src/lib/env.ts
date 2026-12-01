import { z } from "zod";
import { Capacitor } from "@capacitor/core";

const rawApiUrl = import.meta.env.VITE_API_BASE_URL;
const isLocalhostUrl =
  !rawApiUrl ||
  rawApiUrl.includes("localhost") ||
  rawApiUrl.includes("127.0.0.1");

// On Android emulator, localhost refers to the emulator itself; 10.0.2.2 reaches the host machine.
const defaultApiUrl =
  Capacitor.isNativePlatform() && isLocalhostUrl
    ? "http://10.0.2.2:5000/api/v1"
    : rawApiUrl || "http://localhost:5000/api/v1";

const envSchema = z.object({
  VITE_API_BASE_URL: z.string().url(),
});

export const env = envSchema.parse({
  VITE_API_BASE_URL: defaultApiUrl,
});