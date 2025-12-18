import { messageService } from "../services/messageService.js";

export const listMessages = async (req, res, next) => {
  try {
    const chatId = Number(req.params.id);
    const messages = await messageService.listByChat(chatId);
    res.json(messages);
  } catch (err) {
    next(err);
  }
};

export const createMessage = async (req, res, next) => {
  try {
    const chatId = Number(req.params.id);
    const { text } = req.body;

    const result = await messageService.create(chatId, req.user.id, text);
    if (result.changes === 0) return res.status(404).json({ error: "Chat not found" });

    const message = await messageService.getById(chatId, result.lastID);

    const broadcast = req.app.get("broadcastToChat");
    if (broadcast) broadcast(chatId, { type: "message:new", chatId, message });

    res.status(201).json(message);
  } catch (err) {
    next(err);
  }
};

export const updateMessage = async (req, res, next) => {
  try {
    const chatId = Number(req.params.id);
    const messageId = Number(req.params.messageId);
    const { text } = req.body;

    const result = await messageService.updateText(chatId, req.user.id, messageId, text);
    if (result.changes === 0)
      return res.status(404).json({ error: "Message not found (or not yours)" });

    const message = await messageService.getById(chatId, messageId);

    const broadcast = req.app.get("broadcastToChat");
    if (broadcast) broadcast(chatId, { type: "message:update", chatId, message });

    res.json(message);
  } catch (err) {
    next(err);
  }
};

export const deleteMessage = async (req, res, next) => {
  try {
    const chatId = Number(req.params.id);
    const messageId = Number(req.params.messageId);

    const result = await messageService.remove(chatId, req.user.id, messageId);
    if (result.changes === 0)
      return res.status(404).json({ error: "Message not found (or not yours)" });

    const broadcast = req.app.get("broadcastToChat");
    if (broadcast) broadcast(chatId, { type: "message:delete", chatId, messageId });

    res.json({ message: "Deleted" });
  } catch (err) {
    next(err);
  }
};
