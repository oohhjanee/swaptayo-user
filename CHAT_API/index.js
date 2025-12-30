import express from "express";
import bodyParser from "body-parser";
import mongoose from "mongoose";
import cors from "cors";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { Server } from "socket.io";
import { ChatModel } from "./models.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));

/*
    MULTER SETUP FOR STORING FILES
*/
const uploadDir = path.join(__dirname, "../uploads/chat");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

import https from "https";
import fs from "fs";

// SSL certs from Let's Encrypt (update path if needed)
const privateKey = fs.readFileSync("/etc/letsencrypt/live/swaptayo.com/privkey.pem", "utf8");
const certificate = fs.readFileSync("/etc/letsencrypt/live/swaptayo.com/cert.pem", "utf8");
const ca = fs.readFileSync("/etc/letsencrypt/live/swaptayo.com/fullchain.pem", "utf8");

const credentials = { key: privateKey, cert: certificate, ca: ca };

// ✅ Create HTTPS server instead of HTTP
const httpsServer = https.createServer(credentials, app);

// ✅ Use the HTTPS server in your Socket.IO setup
const io = new Server(httpsServer, {
  cors: {
    origin: "https://swaptayo.com",  // or "*" for testing
    methods: ["GET", "POST"]
  }
});


// Connect to MongoDB
(async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/swaptayo");
    console.log("✅ MongoDB connected");
  } catch (err) {
    console.error("❌ MongoDB connection error:", err);
  }
})();


/*
    ROUTES
*/

// ✅ Upload image
app.post("/chat/upload", upload.single("image"), async (req, res) => {
  try {
    const { sender_id, recipient_id, chat_id } = req.body;

    const newMessage = new ChatModel({
      chat_id,
      sender_id,
      recipient_id,
      message: "",
      image_url: `/uploads/chat/${req.file.filename}`,
      type: "image"
    });

    await newMessage.save();
    io.to(chat_id).emit("chat", newMessage);

    res.json(newMessage);
  } catch (err) {
    console.error("Image upload failed:", err);
    res.status(500).json({ message: "Image upload failed" });
  }
});

// ✅ Get inbox for a user
app.get("/chat/inbox/:userId", async (req, res) => {
  const { userId } = req.params;
  const uid = Number(userId);

  try {
const conversations = await ChatModel.aggregate([
  {
    $match: {
      $or: [
        { sender_id: uid },
        { recipient_id: uid }
      ]
    }
  },
  { $sort: { created_at: -1 } },
  {
    $group: {
      _id: {
        $cond: [
          { $gt: ["$sender_id", "$recipient_id"] },
          { $concat: [{ $toString: "$recipient_id" }, "-", { $toString: "$sender_id" }] },
          { $concat: [{ $toString: "$sender_id" }, "-", { $toString: "$recipient_id" }] }
        ]
      },
      last_message: { $first: "$message" },
      last_image_url: { $first: "$image_url" },
      last_type: { $first: "$type" },
      sender_id: { $first: "$sender_id" },
      recipient_id: { $first: "$recipient_id" },
      created_at: { $first: "$created_at" }
    }
  }
]);


    res.json(conversations);
  } catch (err) {
    console.error("Inbox error:", err);
    res.status(500).json({ message: "Error retrieving inbox" });
  }
});

// ✅ Get latest message
app.get("/chat/latest/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const latestMessage = await ChatModel.findOne({
      $or: [
        { sender_id: Number(userId) },
        { recipient_id: Number(userId) }
      ]
    })
      .sort({ created_at: -1 })
      .limit(1);

    if (!latestMessage) {
      return res.status(404).json({ message: "No messages found for this user." });
    }

    res.json(latestMessage);
  } catch (err) {
    console.error("Latest error:", err);
    res.status(500).json({ message: "Error fetching latest message." });
  }
});

// ✅ Get all chat messages between 2 users
app.get("/chat/:user1/:user2", async (req, res) => {
  const { user1, user2 } = req.params;
  try {
    const messages = await ChatModel.find({
      $or: [
        { sender_id: Number(user1), recipient_id: Number(user2) },
        { sender_id: Number(user2), recipient_id: Number(user1) }
      ]
    }).sort({ created_at: 1 });

    res.json(messages);
  } catch (err) {
    console.error("Chat error:", err);
    res.status(500).json({ message: "Error retrieving chat" });
  }
});

/*
    SOCKET.IO EVENTS
*/
io.on("connection", (socket) => {
  console.log("New client connected:", socket.id);

  socket.on("joinRoom", (chat_id) => {
    socket.join(chat_id);
  });
  // 🆕 Each socket also joins their personal user room
socket.on("registerUser", (userId) => {
  socket.join("user-" + userId);
  console.log(`User ${userId} registered to personal room`);
});

  socket.on("chat", async (data) => {
    try {
      const chat_id = data.chat_id || generateChatId(data.sender_id, data.recipient_id);

      const newMessage = new ChatModel({
        chat_id,
        sender_id: data.sender_id,
        recipient_id: data.recipient_id,
        message: data.message || "",
        image_url: data.image_url || "",
        type: data.image_url ? "image" : (data.message ? "text" : "file")
      });

      await newMessage.save();
      io.to(chat_id).emit("chat", newMessage);
      io.to("user-" + data.recipient_id).emit("chat", newMessage);
      

    } catch (err) {
      console.error("Error sending chat:", err);
    }
  });

  socket.on("disconnect", () => {
    console.log("Client disconnected:", socket.id);
  });
});

/*
    HELPERS
*/
function generateChatId(user1, user2) {
  return [user1, user2].sort().join("-");
}

httpsServer.listen(3000, () => {
  console.log("🚀 Chat API running at https://swaptayo.com:3000");
});
