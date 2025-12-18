import { dbAll, dbGet, dbRun } from "../config/db.js";

export const chatService = {
  list: async () =>
    dbAll("SELECT id, name, owner_id, created_at FROM chats ORDER BY created_at ASC"),

  get: async (chatId) =>
    dbGet("SELECT id, name, owner_id, created_at FROM chats WHERE id = ?", [chatId]),

  getByName: async (name) =>
    dbGet("SELECT id, name, owner_id, created_at FROM chats WHERE name = ? LIMIT 1", [name]),

  create: async (name, ownerId) =>
    dbRun("INSERT INTO chats (name, owner_id) VALUES (?, ?)", [name, ownerId]),

  updateName: async (chatId, ownerId, name) =>
    dbRun("UPDATE chats SET name = ? WHERE id = ? AND owner_id = ?", [name, chatId, ownerId]),

  remove: async (chatId, ownerId) =>
    dbRun("DELETE FROM chats WHERE id = ? AND owner_id = ?", [chatId, ownerId]),
};
