
import React from 'react';
import type { Message } from '../types';
import { User, Bot } from 'lucide-react';
import { motion } from 'motion/react';

interface ChatMessageProps {
  message: Message;
}

const UserIcon: React.FC = () => (
    <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white border-2 border-blue-400 shadow-lg shadow-blue-900/20">
      <User className="w-6 h-6" />
    </div>
);

const ModelIcon: React.FC = () => (
    <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-cyan-400 border-2 border-cyan-400 shadow-lg shadow-cyan-900/20">
      <Bot className="w-6 h-6" />
    </div>
);

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className={`flex items-start gap-4 my-6 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {isUser ? <UserIcon /> : <ModelIcon />}
      <div
        className={`max-w-[85%] md:max-w-md lg:max-w-2xl px-5 py-3 rounded-2xl shadow-xl transition-all duration-300 ${
          isUser 
            ? 'bg-blue-600 text-white rounded-tr-none border border-blue-500' 
            : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700'
        }`}
      >
        <p className="whitespace-pre-wrap text-[15px] leading-relaxed">{message.text}</p>
      </div>
    </motion.div>
  );
};

export default ChatMessage;
