import studentRoutes from "./routes/studentRoutes.js";
import connectionRoutes from "./routes/connectionRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import http from "http";
import { initializeSocket } from "./socket/socket.js";
import chatRoutes from "./routes/chatRoutes.js";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import connectDB from "./config/db.js";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
// Authentication routes
app.use("/api/auth", authRoutes);
// Student discovery routes
app.use("/api/students", studentRoutes);
// Connection routes
app.use("/api/connections", connectionRoutes);
app.use("/api/chat", chatRoutes);

// Test API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to MINDORA API 🚀"
    });
});




// Create HTTP server
const httpServer = http.createServer(app);

// Initialize Socket.IO
initializeSocket(httpServer);

// Start server after MongoDB connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        httpServer.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("Socket.IO is ready");
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();


