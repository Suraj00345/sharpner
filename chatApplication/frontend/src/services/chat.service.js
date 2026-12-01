import { io } from "socket.io-client";
import useUserStore from "../store/useUserStore";

let socket = null;

// Normalize URL: Strip trailing '/api' or '/'
const getSocketServerUrl = () => {
  const rawUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";
  return rawUrl.replace(/\/api\/?$/, "").replace(/\/$/, "");
};

export const initializeSocket = () => {
  const user = useUserStore.getState().user;
  if (!user?._id) return null;

  const currentUserId = user._id.toString();

  // If a socket already exists for this exact user, return it directly
  if (socket) {
    if (socket.auth?.userId === currentUserId) {
      if (!socket.connected && !socket.active) {
        socket.connect();
      }
      return socket;
    }
    // If authenticated user changed, tear down previous socket
    disconnectSocket();
  }

  const SERVER_URL = getSocketServerUrl();

  socket = io(SERVER_URL, {
    withCredentials: true,
    transports: ["polling", "websocket"],
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    autoConnect: true,
    auth: {
      userId: currentUserId,
    },
    query: {
      userId: currentUserId, // Backup fallback in query string
    },
  });

  // Re-sync auth credentials on reconnection attempts
  socket.io.on("reconnect_attempt", () => {
    const currentUser = useUserStore.getState().user;
    if (currentUser?._id) {
      const uid = currentUser._id.toString();
      socket.auth = { userId: uid };
      socket.io.opts.query = { userId: uid };
    }
  });

  // Connection events
  socket.on("connect", () => {
    console.log("✅ Socket connected:", socket.id);
    const currentUser = useUserStore.getState().user;
    if (currentUser?._id) {
      socket.emit("user_connected", currentUser._id.toString());
    }
  });

  socket.on("connect_error", (error) => {
    console.error("❌ Socket connection error:", error.message);
  });

  socket.on("disconnect", (reason) => {
    console.log("⚠️ Socket disconnected:", reason);
    if (reason === "io server disconnect") {
      socket.connect();
    }
  });

  return socket;
};

export const getSocket = () => {
  // Only initialize if socket instance does not exist at all
  if (!socket) {
    return initializeSocket();
  }
  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
};
