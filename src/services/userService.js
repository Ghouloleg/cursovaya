import { dbGet, dbRun } from "../config/db.js";

export const userService = {
  findByEmail: async (email) =>
    dbGet("SELECT id, email, password, name FROM users WHERE email = ?", [email]),

  findById: async (id) =>
    dbGet("SELECT id, email, name, created_at FROM users WHERE id = ?", [id]),

  create: async ({ email, passwordHash, name }) =>
    dbRun("INSERT INTO users (email, password, name) VALUES (?, ?, ?)", [
      email,
      passwordHash,
      name,
    ]),
};
