import dotenv from "dotenv";
dotenv.config();

const splitList = (v) =>
  (v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export const env = {
  PORT: Number(process.env.PORT || 3000),
  NODE_ENV: process.env.NODE_ENV || "development",
  DB_PATH: process.env.DB_PATH || "./database/chat.db",
  JWT_SECRET: process.env.JWT_SECRET || "fallback_secret_do_not_use",
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  CORS_ORIGINS: splitList(process.env.CORS_ORIGINS || "http://localhost:3000"),
};
