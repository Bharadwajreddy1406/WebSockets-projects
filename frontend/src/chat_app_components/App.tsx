import { useState, useEffect, useRef } from "react";
import { useWebSocket } from "../hooks/useWebSocket";
import { ChatMessages } from "./ChatMessages";
import { ChatInput } from "./ChatInput";
import type { ServerChatEvent, RoomStateEvent } from "../types/events";

function Chat_App() {
  const [joined, setJoined] = useState(false);
  const [userName, setUserName] = useState("");
  const [roomId, setRoomId] = useState("");
  const [joinForm, setJoinForm] = useState({ name: "", room: "" });
  const [chatMessages, setChatMessages] = useState<ServerChatEvent[]>([]);
  const [users, setUsers] = useState<{ id: string; name: string }[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { send, messages, isConnected } = useWebSocket("ws://localhost:3000");

  // Process messages from server
  useEffect(() => {
    messages.forEach((message) => {
      switch (message.type) {
        case "room-state":
          const roomState = message as RoomStateEvent;
          setChatMessages(roomState.chat.map(msg => ({
            ...msg,
            type: "chat" as const
          })));
          setUsers(roomState.users);
          break;
        
        case "chat":
          const chatMessage = message as ServerChatEvent;
          setChatMessages(prev => [...prev, chatMessage]);
          break;
        
        case "user-joined":
          setUsers(prev => [...prev, message.user]);
          break;
        
        case "user-left":
          setUsers(prev => prev.filter(user => user.id !== message.userId));
          break;
        
        case "user-renamed":
          setUsers(prev => prev.map(user => 
            user.id === message.userId 
              ? { ...user, name: message.newName }
              : user
          ));
          break;
      }
    });
  }, [messages]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinForm.name.trim() || !joinForm.room.trim()) return;
    
    setUserName(joinForm.name.trim());
    setRoomId(joinForm.room.trim());
    setJoined(true);

    send({
      type: "join-room",
      roomId: joinForm.room.trim(),
      name: joinForm.name.trim()
    });
  };

  const handleSendMessage = (text: string) => {
    if (!text.trim() || !roomId) return;
    
    send({
      type: "chat",
      roomId,
      text: text.trim()
    });
  };

  const handleLeaveRoom = () => {
    setJoined(false);
    setUserName("");
    setRoomId("");
    setChatMessages([]);
    setUsers([]);
    setJoinForm({ name: "", room: "" });
  };

  if (!joined) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Join Chat Room</h1>
            <p className="text-gray-600">Enter your name and room ID to start chatting</p>
          </div>
          
          <form onSubmit={handleJoin} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Your Name
              </label>
              <input
                id="name"
                type="text"
                value={joinForm.name}
                onChange={(e) => setJoinForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter your name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <div>
              <label htmlFor="room" className="block text-sm font-medium text-gray-700 mb-2">
                Room ID
              </label>
              <input
                id="room"
                type="text"
                value={joinForm.room}
                onChange={(e) => setJoinForm(prev => ({ ...prev, room: e.target.value }))}
                placeholder="Enter room ID"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            
            <button
              type="submit"
              disabled={!isConnected}
              className="w-full py-3 px-4 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {isConnected ? "Join Room" : "Connecting..."}
            </button>
          </form>
          
          <div className="mt-6 text-center">
            <div className={`inline-flex items-center text-sm ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
              <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              {isConnected ? "Connected to server" : "Disconnected from server"}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-gray-100 flex">
      {/* Sidebar with users */}
      <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Room: {roomId}</h2>
          <p className="text-sm text-gray-600">Logged in as: {userName}</p>
          <button
            onClick={handleLeaveRoom}
            className="mt-2 text-sm text-red-600 hover:text-red-800 transition-colors"
          >
            Leave Room
          </button>
        </div>
        
        <div className="flex-1 p-4">
          <h3 className="text-sm font-medium text-gray-900 mb-3">
            Online Users ({users.length})
          </h3>
          <div className="space-y-2">
            {users.map((user) => (
              <div
                key={user.id}
                className={`flex items-center text-sm p-2 rounded-lg ${
                  user.name === userName ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                }`}
              >
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                {user.name}
                {user.name === userName && ' (You)'}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">Chat Room</h1>
            <div className={`flex items-center text-sm ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
              <div className={`w-2 h-2 rounded-full mr-2 ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              {isConnected ? "Connected" : "Disconnected"}
            </div>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-hidden bg-white">
          <ChatMessages messages={chatMessages} currentUser={userName} />
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <ChatInput onSendMessage={handleSendMessage} disabled={!isConnected} />
      </div>
    </div>
  );
}

export default Chat_App;
