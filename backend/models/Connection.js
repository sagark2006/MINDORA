
import mongoose from "mongoose";

const connectionSchema = new mongoose.Schema(
    {
        sender: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true
        },

        receiver: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Student",
            required: true
        },

        // Canonical ID pair prevents reverse duplicate requests
        pairKey: {
            type: String,
            required: true,
            unique: true
        },

        status: {
            type: String,
            enum: ["pending", "accepted", "rejected"],
            default: "pending"
        }
    },
    {
        timestamps: true
    }
);

connectionSchema.index({ receiver: 1, status: 1 });
connectionSchema.index({ sender: 1, status: 1 });

const Connection = mongoose.model(
    "Connection",
    connectionSchema
);

export default Connection;
