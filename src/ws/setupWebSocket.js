import { WebSocketServer } from "ws";
import { verifyToken } from "../utils/jwt.js";

export const setupWebSocket = (server, app) => {
  const wss = new WebSocketServer({ server });

  const clients = new Set();

  const safeSend = (ws, data) => {
    if (ws.readyState === ws.OPEN) ws.send(JSON.stringify(data));
  };

  const broadcastToChat = (chatId, event) => {
    for (const ws of clients) {
      if (ws.subscriptions?.has(chatId)) {
        safeSend(ws, event);
      }
    }
  };

  app.set("broadcastToChat", broadcastToChat);

  wss.on("connection", (ws, req) => {
    try {
      const url = new URL(req.url, "http://localhost");
      const token = url.searchParams.get("token");

      const payload = token ? verifyToken(token) : null;
      if (!payload?.id) {
        ws.close(1008, "Unauthorized");
        return;
      }

      ws.userId = payload.id;
      ws.subscriptions = new Set();
      clients.add(ws);

      safeSend(ws, { type: "ws:ready", userId: ws.userId });

      ws.on("message", (raw) => {
        try {
          const msg = JSON.parse(raw.toString());
          if (msg.type === "join" && Number.isFinite(Number(msg.chatId))) {
            const chatId = Number(msg.chatId);
            ws.subscriptions.add(chatId);
            safeSend(ws, { type: "ws:joined", chatId });
            return;
          }
          if (msg.type === "leave" && Number.isFinite(Number(msg.chatId))) {
            const chatId = Number(msg.chatId);
            ws.subscriptions.delete(chatId);
            safeSend(ws, { type: "ws:left", chatId });
            return;
          }
          safeSend(ws, { type: "ws:error", error: "Unknown message type" });
        } catch {
          safeSend(ws, { type: "ws:error", error: "Bad JSON" });
        }
      });

      ws.on("close", () => {
        clients.delete(ws);
      });
    } catch {
      ws.close(1011, "Server error");
    }
  });

  console.log("✅ WebSocket ready");
  return { wss, broadcastToChat };
};
