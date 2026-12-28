
import express from "express";

import { protect } from "../middleware/authMiddleware.js";

import {
    sendRequest,
    getReceivedRequests,
    getSentRequests,
    acceptRequest,
    rejectRequest,
    getConnections,
    removeConnection
} from "../controllers/connectionController.js";

const router = express.Router();

// All connection APIs require authentication
router.use(protect);

// Send connection request
router.post("/:studentId", sendRequest);

// Get received requests
router.get("/received", getReceivedRequests);

// Get sent requests
router.get("/sent", getSentRequests);

// Get accepted connections
router.get("/", getConnections);

// Accept request
router.put("/:id/accept", acceptRequest);

// Reject request
router.put("/:id/reject", rejectRequest);

// Cancel request or remove connection
router.delete("/:id", removeConnection);

export default router;
