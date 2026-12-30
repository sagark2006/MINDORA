import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
    createConversation,
    getConversations,
    getMessages
} from "../controllers/chatController.js";

const router = express.Router();

router.use(protect);

router.post("/conversation", createConversation);

router.get("/conversations", getConversations);

router.get(
    "/messages/:conversationId",
    getMessages
);

export default router;