
import express from "express";

import {
    getStudents,
    getStudentById
} from "../controllers/studentController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// All student discovery routes require authentication
router.use(protect);

// Search and discover students
router.get("/", getStudents);

// View individual student profile
router.get("/:id", getStudentById);

export default router;
