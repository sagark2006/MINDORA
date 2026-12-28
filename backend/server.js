import studentRoutes from "./routes/studentRoutes.js";
import connectionRoutes from "./routes/connectionRoutes.js";
import authRoutes from "./routes/authRoutes.js";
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

// Test API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to MINDORA API 🚀"
    });
});


// Database connection and server startup
const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`MINDORA Server running on port ${PORT}`);
    });
};

startServer();