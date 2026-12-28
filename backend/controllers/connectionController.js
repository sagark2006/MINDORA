
import mongoose from "mongoose";
import Connection from "../models/Connection.js";
import Student from "../models/Student.js";

const createPairKey = (id1, id2) => {
    return [id1.toString(), id2.toString()].sort().join("_");
};

// ======================================
// SEND CONNECTION REQUEST
// POST /api/connections/:studentId
// ======================================

export const sendRequest = async (req, res) => {
    try {
        const senderId = req.user.id;
        const receiverId = req.params.studentId;

        if (!mongoose.isValidObjectId(receiverId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid student ID"
            });
        }

        if (senderId.toString() === receiverId.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot connect with yourself"
            });
        }

        const receiver = await Student.findById(receiverId);

        if (!receiver) {
            return res.status(404).json({
                success: false,
                message: "Student not found"
            });
        }

        const pairKey = createPairKey(senderId, receiverId);

        const existing = await Connection.findOne({ pairKey });

        if (existing) {
            if (existing.status === "accepted") {
                return res.status(409).json({
                    success: false,
                    message: "You are already connected"
                });
            }

            if (existing.status === "pending") {
                if (existing.sender.toString() === senderId.toString()) {
                    return res.status(409).json({
                        success: false,
                        message: "Connection request already sent"
                    });
                }

                return res.status(409).json({
                    success: false,
                    message: "This student has already sent you a request"
                });
            }

            // Allow a new request after a previous rejection
            existing.sender = senderId;
            existing.receiver = receiverId;
            existing.status = "pending";

            await existing.save();

            return res.status(200).json({
                success: true,
                message: "Connection request sent again",
                connection: existing
            });
        }

        const connection = await Connection.create({
            sender: senderId,
            receiver: receiverId,
            pairKey,
            status: "pending"
        });

        res.status(201).json({
            success: true,
            message: "Connection request sent successfully",
            connection
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A connection request already exists"
            });
        }

        console.error("Send Request Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to send connection request"
        });
    }
};


// ======================================
// GET RECEIVED REQUESTS
// GET /api/connections/received
// ======================================

export const getReceivedRequests = async (req, res) => {
    try {
        const requests = await Connection.find({
            receiver: req.user.id,
            status: "pending"
        })
        .populate("sender", "name profilePicture skills branch")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Received Requests Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch received requests"
        });
    }
};


// ======================================
// GET SENT REQUESTS
// GET /api/connections/sent
// ======================================

export const getSentRequests = async (req, res) => {
    try {
        const requests = await Connection.find({
            sender: req.user.id,
            status: "pending"
        })
        .populate("receiver", "name profilePicture skills branch")
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: requests.length,
            requests
        });

    } catch (error) {
        console.error("Sent Requests Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch sent requests"
        });
    }
};


// ======================================
// ACCEPT CONNECTION REQUEST
// PUT /api/connections/:id/accept
// ======================================

export const acceptRequest = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid connection ID"
            });
        }

        const connection = await Connection.findOneAndUpdate(
            {
                _id: id,
                receiver: req.user.id,
                status: "pending"
            },
            {
                $set: { status: "accepted" }
            },
            {
                new: true,
                runValidators: true
            }
        )
        .populate("sender", "name profilePicture")
        .populate("receiver", "name profilePicture");

        if (!connection) {
            return res.status(404).json({
                success: false,
                message: "Pending request not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Connection request accepted",
            connection
        });

    } catch (error) {
        console.error("Accept Request Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to accept request"
        });
    }
};


// ======================================
// REJECT CONNECTION REQUEST
// PUT /api/connections/:id/reject
// ======================================

export const rejectRequest = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid connection ID"
            });
        }

        const connection = await Connection.findOneAndUpdate(
            {
                _id: id,
                receiver: req.user.id,
                status: "pending"
            },
            {
                $set: { status: "rejected" }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!connection) {
            return res.status(404).json({
                success: false,
                message: "Pending request not found"
            });
        }

        res.status(200).json({
            success: true,
            message: "Connection request rejected"
        });

    } catch (error) {
        console.error("Reject Request Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to reject request"
        });
    }
};


// ======================================
// GET ACCEPTED CONNECTIONS
// GET /api/connections
// ======================================

export const getConnections = async (req, res) => {
    try {
        const connections = await Connection.find({
            $or: [
                { sender: req.user.id },
                { receiver: req.user.id }
            ],
            status: "accepted"
        })
        .populate("sender", "name profilePicture skills branch")
        .populate("receiver", "name profilePicture skills branch")
        .sort({ updatedAt: -1 });

        const students = connections.map(connection => {
            return connection.sender._id.toString() === req.user.id.toString()
                ? connection.receiver
                : connection.sender;
        });

        res.status(200).json({
            success: true,
            count: students.length,
            connections: students
        });

    } catch (error) {
        console.error("Get Connections Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to fetch connections"
        });
    }
};


// ======================================
// CANCEL REQUEST / REMOVE CONNECTION
// DELETE /api/connections/:id
// ======================================

export const removeConnection = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid connection ID"
            });
        }

        const connection = await Connection.findOne({
            _id: id,
            $or: [
                { sender: req.user.id },
                { receiver: req.user.id }
            ]
        });

        if (!connection) {
            return res.status(404).json({
                success: false,
                message: "Connection not found"
            });
        }

        // A receiver can only cancel by removing a pending
        // request if the request is still pending.
        if (
            connection.status === "pending" &&
            connection.receiver.toString() === req.user.id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Only the sender can cancel a pending request"
            });
        }

        await connection.deleteOne();

        res.status(200).json({
            success: true,
            message: connection.status === "pending"
                ? "Connection request cancelled"
                : "Connection removed successfully"
        });

    } catch (error) {
        console.error("Remove Connection Error:", error);

        res.status(500).json({
            success: false,
            message: "Unable to remove connection"
        });
    }
};
