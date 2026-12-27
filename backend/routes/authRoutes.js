
import express from "express";

import {
    registerStudent,
    loginStudent,
    getMe
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerStudent);
router.post("/login", loginStudent);

// Protected route
router.get("/me", protect, getMe);

export default router;
