import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      required: true
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Student",
      required: true
    },

    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 5000
    },

    readBy: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Student"
      }
    ]
  },
  {
    timestamps: true
  }
);

// Retrieve messages in chronological order
messageSchema.index({ conversation: 1, createdAt: -1 });

// Find unread messages efficiently
messageSchema.index({ conversation: 1, readBy: 1 });

const Message = mongoose.model("Message", messageSchema);

export default Message;