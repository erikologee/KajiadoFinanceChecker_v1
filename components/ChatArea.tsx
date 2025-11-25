import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { PaperAirplaneIcon, SparklesIcon, UserCircleIcon, ScaleIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/solid';
import { ChatMessage } from '../types';

interface ChatAreaProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  onViewFees?: () => void;
}

const ChatArea: React.FC<ChatAreaProps> = ({ messages, onSendMessage, isLoading, onViewFees }) => {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input);
    setInput('');
  };

  const suggestions = [
    "I want to open a Butchery in Kitengela",
    "Fees for a Hardware store in Ongata Rongai",
    "Starting a Private School (Zone B)",
    "Cost for a Mobile Money Shop in Kajiado",
  ];

  return (
    <div className="flex flex-col h-full bg-white md:rounded-xl md:shadow-sm md:border md:border-slate-200 overflow-hidden relative">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50/50">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-70">
            <div className="bg-red-50 p-4 rounded-full mb-4 ring-1 ring-red-100">
              <ScaleIcon className="w-8 h-8 text-red-700" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">Business Fee Calculator</h3>
            <p className="text-sm text-slate-600 max-w-sm mb-8">
              The <strong>Kajiado County Finance Bill 2025</strong> is loaded. Describe your business to identify all necessary licenses and permits.
            </p>
            
            <div className="w-full max-w-md">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Try asking:</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {suggestions.map((text, idx) => (
                  <button 
                    key={idx}
                    onClick={() => onSendMessage(text)}
                    disabled={isLoading}
                    className="px-3 py-2 bg-white border border-slate-200 hover:border-red-300 hover:shadow-md hover:text-red-700 rounded-lg text-xs font-medium text-slate-600 text-left transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    "{text}"
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex gap-3 max-w-[95%] md:max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm ${msg.role === 'user' ? 'bg-slate-800' : 'bg-red-700'}`}>
                {msg.role === 'user' ? (
                   <UserCircleIcon className="w-5 h-5 text-white" />
                ) : (
                   <SparklesIcon className="w-4 h-4 text-white" />
                )}
              </div>
              
              <div className={`rounded-2xl p-4 text-sm leading-relaxed shadow-sm overflow-hidden ${
                msg.role === 'user' 
                  ? 'bg-slate-800 text-slate-50 rounded-tr-none' 
                  : 'bg-white text-slate-800 border border-slate-100 rounded-tl-none'
              }`}>
                {msg.role === 'user' ? (
                  <p>{msg.content}</p>
                ) : (
                  <div className="prose prose-sm max-w-none prose-slate prose-p:my-2 prose-headings:text-slate-900 prose-strong:text-slate-900 prose-ul:list-disc prose-ul:pl-4">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                    {msg.followUpQuestion && (
                      <p className="font-semibold text-red-800 mt-2 italic border-l-4 border-red-300 pl-3">
                        {msg.followUpQuestion}
                      </p>
                    )}
                  </div>
                )}
                
                {/* Options / Buttons for Interaction */}
                {msg.options && msg.options.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {msg.options.map((option, idx) => (
                      <button
                        key={idx}
                        onClick={() => onSendMessage(option.value)}
                        disabled={isLoading}
                        className="text-left px-3 py-2 bg-red-50 hover:bg-red-100 text-red-900 text-xs font-medium rounded-lg border border-red-100 transition-colors disabled:opacity-50"
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Extracted Fees Section - Only shown if fees exist and NO follow-up is active */}
                {msg.extractedFees && msg.extractedFees.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <div className="flex justify-between items-baseline mb-3">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total estimated cost</span>
                        <span className="text-lg font-bold text-red-700">
                            KSh {msg.extractedFees.reduce((sum, f) => sum + f.amount, 0).toLocaleString()}
                        </span>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                      {msg.extractedFees.map((fee, i) => (
                        <span key={i} className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium bg-red-50 text-red-800 border border-red-100 ring-1 ring-red-500/10">
                          {fee.code && <span className="mr-1 opacity-75">#{fee.code}</span>}
                          {fee.name}
                        </span>
                      ))}
                    </div>

                    {/* Mobile Only: View Full Schedule Button */}
                    <button 
                        onClick={onViewFees}
                        className="mt-4 w-full md:hidden flex items-center justify-center gap-2 py-2.5 bg-red-50 text-red-800 rounded-lg text-sm font-semibold border border-red-100 shadow-sm active:bg-red-100 transition-all"
                    >
                        <ClipboardDocumentListIcon className="w-4 h-4" />
                        View Full Levy Schedule & Download
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
             <div className="flex gap-3 max-w-[80%]">
                <div className="w-8 h-8 rounded-full bg-red-700 flex items-center justify-center flex-shrink-0 shadow-sm">
                   <div className="w-2 h-2 bg-white rounded-full animate-ping" />
                </div>
                <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm text-slate-500 text-sm flex items-center gap-2">
                   <span className="w-2 h-2 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></span>
                   <span className="w-2 h-2 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                   <span className="w-2 h-2 bg-red-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-100">
        <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Describe your business (e.g. 'Opening a barber shop in Kitengela')"
            disabled={isLoading}
            className="w-full pl-5 pr-14 py-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 text-sm disabled:opacity-60 disabled:cursor-not-allowed transition-all shadow-sm appearance-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-red-700 text-white rounded-lg hover:bg-red-800 disabled:opacity-50 disabled:hover:bg-red-700 transition-colors shadow-sm"
          >
            <PaperAirplaneIcon className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatArea;