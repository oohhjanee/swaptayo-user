import mongoose from "mongoose";

const Schema = mongoose.Schema;

// Schema for auto-increment (optional)
const counterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 }
});

const Counter = mongoose.model("Counter", counterSchema);

// ✅ Define the chat schema
const ChatSchema = new Schema(
  {
    chat_id: { type: String, required: true },
    sender_id: { type: Number, required: true },
    recipient_id: { type: Number, required: true },
    message: { type: String, default: "" },
    image_url: { type: String, default: "" },
    type: { type: String, enum: ["text", "image", "file"], default: "text" }
  },
  {
    timestamps: { createdAt: "created_at", updatedAt: "updated_at" }
  }
);

// ✅ Export the model properly
export const ChatModel = mongoose.model("chat", ChatSchema);
