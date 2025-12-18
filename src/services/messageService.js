import { dbAll, dbGet, dbRun } from "../config/db.js";

export const messageService = {
  listByChat: async (chatId) =>
    dbAll(
      `
      SELECT
        m.id, m.chat_id, m.user_id, u.name as user_name,
        m.text, m.created_at, m.updated_at
      FROM messages m
      JOIN users u ON u.id = m.user_id
      WHERE m.chat_id = ?
      ORDER BY m.created_at ASC
      `,
      [chatId]
    ),

  create: async (chatId, userId, text) =>
    dbRun(
      `
      INSERT INTO messages (chat_id, user_id, text)
      SELECT ?, ?, ?
      WHERE EXISTS (SELECT 1 FROM chats WHERE id = ?)
      `,
      [chatId, userId, text, chatId]
    ),

  getById: async (chatId, messageId) =>
    dbGet(
      `
      SELECT
        m.id, m.chat_id, m.user_id, u.name as user_name,
        m.text, m.created_at, m.updated_at
      FROM messages m
      JOIN users u ON u.id = m.user_id
      WHERE m.chat_id = ? AND m.id = ?
      `,
      [chatId, messageId]
    ),

  updateText: async (chatId, userId, messageId, text) =>
    dbRun(
      `
      UPDATE messages
      SET text = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ? AND chat_id = ? AND user_id = ?
        AND EXISTS (SELECT 1 FROM chats WHERE id = ?)
      `,
      [text, messageId, chatId, userId, chatId]
    ),

  remove: async (chatId, userId, messageId) =>
    dbRun(
      `
      DELETE FROM messages
      WHERE id = ? AND chat_id = ? AND user_id = ?
        AND EXISTS (SELECT 1 FROM chats WHERE id = ?)
      `,
      [messageId, chatId, userId, chatId]
    ),
};
