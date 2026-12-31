import { Server } from "socket.io";
import jwt from "jsonwebtoken";

import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";

let io;

// Track connected users
const onlineUsers = new Map();

export const initializeSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: (process.env.CLIENT_URL || "http://localhost:3000")
                .split(",")
                .map(origin => origin.trim()),
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    // Authenticate socket connection
    io.use((socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("Authentication required"));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            socket.userId = decoded.id;

            next();

        } catch (error) {
            next(new Error("Invalid or expired token"));
        }
    });


    io.on("connection", (socket) => {
        const userId = socket.userId.toString();

        console.log("User connected:", userId);

        // Add socket to online users
        const userSockets = onlineUsers.get(userId) || new Set();

        userSockets.add(socket.id);

        onlineUsers.set(userId, userSockets);

        // Join personal room
        socket.join(`user_${userId}`);

        // Notify connected clients
        io.emit("user_online", { userId });


        // Join a conversation room
        socket.on("join_conversation", async ({ conversationId } = {}) => {
            try {
                if (!conversationId) {
                    return socket.emit("chat_error", {
                        message: "Conversation ID required"
                    });
                }

                const conversation = await Conversation.findOne({
                    _id: conversationId,
                    participants: userId
                });

                if (!conversation) {
                    return socket.emit("chat_error", {
                        message: "You are not a participant in this conversation"
                    });
                }

                socket.join(`conversation_${conversationId}`);

                socket.emit("joined_conversation", {
                    conversationId
                });

            } catch (error) {
                socket.emit("chat_error", {
                    message: "Unable to join conversation"
                });
            }
        });


        // Send a real-time message
        socket.on("send_message", async (data = {}) => {
            try {
                const { conversationId, content } = data;

                if (!conversationId || typeof content !== "string") {
                    return socket.emit("chat_error", {
                        message: "Conversation ID and message content are required"
                    });
                }

                const cleanContent = content.trim();

                if (!cleanContent || cleanContent.length > 5000) {
                    return socket.emit("chat_error", {
                        message: "Message must contain 1 to 5000 characters"
                    });
                }

                // Verify conversation membership
                const conversation = await Conversation.findOne({
                    _id: conversationId,
                    participants: userId
                });

                if (!conversation) {
                    return socket.emit("chat_error", {
                        message: "Conversation not found or access denied"
                    });
                }

                // Persist message
                const message = await Message.create({
                    conversation: conversationId,
                    sender: userId,
                    content: cleanContent,
                    readBy: [userId]
                });

                // Populate sender information
                const populatedMessage = await Message.findById(message._id)
                    .populate("sender", "name profilePicture");

                // Update latest message
                await Conversation.findByIdAndUpdate(
                    conversationId,
                    {
                        lastMessage: message._id,
                        updatedAt: new Date()
                    }
                );

                // Send to both participants
                io.to(`conversation_${conversationId}`).emit(
                    "new_message",
                    populatedMessage
                );

                // Notify the other participant's personal room
                const otherParticipant = conversation.participants.find(
                    id => id.toString() !== userId
                );

                if (otherParticipant) {
                    io.to(`user_${otherParticipant.toString()}`).emit(
                        "conversation_updated",
                        { conversationId }
                    );
                }

            } catch (error) {
                console.error("Send message error:", error);

                socket.emit("chat_error", {
                    message: "Unable to send message"
                });
            }
        });


        // Typing indicator
        socket.on("typing", async ({ conversationId } = {}) => {
            if (!conversationId) return;

            const conversation = await Conversation.findOne({
                _id: conversationId,
                participants: userId
            });

            if (!conversation) return;

            socket.to(`conversation_${conversationId}`).emit(
                "user_typing",
                { conversationId, userId }
            );
        });


        // Stop typing indicator
        socket.on("stop_typing", async ({ conversationId } = {}) => {
            if (!conversationId) return;

            const conversation = await Conversation.findOne({
                _id: conversationId,
                participants: userId
            });

            if (!conversation) return;

            socket.to(`conversation_${conversationId}`).emit(
                "user_stopped_typing",
                { conversationId, userId }
            );
        });


        // Disconnect
        socket.on("disconnect", () => {
            const sockets = onlineUsers.get(userId);

            if (sockets) {
                sockets.delete(socket.id);

                if (sockets.size === 0) {
                    onlineUsers.delete(userId);

                    io.emit("user_offline", { userId });
                }
            }

            console.log("User disconnected:", userId);
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error("Socket.IO has not been initialized");
    }

    return io;
};