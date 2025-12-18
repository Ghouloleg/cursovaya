import express from "express";
import { protect } from "../middleware/auth.js";
import { validate, schemas } from "../middleware/validate.js";
import {
  listChats,
  createChat,
  getChat,
  updateChat,
  deleteChat,
} from "../controllers/chatController.js";
import {
  listMessages,
  createMessage,
  updateMessage,
  deleteMessage,
} from "../controllers/messageController.js";

const router = express.Router();

router.use(protect);

router.get("/", listChats);
router.post("/", validate(schemas.chatCreate), createChat);
router.get("/:id", getChat);
router.put("/:id", validate(schemas.chatUpdate), updateChat);
router.delete("/:id", deleteChat);

router.get("/:id/messages", listMessages);
router.post("/:id/messages", validate(schemas.messageCreate), createMessage);
router.put("/:id/messages/:messageId", validate(schemas.messageUpdate), updateMessage);
router.delete("/:id/messages/:messageId", deleteMessage);

export default router;
