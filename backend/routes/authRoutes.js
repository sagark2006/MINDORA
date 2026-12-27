
import express from "express";

import {
    registerStudent,
    loginStudent,
    getMe,
    updateProfile,
    uploadProfilePicture
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Public routes
router.post("/register", registerStudent);
router.post("/login", loginStudent);

// Protected routes
router.get("/me", protect, getMe);

router.put("/profile", protect, updateProfile);

router.post(
    "/profile-picture",
    protect,
    upload.single("profilePicture"),
    uploadProfilePicture
);

export default router;