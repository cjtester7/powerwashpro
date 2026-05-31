/**
 * @file App.tsx
 * @version 4.0
 * @description Added conversational export trigger, tabbed navigation bindings, mobile slideout integration, and integrated the active reservation CRM summaries with Maps, custom Sharing, and ICS triggers.
 */

import React, { useRef, useEffect, useState } from 'react';
import Header from './components/Header';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import { useChat } from './hooks/useChat';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, AlertCircle, Calendar, Sparkles, X, ChevronRight, CheckCircle } from 'lucide-react';
import { BookingDesk } from './components/BookingDesk';
import { SuccessToast } from './components/SuccessToast';

const TypingIndicator: React.FC = () => (
    <motion.div 
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-start gap-4 my-6"
    >
        <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-cyan-400 border-2 border-cyan-400 shadow-lg shadow-cyan-900/20">
          <Bot className="w-6 h-6" />
        </div>
        <div className="px-5 py-4 rounded-2xl bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700 flex items-center space-x-2">
            <motion.span 
              animate={{ opacity: [0.4, 1, 0.4] }} 
              transition={{ repeat: Infinity, duration: 1, delay: 0 }}
              className="w-2 h-2 bg-cyan-400 rounded-full"
            ></motion.span>
            <motion.span 
              animate={{ opacity: [0.4, 1, 0.4] }} 
              transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
              className="w-2 h-2 bg-cyan-400 rounded-full"
            ></motion.span>
            <motion.span 
              animate={{ opacity: [0.4, 1, 0.4] }} 
              transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
              className="w-2 h-2 bg-cyan-400 rounded-full"
            ></motion.span>
        </div>
    </motion.div>
);

const App: React.FC = () => {
    const { 
      messages, 
      isLoading, 
      error, 
      sendMessage, 
      lastBooking, 
      clearLastBooking, 
      resetChat 
    } = useChat();

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const [showMobileDesk, setShowMobileDesk] = useState(false);

    // Formats and triggers the browser download for the chat conversation
    const handleExportChat = () => {
        if (messages.length === 0) return;
        
        const timestamp = new Date().toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });

        let markdown = `# PowerWash Pro AI - Chat Transcript\n`;
        markdown += `*System Handoff Transcript Export*\n`;
        markdown += `**Export Timestamp**: ${timestamp}\n\n`;
        markdown += `---\n\n`;

        messages.forEach((msg) => {
            const roleLabel = msg.role === 'model' ? '🤖 AI Receptionist' : '👤 Client User';
            markdown += `### ${roleLabel}\n`;
            markdown += `${msg.text}\n\n`;
            if (msg.toolResult) {
                markdown += `> **🔧 Dynamic Booking Attachment:**\n`;
                markdown += `> ${JSON.stringify(msg.toolResult.details || msg.toolResult, null, 2).replace(/\n/g, '\n> ')}\n\n`;
            }
            markdown += `---\n\n`;
        });

        const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `powerwash-pro-transcript-${new Date().toISOString().split('T')[0]}.md`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTo({
              top: chatContainerRef.current.scrollHeight,
              behavior: 'smooth'
            });
        }
    }, [messages, isLoading]);

    return (
        <div className="flex flex-col h-screen bg-slate-950 text-slate-50 font-sans chat-gradient overflow-hidden">
            <Header onReset={resetChat} onExport={handleExportChat} />

            {/* Main Application Split Panel Layout */}
            <div className="flex-grow flex flex-row overflow-hidden max-w-7xl w-full mx-auto">
              
              {/* Left Column: Chat Area */}
              <div className="flex-grow flex flex-col h-full overflow-hidden border-r border-slate-900/50 relative">
                
                {/* Floating banner on mobile to quickly expand Direct Booking Desk */}
                <div className="lg:hidden bg-indigo-950/40 border-b border-indigo-500/20 px-4 py-2 flex items-center justify-between text-xs backdrop-blur-sm z-10">
                  <span className="flex items-center gap-1.5 text-indigo-300 font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Prefer direct form booking?</span>
                  </span>
                  <button
                    onClick={() => setShowMobileDesk(true)}
                    className="flex items-center gap-1 font-bold text-cyan-400 hover:text-cyan-300 bg-cyan-950/60 border border-cyan-500/30 px-2 py-1 rounded-md transition-all select-none cursor-pointer"
                  >
                    <span>Open Desk</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Scroller Message Arena */}
                <main ref={chatContainerRef} className="flex-grow overflow-y-auto px-6 py-6 scrollbar-thin">
                    <div className="max-w-3xl mx-auto pb-10 space-y-4">
                        {messages.map((msg) => (
                            <ChatMessage key={msg.id} message={msg} />
                        ))}
                        {isLoading && <TypingIndicator />}
                        {error && (
                          <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="flex items-center gap-3 text-red-300 text-center p-4 bg-red-950/40 border border-red-900/50 rounded-xl max-w-md mx-auto my-8"
                          >
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <p className="text-sm font-medium">{error}</p>
                          </motion.div>
                        )}
                    </div>
                </main>

                {/* Footer Input Area */}
                <ChatInput onSendMessage={sendMessage} isLoading={isLoading} messages={messages} />
              </div>

              {/* Right Column: Direct Booking Desk (Hidden on mobile/tablet, sticky side-by-side on desktop) */}
              <div className="hidden lg:block w-[400px] xl:w-[440px] flex-shrink-0 h-full p-4 bg-slate-950/30 overflow-hidden">
                <BookingDesk 
                  onSendMessage={sendMessage} 
                  isLoading={isLoading} 
                  messages={messages} 
                  lastBooking={lastBooking}
                  clearLastBooking={clearLastBooking}
                />
              </div>

            </div>

            {/* Mobile Drawer/Overlay for Direct Booking Desk */}
            <AnimatePresence>
              {showMobileDesk && (
                <div className="fixed inset-0 z-40 lg:hidden bg-slate-950/80 backdrop-blur-sm flex justify-end">
                  {/* Backdrop Closer */}
                  <div 
                    className="absolute inset-0 cursor-pointer" 
                    onClick={() => setShowMobileDesk(false)} 
                  />
                  
                  {/* Sliding Drawer Container */}
                  <motion.div
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    transition={{ type: 'tween', duration: 0.3 }}
                    className="w-full max-w-md bg-slate-900 h-full shadow-2xl relative flex flex-col z-10 border-l border-slate-800"
                  >
                    {/* Drawer Closer Button Header */}
                    <div className="absolute top-3.5 right-4 z-20">
                      <button
                        onClick={() => setShowMobileDesk(false)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer select-none"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="h-full pt-10">
                      <BookingDesk 
                        onSendMessage={(msg) => {
                          sendMessage(msg);
                          setShowMobileDesk(false); // Close mobile drawer on sending
                        }} 
                        isLoading={isLoading} 
                        messages={messages} 
                        lastBooking={lastBooking}
                        clearLastBooking={clearLastBooking}
                      />
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

            {/* Floating Visual Success Toast Trigger */}
            <SuccessToast bookingDetails={lastBooking} onClose={clearLastBooking} />
        </div>
    );
};

export default App;
