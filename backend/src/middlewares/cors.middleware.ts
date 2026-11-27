import cors from "cors";
import { ENV } from "../config/env.config";

export const corsMiddleware = cors({
  origin: (origin, callback) => {
    // Permitir requisições sem origin (como mobile apps nativos, Postman, curl)
    if (!origin) return callback(null, true);

    if (ENV.ALLOWED_ORIGINS.includes("*") || ENV.ALLOWED_ORIGINS.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error(`Origem '${origin}' não autorizada pela política CORS.`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"]
});
