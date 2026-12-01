import React, { useEffect, useState, useRef } from "react";
import { Send } from "lucide-react";

function Chat({ socket, username, room }) {
  const [currentMessage, setCurrentMessage] = useState("");
  const [messageList, setMessageList] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const sendMessage = async () => {
    if (currentMessage.trim() !== "") {
      const messageData = {
        room: room,
        author: username,
        message: currentMessage,
        time: new Date(Date.now()).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      await socket.emit("send_message", messageData);
      setMessageList((list) => [...list, messageData]);
      setCurrentMessage("");
    }
  };

  useEffect(() => {
    const handleReceiveMessage = (data) => {
      setMessageList((list) => [...list, data]);
    };

    socket.on("receive_message", handleReceiveMessage);

    return () => socket.off("receive_message", handleReceiveMessage);
  }, [socket]);

  useEffect(() => {
    scrollToBottom();
  }, [messageList]);

  return (
    <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-100 flex flex-col h-[550px]">
      {/* Header */}
      <div className="bg-emerald-600 px-6 py-4 text-white flex justify-between items-center">
        <div>
          <h2 className="font-bold text-lg">Live Chat</h2>
          <p className="text-xs text-emerald-100">
            Room Code: <span className="font-semibold">{room}</span>
          </p>
        </div>
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
      </div>

      {/* Message Body */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50">
        {messageList.map((msg, index) => {
          const isMe = username === msg.author;
          return (
            <div
              key={index}
              className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[75%] px-4 py-2.5 rounded-2xl shadow-sm text-sm ${
                  isMe
                    ? "bg-emerald-600 text-white rounded-br-none"
                    : "bg-white text-slate-800 rounded-bl-none border border-slate-200"
                }`}
              >
                <p className="break-words">{msg.message}</p>
              </div>
              <div className="flex items-center gap-1.5 mt-1 px-1">
                <span className="text-[10px] font-medium text-slate-500">
                  {msg.author}
                </span>
                <span className="text-[10px] text-slate-400">• {msg.time}</span>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Footer */}
      <div className="p-3 bg-white border-t border-slate-100 flex items-center gap-2">
        <input
          type="text"
          value={currentMessage}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2.5 text-sm bg-slate-100 rounded-full focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:bg-white border border-transparent focus:border-emerald-500 transition-all"
          onChange={(e) => setCurrentMessage(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          onClick={sendMessage}
          className="p-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full transition-colors focus:ring-2 focus:ring-emerald-500/40"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}

export default Chat;
