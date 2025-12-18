import { chatService } from "../services/chatService.js";

export const listChats = async (req, res, next) => {
  try {
    const chats = await chatService.list();
    res.json(chats);
  } catch (err) {
    next(err);
  }
};

export const createChat = async (req, res, next) => {
  try {
    const { name } = req.body;
    const result = await chatService.create(name, req.user.id);
    const chat = await chatService.get(result.lastID);
    res.status(201).json(chat);
  } catch (err) {
    next(err);
  }
};

export const getChat = async (req, res, next) => {
  try {
    const chatId = Number(req.params.id);
    const chat = await chatService.get(chatId);
    if (!chat) return res.status(404).json({ error: "Chat not found" });
    res.json(chat);
  } catch (err) {
    next(err);
  }
};

export const updateChat = async (req, res, next) => {
  try {
    const chatId = Number(req.params.id);
    const { name } = req.body;

    const result = await chatService.updateName(chatId, req.user.id, name);
    if (result.changes === 0) {
      return res.status(403).json({ error: "Only owner can rename this chat" });
    }

    const chat = await chatService.get(chatId);
    res.json(chat);
  } catch (err) {
    next(err);
  }
};

export const deleteChat = async (req, res, next) => {
  try {
    const chatId = Number(req.params.id);
    const result = await chatService.remove(chatId, req.user.id);
    if (result.changes === 0) {
      return res.status(403).json({ error: "Only owner can delete this chat" });
    }
    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};
