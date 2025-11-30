
import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Sparkles, ChevronLeft } from 'lucide-react';
import { ChatMessage, ViewState } from '../types';
import { sendMessageToGemini } from '../services/geminiService';

interface ChatViewProps {
  onBack: () => void;
}

export const ChatView: React.FC<ChatViewProps> = ({ onBack }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: 'Xin chào! Em là Chuyên Giang AI 🐻. Anh/Chị đang cần tư vấn vệ sinh Sofa, Đệm hay Rèm cửa ạ?',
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
    "Giá giặt sofa nỉ?",
    "Giặt đệm mất bao lâu?",
    "Có an toàn cho bé không?",
    "Đặt lịch chủ nhật"
  ];

  return (
    <div className="flex flex-col h-screen bg-gray-50 pb-20 animate-fade-in">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 pt-12 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 active:scale-95 transition-transform">
           <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-md">
           <span className="text-xl">🐻</span>
        </div>
        <div>
           <h1 className="font-bold text-gray-800">Trợ lý Chuyên Giang</h1>
           <p className="text-xs text-green-500 flex items-center gap-1 font-medium">
             <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.6)]"></span>
             Đang hoạt động
           </p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'model' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-sm mt-1">
                    <span className="text-xs">🐻</span>
                </div>
            )}
            <div className={`max-w-[80%] p-3.5 rounded-2xl shadow-sm text-sm leading-relaxed ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-br-none' 
                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
            }`}>
              {msg.text}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start gap-3 animate-fade-in">
             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0 shadow-sm mt-1">
                <span className="text-xs">🐻</span>
             </div>
             <div className="bg-white p-4 rounded-2xl rounded-bl-none shadow-sm border border-gray-100 flex items-center gap-3">
                <span className="text-xs text-gray-500 font-medium italic">Đang trả lời...</span>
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
      <div className="bg-white border-t border-gray-100 p-4 pb-6">
         {/* Smart Suggestions */}
         {messages.length < 4 && !isLoading && (
             <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4 pb-1">
                {suggestions.map((sugg, idx) => (
                   <button 
                      key={idx} 
                      onClick={() => setInputText(sugg)}
                      className="whitespace-nowrap px-4 py-2 bg-blue-50 text-blue-700 text-xs font-bold rounded-full border border-blue-100 hover:bg-blue-100 transition-colors active:scale-95"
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
               className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3.5 rounded-full transition-all active:scale-90 shadow-md shadow-blue-200"
            >
               <Send className="w-5 h-5" />
            </button>
         </div>
      </div>
    </div>
  );
};
