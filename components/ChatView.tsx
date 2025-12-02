
import React, { useState, useRef, useEffect } from 'react';
import { Send, ChevronLeft, Bot } from 'lucide-react';
import { ChatMessage } from '../types';
import { sendMessageToGemini } from '../services/geminiService';

interface ChatViewProps {
  onBack: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({ onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: 'Chào Anh/Chị! Em là Giang Văn Chuyên - Chuyên gia kỹ thuật tại Chuyên Giang Premium. Em có thể tư vấn giải pháp làm sạch nào cho gia đình mình hôm nay ạ? (Sofa, Đệm, Rèm hay Nội thất xe?) 💎',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    // Prepare history for API
    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    const responseText = await sendMessageToGemini(userMsg.text, history);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: responseText || "Xin lỗi, tôi không thể trả lời ngay lúc này.",
      timestamp: new Date()
    };

    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
  };

  const suggestions = [
    "Báo giá giặt sofa da thật?",
    "Vết mực trên ghế nỉ có sạch không?",
    "Công nghệ Nano Bạc là gì?",
    "Nhà có trẻ sơ sinh dùng hóa chất nào?"
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-50 pb-20 animate-fade-in">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 pt-12 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 active:scale-95 transition-transform">
           <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center shadow-md border-2 border-white">
           <Bot className="w-6 h-6 text-white" />
        </div>
        <div>
           <h1 className="font-bold text-gray-800 text-sm">Chuyên Gia Kỹ Thuật</h1>
           <p className="text-xs text-blue-600 flex items-center gap-1 font-medium bg-blue-50 px-2 py-0.5 rounded-full w-fit mt-0.5 border border-blue-100">
             <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></span>
             Trực tuyến 24/7
           </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 bg-slate-50">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'model' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shrink-0 shadow-sm mt-1 border border-white">
                    <Bot className="w-4 h-4 text-white" />
                </div>
            )}
            <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start gap-3 animate-fade-in">
             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shrink-0 shadow-sm mt-1 border border-white">
                <Bot className="w-4 h-4 text-white" />
             </div>
             <div className="bg-white p-4 rounded-2xl rounded-bl-none shadow-sm border border-gray-200 flex items-center gap-3">
                <span className="text-xs text-gray-500 font-medium italic">Đang tham vấn kỹ thuật...</span>
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-[bounce_1s_infinite]"></div>
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-[bounce_1s_infinite_200ms]"></div>
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-[bounce_1s_infinite_400ms]"></div>
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions & Input */}
      <div className="bg-white border-t border-gray-100 p-4 pb-6 shadow-[0_-10px_30px_rgba(0,0,0,0.03)] z-20">
         {/* Smart Suggestions */}
         {messages.length < 4 && !isLoading && (
             <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4 pb-1">
                {suggestions.map((sugg, idx) => (
                   <button 
                      key={idx} 
                      onClick={() => setInputText(sugg)}
                      className="whitespace-nowrap px-4 py-2 bg-gray-50 text-gray-700 text-xs font-bold rounded-full border border-gray-200 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-all active:scale-95"
                   >
                      {sugg}
                   </button>
                ))}
             </div>
         )}

         <div className="flex items-center gap-2">
            <input
               type="text"
               value={inputText}
               onChange={(e) => setInputText(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleSend()}
               placeholder="Nhập câu hỏi..."
               className="flex-1 bg-gray-100 border-0 rounded-full px-5 py-3.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none focus:bg-white transition-all shadow-inner"
            />
            <button 
               onClick={handleSend}
               disabled={isLoading || !inputText.trim()}
               className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3.5 rounded-full transition-all active:scale-90 shadow-lg shadow-blue-200"
            >
               <Send className="w-5 h-5" />
            </button>
         </div>
      </div>
    </div>
  );
};
