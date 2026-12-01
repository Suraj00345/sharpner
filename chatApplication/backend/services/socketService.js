const { Server } = require("socket.io");
const User = require("../models/User");
const Message = require("../models/Message");

// Track online users: userId -> Set of socket IDs (multi-tab support)
const onlineUsers = new Map();

// Track typing status: userId -> { conversationId: timeoutRef }
const typingUsers = new Map();

const initializeSocket = (server) => {
  const allowedOrigins = [
    process.env.FRONTEND_URL,
    "http://localhost:5173",
    "http://localhost:3000",
    "http://127.0.0.1:5173",
  ]
    .filter(Boolean)
    .map((origin) => origin.replace(/\/$/, ""));

  const io = new Server(server, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin.replace(/\/$/, ""))) {
          return callback(null, true);
        }
        return callback(new Error("CORS origin not allowed by Socket.io"));
      },
      credentials: true,
      methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    },
    transports: ["polling", "websocket"],
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.on("connection", async (socket) => {
    // 1. Extract userId from auth OR query parameters
    const initialUserId =
      socket.handshake.auth?.userId || socket.handshake.query?.userId;

    // Helper: Register user connection and bind to room
    const registerUserConnection = async (userId) => {
      if (!userId) return;
      const uidStr = userId.toString();
      socket.userId = uidStr;

      if (!onlineUsers.has(uidStr)) {
        onlineUsers.set(uidStr, new Set());
      }
      onlineUsers.get(uidStr).add(socket.id);

      // Join the private room named after the userId
      socket.join(uidStr);
      console.log(`✅ [SOCKET] User ${uidStr} joined room: "${uidStr}" (Socket: ${socket.id})`);

      try {
        await User.findByIdAndUpdate(uidStr, {
          isOnline: true,
          lastSeen: new Date(),
        });
      } catch (err) {
        console.error("DB update error on connect:", err);
      }

      io.emit("user_status", { userId: uidStr, isOnline: true });
    };

    if (initialUserId) {
      await registerUserConnection(initialUserId);
    }

    // Explicit fallback event from client
    socket.on("user_connected", async (connectingUserId) => {
      await registerUserConnection(connectingUserId);
    });

    // 3. Query User Online Status
    socket.on("get_user_status", (requestedUserId, callback) => {
      const isOnline = onlineUsers.has(requestedUserId?.toString());
      if (typeof callback === "function") {
        callback({
          userId: requestedUserId,
          isOnline,
          lastSeen: isOnline ? new Date() : null,
        });
      }
    });

    // 4. Real-time Direct Message Forwarding (Client-to-Client fallback)
    socket.on("send_message", (message) => {
      try {
        const receiverId =
          message?.receiver?._id?.toString() ||
          message?.receiverId?._id?.toString() ||
          message?.receiverId?.toString() ||
          message?.receiver?.toString();

        if (receiverId) {
          console.log(`📤 [SOCKET] Forwarding message to room: "${receiverId}"`);
          io.to(receiverId).emit("receive_message", message);
        }
      } catch (error) {
        console.error("Error sending message via socket:", error);
        socket.emit("message_error", { error: "Failed to send message" });
      }
    });

    // 5. Message Read Notification
    socket.on("message_read", async ({ messageIds, senderId }) => {
      try {
        if (!Array.isArray(messageIds) || messageIds.length === 0) return;

        await Message.updateMany(
          { _id: { $in: messageIds } },
          { $set: { messageStatus: "read" } },
        );

        if (senderId) {
          io.to(senderId.toString()).emit("message_status_update", {
            messageIds,
            messageStatus: "read",
          });
        }
      } catch (error) {
        console.error("Error updating message read status:", error);
      }
    });

    // 6. Typing Indicators
    socket.on("typing_start", ({ conversationId, receiverId }) => {
      const uid = socket.userId;
      if (!uid || !conversationId || !receiverId) return;

      if (!typingUsers.has(uid)) {
        typingUsers.set(uid, {});
      }

      const userTimeouts = typingUsers.get(uid);
      if (userTimeouts[conversationId]) {
        clearTimeout(userTimeouts[conversationId]);
      }

      userTimeouts[conversationId] = setTimeout(() => {
        delete userTimeouts[conversationId];
        io.to(receiverId.toString()).emit("user_typing", {
          userId: uid,
          conversationId,
          isTyping: false,
        });
      }, 3000);

      io.to(receiverId.toString()).emit("user_typing", {
        userId: uid,
        conversationId,
        isTyping: true,
      });
    });

    socket.on("typing_stop", ({ conversationId, receiverId }) => {
      const uid = socket.userId;
      if (!uid || !conversationId || !receiverId) return;

      if (typingUsers.has(uid)) {
        const userTimeouts = typingUsers.get(uid);
        if (userTimeouts[conversationId]) {
          clearTimeout(userTimeouts[conversationId]);
          delete userTimeouts[conversationId];
        }
      }

      io.to(receiverId.toString()).emit("user_typing", {
        userId: uid,
        conversationId,
        isTyping: false,
      });
    });

    // 7. Message Emoji Reactions
    socket.on(
      "add_reaction",
      async ({ messageId, emoji, userId: reactionUserId }) => {
        try {
          const message = await Message.findById(messageId);
          if (!message) return;

          const existingIndex = message.reactions.findIndex(
            (r) => r.user?.toString() === reactionUserId.toString(),
          );

          if (existingIndex > -1) {
            const existing = message.reactions[existingIndex];
            if (existing.emoji === emoji) {
              message.reactions.splice(existingIndex, 1);
            } else {
              message.reactions[existingIndex].emoji = emoji;
            }
          } else {
            message.reactions.push({ user: reactionUserId, emoji });
          }

          await message.save();

          const populatedMessage = await Message.findById(message._id)
            .populate("sender", "username profilePicture")
            .populate("receiver", "username profilePicture")
            .populate("reactions.user", "username");

          const reactionPayload = {
            messageId,
            reactions: populatedMessage.reactions,
          };

          const sId =
            populatedMessage.sender?._id?.toString() ||
            populatedMessage.sender?.toString();
          const rId =
            populatedMessage.receiver?._id?.toString() ||
            populatedMessage.receiver?.toString();

          if (sId) io.to(sId).emit("reaction_update", reactionPayload);
          if (rId) io.to(rId).emit("reaction_update", reactionPayload);
        } catch (error) {
          console.error("Error handling reaction:", error);
        }
      },
    );

    // 8. Disconnection Handler
    const handleDisconnect = async () => {
      const uid = socket.userId;
      if (!uid) return;

      try {
        const userSockets = onlineUsers.get(uid);
        if (userSockets) {
          userSockets.delete(socket.id);
          if (userSockets.size === 0) {
            onlineUsers.delete(uid);
          }
        }

        if (!onlineUsers.has(uid)) {
          if (typingUsers.has(uid)) {
            const userTimeouts = typingUsers.get(uid);
            Object.keys(userTimeouts).forEach((key) =>
              clearTimeout(userTimeouts[key]),
            );
            typingUsers.delete(uid);
          }

          const lastSeen = new Date();
          await User.findByIdAndUpdate(uid, {
            isOnline: false,
            lastSeen,
          });

          io.emit("user_status", {
            userId: uid,
            isOnline: false,
            lastSeen,
          });
        }

        socket.leave(uid);
        console.log(`❌ [SOCKET] User ${uid} disconnected (Socket: ${socket.id})`);
      } catch (error) {
        console.error("Error handling disconnection:", error);
      }
    };

    socket.on("disconnect", handleDisconnect);
  });

  io.socketUserMap = onlineUsers;
  return io;
};

module.exports = initializeSocket;