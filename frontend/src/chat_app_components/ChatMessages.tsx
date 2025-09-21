import React from 'react';
import type { ServerChatEvent } from '../types/events';

interface ChatMessageProps {
  message: ServerChatEvent;
  isOwnMessage?: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isOwnMessage = false }) => {
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-3`}>
      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
        isOwnMessage 
          ? 'bg-blue-500 text-white' 
          : 'bg-gray-200 text-gray-800'
      }`}>
        {!isOwnMessage && (
          <p className="text-xs font-semibold mb-1 opacity-75">{message.from}</p>
        )}
        <p className="text-sm break-words">{message.text}</p>
        <p className={`text-xs mt-1 ${isOwnMessage ? 'text-blue-100' : 'text-gray-500'}`}>
          {formatTime(message.timestamp)}
        </p>
      </div>
    </div>
  );
};

interface ChatMessagesProps {
  messages: ServerChatEvent[];
  currentUser?: string;
}

export const ChatMessages: React.FC<ChatMessagesProps> = ({ messages, currentUser }) => {
  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-2">
      {messages.length === 0 ? (
        <div className="flex items-center justify-center h-full text-gray-500">
          <p>No messages yet. Start the conversation!</p>
        </div>
      ) : (
        messages.map((message, index) => (
          <ChatMessage
            key={`${message.timestamp}-${index}`}
            message={message}
            isOwnMessage={message.from === currentUser}
          />
        ))
      )}
    </div>
  );
};