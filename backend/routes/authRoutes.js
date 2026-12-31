import express from "express";
import {
    updateProfileValidation
} from "../middleware/profileValidation.js";

import {
    registerStudent,
    loginStudent,
    getMe,
    updateProfile,
    uploadProfilePicture
} from "../controllers/authController.js";

import { protect } from "../middleware/authMiddleware.js";
import upload from "../middleware/uploadMiddleware.js";

import { validateRequest } from "../middleware/validationMiddleware.js";

import {
    registerValidation,
    loginValidation
} from "../middleware/authValidation.js";

const router = express.Router();

// Public routes
router.post(
    "/register",
    registerValidation,
    validateRequest,
    registerStudent
);

router.post(
    "/login",
    loginValidation,
    validateRequest,
    loginStudent
);

// Protected routes
router.get("/me", protect, getMe);

router.put(
    "/profile",
    protect,
    updateProfileValidation,
    validateRequest,
    updateProfile
);

router.post(
    "/profile-picture",
    protect,
    upload.single("profilePicture"),
    uploadProfilePicture
);

export default router;
