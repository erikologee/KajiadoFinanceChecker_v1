import React, { useState } from 'react';
import Header from './components/Header';
import DocumentStatus from './components/DocumentStatus';
import ChatArea from './components/ChatArea';
import FeeList from './components/FeeList';
import { ChatMessage, Fee } from './types';
import { sendMessageToGemini } from './services/geminiService';
import { XMarkIcon } from '@heroicons/react/24/outline';

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [fees, setFees] = useState<Fee[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showMobileFees, setShowMobileFees] = useState(false);

  const handleSendMessage = async (text: string) => {
    // Optimistic UI update
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date()
    };
    
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setIsLoading(true);

    try {
      // Call Gemini Service (uses hardcoded context)
      const response = await sendMessageToGemini(text, messages);
      
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response.answer,
        timestamp: new Date(),
        extractedFees: response.fees,
        followUpQuestion: response.followUpQuestion,
        options: response.options
      };

      setMessages([...newHistory, aiMsg]);
      
      // Merge new fees with existing fees
      // Only add fees if they exist and we aren't asking a follow-up question that might invalidate them
      if (response.fees && response.fees.length > 0) {
        setFees(prevFees => {
            // Optional: Filter out previous fees if we are doing a recalculation?
            // For now, let's append, assuming the user might be asking about multiple things.
            // If the user is refining a specific request, the prompt is instructed to clear duplicate categories.
            // A simple approach for this version is to replace if the new list is comprehensive, or append.
            // Given the logic "Estimate total cost", appending might double count if the user refines.
            // Let's Replace fees if the AI returns a comprehensive list, otherwise Append?
            // Better strategy for this specific "Calculator" use case: 
            // If the AI returns fees, it implies a calculation was made. 
            // If the user was answering a follow-up, the new fees likely replace the old estimate context.
            // However, simply appending is safer for "add this item too" queries.
            // Let's keep append for now, but user can clear via refresh if needed.
            return [...prevFees, ...response.fees];
        });
      }

    } catch (error) {
      console.error("Error sending message:", error);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "I'm sorry, I encountered an error analyzing the document. Please try again.",
        timestamp: new Date()
      };
      setMessages([...newHistory, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 font-sans overflow-hidden">
      <Header />
      
      <div className="flex-1 flex overflow-hidden relative container mx-auto max-w-7xl md:p-6">
        
        {/* Desktop Sidebar (Document Status & Fees) - Hidden on Mobile */}
        <aside className="hidden md:flex w-80 lg:w-96 flex-col gap-4 mr-6 h-full shrink-0">
            <DocumentStatus />
            <FeeList fees={fees} />
        </aside>

        {/* Main Content Area (Mobile: Full Screen, Desktop: Main Column) */}
        <section className="flex-1 flex flex-col min-w-0 bg-white md:rounded-2xl md:shadow-sm md:border md:border-slate-200 overflow-hidden">
            {/* Mobile Header Bar */}
            <div className="md:hidden p-3 bg-slate-50 border-b border-slate-100">
                <DocumentStatus isCompact />
            </div>
            
            <ChatArea 
                messages={messages} 
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                onViewFees={() => setShowMobileFees(true)}
            />
        </section>
      </div>

      {/* Footer Disclaimer (Fixed at bottom) */}
      <footer className="p-2 text-[10px] text-slate-400 text-center bg-gray-50 md:bg-transparent border-t md:border-none border-slate-200 z-10 shrink-0">
        <p>
          This tool is not owned or operated by the Kajiado county government and is only used to extract the information from the Kajiado Finance bill 2025/2026 to help businesses assess the fees they should pay.
        </p>
      </footer>

      {/* Mobile Fees Modal / Overlay */}
      {showMobileFees && (
        <div className="fixed inset-0 z-[60] bg-white flex flex-col animate-in slide-in-from-bottom-5 duration-200 md:hidden">
            <div className="p-4 bg-red-900 text-white flex justify-between items-center shadow-md shrink-0">
                <h2 className="font-bold flex items-center gap-2">
                    Levy Schedule Summary
                </h2>
                <button onClick={() => setShowMobileFees(false)} className="p-1.5 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                    <XMarkIcon className="w-6 h-6" />
                </button>
            </div>
            <div className="flex-1 overflow-hidden p-4 bg-gray-50">
                <FeeList fees={fees} />
            </div>
        </div>
      )}
    </div>
  );
}

export default App;