import express from "express";
import cors from "cors";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";

import { env } from "./config/env.js";
import "./config/db.js";

import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chats.js";

import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { setupWebSocket } from "./ws/setupWebSocket.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

app.use(express.json());

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin) return cb(null, true);
      if (env.CORS_ORIGINS.includes("*") || env.CORS_ORIGINS.includes(origin)) {
        return cb(null, true);
      }
      return cb(new Error("CORS blocked: " + origin));
    },
    credentials: true,
  })
);

app.use(express.static(path.join(__dirname, "../public")));

app.use("/api/auth", authRoutes);
app.use("/api/chats", chatRoutes);

app.get("/api/health", (req, res) => {
  res.json({ ok: true, uptime: process.uptime(), ts: new Date().toISOString() });
});

app.use(notFound);
app.use(errorHandler);

const server = http.createServer(app);

setupWebSocket(server, app);

server.listen(env.PORT, () => {
  console.log(`🚀 Server: http://localhost:${env.PORT}`);
  console.log(`🔌 WS: ws://localhost:${env.PORT}?token=...`);
});
