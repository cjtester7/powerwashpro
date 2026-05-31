
import React, { useState, useEffect } from 'react';
import { Send, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { ServiceSelector } from './ServiceSelector';
import type { Message } from '../types';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  messages: Message[];
}

const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading, messages }) => {
  const [input, setInput] = useState('');
  const [showSelector, setShowSelector] = useState(false);

  // Analyze the last receptionist message to auto-expand and highlight services
  const lastMsg = messages && messages.length > 0 ? messages[messages.length - 1] : null;
  const isBotAskingForService = 
    lastMsg && 
    lastMsg.role === 'model' && 
    (
      lastMsg.text.toLowerCase().includes('service') || 
      lastMsg.text.toLowerCase().includes('wash') || 
      lastMsg.text.toLowerCase().includes('cleaning') || 
      lastMsg.text.toLowerCase().includes('cleaned') || 
      lastMsg.text.toLowerCase().includes('choose') ||
      lastMsg.text.toLowerCase().includes('pick') ||
      lastMsg.text.toLowerCase().includes('house') ||
      lastMsg.text.toLowerCase().includes('driveway') ||
      lastMsg.text.toLowerCase().includes('roof')
    );

  // Auto-expand selector when the AI asks for the service type
  useEffect(() => {
    if (isBotAskingForService) {
      setShowSelector(true);
    }
  }, [isBotAskingForService]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleSelectService = (serviceName: string) => {
    onSendMessage(serviceName);
  };

  return (
    <div className="bg-slate-900 border-t border-slate-800 sticky bottom-0 z-20 pb-safe shadow-2xl">
      <div className="max-w-4xl mx-auto px-6 pt-4">
        {/* Toggleable Action Bar */}
        <div className="flex justify-between items-center mb-2">
          <button
            type="button"
            onClick={() => setShowSelector(!showSelector)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold select-none cursor-pointer transition-all ${
              showSelector 
                ? 'bg-slate-800 text-cyan-400 border border-cyan-500/30' 
                : 'bg-slate-800/40 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 ${isBotAskingForService ? 'text-cyan-400 animate-pulse' : 'text-slate-400'}`} />
            <span>Core Services Tool</span>
            {showSelector ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
          
          {isBotAskingForService && !showSelector && (
            <span className="text-[10px] text-cyan-400 font-mono animate-pulse bg-cyan-950/40 px-2 py-1 rounded border border-cyan-900/30">
              💡 Receptionist is asking for service type! Expand services tool.
            </span>
          )}
        </div>

        {/* Floating/Collapsible Service Selector Grid */}
        {showSelector && (
          <div className="mt-2 py-2 border-b border-slate-800 mb-4 animate-[fadeIn_0.3s_ease-out]">
            <ServiceSelector 
              onSelect={handleSelectService} 
              disabled={isLoading} 
              highlighted={isBotAskingForService || false} 
            />
          </div>
        )}
      </div>

      {/* Main input form */}
      <div className="p-6 pt-2">
        <form onSubmit={handleSubmit} className="flex items-center space-x-3 max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isLoading ? "Receptionist is typing..." : "Explain what you need cleaned or type here..."}
            className="flex-grow bg-slate-800 text-slate-100 rounded-xl py-4 px-6 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 border border-slate-700 placeholder:text-slate-500 transition-all disabled:opacity-50 shadow-inner"
            disabled={isLoading}
          />
          <button
            type="submit"
            className="bg-cyan-500 text-white rounded-xl px-6 py-4 hover:bg-cyan-600 focus:outline-none focus:ring-2 focus:ring-cyan-400 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed transition-all shadow-lg active:scale-95 flex items-center gap-2 font-semibold select-none"
            disabled={isLoading || !input.trim()}
          >
            <span>Send</span>
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInput;

