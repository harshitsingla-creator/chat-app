const express = require("express");
const app = express();
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
require("dotenv").config(); // Load environment variables

app.use(cors());
const server = http.createServer(app);

// Use process.env for security during deployment
const mongoURI = process.env.MONGODB_URI || "mongodb+srv://harshitsinglax7:harshit123@harshitsingla.twsbuvw.mongodb.net/chatDB?retryWrites=true&w=majority";

mongoose.connect(mongoURI)
  .then(() => console.log("--- MongoDB Connected Successfully! ---"))
  .catch((err) => console.log("MongoDB Connection Error: ", err));

const MessageSchema = new mongoose.Schema({
  room: String,
  author: String,
  message: String,
  time: String,
});
const Message = mongoose.model("Message", MessageSchema);

const io = new Server(server, {
  cors: {
    // This allows the frontend to connect from local OR your future deployed URL
    origin: ["http://localhost:3000", process.env.FRONTEND_URL],
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  socket.on("join_room", async (room) => {
    socket.join(room);
    console.log(`User joined room: ${room}`);
    const existingMessages = await Message.find({ room: room });
    socket.emit("load_messages", existingMessages);
  });

  socket.on("send_message", async (data) => {
    const newMessage = new Message(data);
    await newMessage.save();
    socket.to(data.room).emit("receive_message", data);
  });
});

// Use the port provided by the host, or 3001 as a backup
const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`SERVER RUNNING ON PORT ${PORT}`);
});