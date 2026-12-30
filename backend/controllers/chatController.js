import mongoose from "mongoose";
import Conversation from "../models/Conversation.js";
import Connection from "../models/Connection.js";
import Student from "../models/Student.js";
import Message from "../models/Message.js";

// 1. Create or get conversation
export const createConversation = async (req, res) => {
    try {
        const currentUserId = req.user.id;
        const { studentId } = req.body;

        if (!mongoose.Types.ObjectId.isValid(studentId)) {
            return res.status(400).json({
                message: "Invalid student ID"
            });
        }

        if (currentUserId === studentId) {
            return res.status(400).json({
                message: "You cannot chat with yourself"
            });
        }

        const student = await Student.findById(studentId);

        if (!student) {
            return res.status(404).json({
                message: "Student not found"
            });
        }

        const connection = await Connection.findOne({
            status: "accepted",
            $or: [
                {
                    sender: currentUserId,
                    receiver: studentId
                },
                {
                    sender: studentId,
                    receiver: currentUserId
                }
            ]
        });

        if (!connection) {
            return res.status(403).json({
                message: "You must be connected before starting a chat"
            });
        }

        const participantKey = [
            currentUserId.toString(),
            studentId.toString()
        ].sort().join("_");

        let conversation = await Conversation.findOne({
            participantKey
        }).populate(
            "participants",
            "name profilePicture"
        );

        if (conversation) {
            return res.status(200).json({
                message: "Existing conversation found",
                conversation
            });
        }

        conversation = await Conversation.create({
            participants: [currentUserId, studentId],
            participantKey
        });

        await conversation.populate(
            "participants",
            "name profilePicture"
        );

        return res.status(201).json({
            message: "Conversation created successfully",
            conversation
        });

    } catch (error) {
        // Handles simultaneous requests for the same conversation
        if (error.code === 11000) {
            const participantKey = [
                req.user.id.toString(),
                req.body.studentId.toString()
            ].sort().join("_");

            const existing = await Conversation.findOne({
                participantKey
            }).populate("participants", "name profilePicture");

            if (existing) {
                return res.status(200).json({
                    message: "Existing conversation found",
                    conversation: existing
                });
            }
        }

        console.error("Create conversation error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// 2. Get all conversations of logged-in student
export const getConversations = async (req, res) => {
    try {
        const conversations = await Conversation.find({
            participants: req.user.id
        })
            .populate("participants", "name profilePicture")
            .populate({
                path: "lastMessage",
                populate: {
                    path: "sender",
                    select: "name"
                }
            })
            .sort({ updatedAt: -1 });

        return res.status(200).json({
            count: conversations.length,
            conversations
        });

    } catch (error) {
        console.error("Get conversations error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};


// 3. Get messages of a conversation
export const getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({
                message: "Invalid conversation ID"
            });
        }

        const conversation = await Conversation.findOne({
            _id: conversationId,
            participants: req.user.id
        });

        if (!conversation) {
            return res.status(404).json({
                message: "Conversation not found"
            });
        }

        const page = Math.max(
            1,
            parseInt(req.query.page, 10) || 1
        );

        const limit = Math.min(
            100,
            Math.max(1, parseInt(req.query.limit, 10) || 30)
        );

        const totalMessages = await Message.countDocuments({
            conversation: conversationId
        });

        const messages = await Message.find({
            conversation: conversationId
        })
            .populate("sender", "name profilePicture")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        return res.status(200).json({
            messages: messages.reverse(),
            pagination: {
                totalMessages,
                currentPage: page,
                totalPages: Math.ceil(totalMessages / limit),
                limit
            }
        });

    } catch (error) {
        console.error("Get messages error:", error);

        return res.status(500).json({
            message: "Server error"
        });
    }
};