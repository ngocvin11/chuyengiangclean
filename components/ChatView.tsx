
import React, { useState, useRef, useEffect } from 'react';
import { Send, ChevronLeft, Bot, Mic, MicOff, ArrowRight, CalendarCheck, Phone, MapPin } from 'lucide-react';
import { ChatMessage, ViewState, ServiceType, AIAction, ServiceItem } from '../types';
import { sendMessageToGemini } from '../services/geminiService';
import { playSound } from '../services/soundService';

interface ChatViewProps {
  onBack: () => void;
  onNavigate: (view: ViewState) => void;
  onBookService: (serviceId: string) => void;
  services: ServiceItem[];
  currentContext?: { currentView: string; selectedServiceName?: string };
}

export const ChatView: React.FC<ChatViewProps> = ({ onBack, onNavigate, onBookService, services, currentContext }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'model',
      text: 'Chào Anh A (Gold Member)! 💎\nEm là Chuyên. Em có thể giúp anh tra cứu giá chính xác, kiểm tra lịch trống hoặc đặt dịch vụ ngay lập tức ạ.',
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    return () => {
        if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const parseAIResponse = (text: string): { displayText: string, action: AIAction | null } => {
      const jsonMatch = text.match(/```json\n([\s\S]*?)\n```/);
      let action: AIAction | null = null;
      let displayText = text;

      if (jsonMatch && jsonMatch[1]) {
          try {
              const data = JSON.parse(jsonMatch[1]);
              displayText = text.replace(jsonMatch[0], '').trim();
              
              if (data.action === 'NAVIGATE') {
                  action = { type: 'NAVIGATE', payload: data.target };
              } else if (data.action === 'BOOK_SERVICE') {
                  action = { type: 'BOOK_SERVICE', payload: data.serviceId };
              } else if (data.action === 'CALL_HOTLINE') {
                  action = { type: 'CALL_HOTLINE', payload: null };
              }
          } catch (e) {
              console.error("Failed to parse AI action JSON", e);
          }
      }
      return { displayText, action };
  };

  const handleActionClick = (action: AIAction) => {
      playSound('click');
      if (action.type === 'NAVIGATE') {
          onNavigate(action.payload as ViewState);
      } else if (action.type === 'BOOK_SERVICE') {
          onBookService(action.payload);
      } else if (action.type === 'CALL_HOTLINE') {
          window.location.href = 'tel:0368405694';
      }
  };

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || inputText;
    if (!textToSend.trim()) return;

    playSound('pop');

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    const history = messages.map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));

    // PASSING REAL DATA TO AI
    const responseText = await sendMessageToGemini(
        userMsg.text, 
        history, 
        services, 
        currentContext || { currentView: 'CHAT' }
    );
    
    const { displayText, action } = parseAIResponse(responseText);

    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      role: 'model',
      text: displayText,
      timestamp: new Date(),
      action: action || undefined
    };
    
    setMessages(prev => [...prev, aiMsg]);
    setIsLoading(false);
    playSound('notification');
  };

  const startListening = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
        alert("Trình duyệt không hỗ trợ.");
        return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.lang = 'vi-VN';
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = true;

    recognitionRef.current.onstart = () => { setIsListening(true); playSound('pop'); };
    recognitionRef.current.onresult = (event: any) => { setInputText(event.results[0][0].transcript); };
    recognitionRef.current.onerror = (event: any) => { setIsListening(false); playSound('error'); };
    recognitionRef.current.onend = () => { setIsListening(false); };
    recognitionRef.current.start();
  };

  const toggleListening = () => {
      if (isListening) recognitionRef.current?.stop();
      else startListening();
  };

  const suggestions = ["Đặt lịch giặt sofa", "Giá giặt đệm?", "Kiểm tra đơn hàng", "Ưu đãi Gold Member"];

  return (
    <div className="flex flex-col h-screen bg-gray-50 pb-20 animate-fade-in font-sans relative">
      {/* Header */}
      <div className="bg-white/90 backdrop-blur-md shadow-sm p-4 pt-12 flex items-center gap-3 sticky top-0 z-10 border-b border-gray-100">
        <button onClick={() => { playSound('click'); onBack(); }} className="p-2 hover:bg-gray-100 rounded-full text-gray-600 active:scale-95 transition-transform">
           <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-full flex items-center justify-center shadow-lg shadow-blue-200 border-2 border-white">
           <Bot className="w-6 h-6 text-white" />
        </div>
        <div className="flex-1">
           <h1 className="font-bold text-gray-800 text-sm">Trợ lý Chuyên Giang</h1>
           <p className="text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded-full w-fit mt-0.5 border border-blue-100 flex items-center gap-1">
             <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
             AI Online
           </p>
        </div>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-slate-50 scroll-smooth">
        {messages.map((msg) => {
          const actionData = msg.action;

          return (
          <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'model' && (
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shrink-0 shadow-md mt-1 border border-white">
                    <Bot className="w-4 h-4 text-white" />
                </div>
            )}
            <div className={`max-w-[85%] flex flex-col gap-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                <div className={`p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-blue-600 text-white rounded-br-none shadow-blue-200' 
                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                }`}>
                  <div className="whitespace-pre-line">{msg.text}</div>
                </div>

                {/* AI Action Card */}
                {actionData && (
                    <div className="animate-pop-in mt-1">
                        {actionData.type === 'NAVIGATE' && (
                            <button 
                                onClick={() => handleActionClick(actionData)}
                                className="bg-indigo-600 text-white px-4 py-2.5 rounded-xl shadow-lg shadow-indigo-200 flex items-center gap-2 text-xs font-bold active:scale-95 transition-transform hover:bg-indigo-700"
                            >
                                <ArrowRight className="w-4 h-4" /> Đi đến {actionData.payload}
                            </button>
                        )}
                        {actionData.type === 'BOOK_SERVICE' && (
                            <button 
                                onClick={() => handleActionClick(actionData)}
                                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-3 rounded-xl shadow-lg shadow-blue-200 flex items-center gap-3 text-xs font-bold active:scale-95 transition-transform w-full sm:w-auto"
                            >
                                <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                                    <CalendarCheck className="w-4 h-4 text-white" />
                                </div>
                                <div className="flex flex-col items-start">
                                    <span>Đặt lịch ngay</span>
                                    <span className="opacity-80 font-normal">Đã áp dụng giảm 10%</span>
                                </div>
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </button>
                        )}
                        {actionData.type === 'CALL_HOTLINE' && (
                            <button 
                                onClick={() => handleActionClick(actionData)}
                                className="bg-green-500 text-white px-4 py-2.5 rounded-xl shadow-lg shadow-green-200 flex items-center gap-2 text-xs font-bold active:scale-95 transition-transform hover:bg-green-600"
                            >
                                <Phone className="w-4 h-4" /> Gọi 0368.405.694
                            </button>
                        )}
                    </div>
                )}
            </div>
          </div>
          );
        })}
        
        {isLoading && (
          <div className="flex justify-start gap-3 animate-fade-in">
             <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shrink-0 shadow-md mt-1 border border-white">
                <Bot className="w-4 h-4 text-white" />
             </div>
             <div className="bg-white p-4 rounded-2xl rounded-bl-none shadow-sm border border-gray-100 flex items-center gap-3">
                <span className="text-xs text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-md">Đang tra cứu...</span>
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-[bounce_1s_infinite]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_200ms]"></div>
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_400ms]"></div>
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-gray-100 p-4 pb-6 shadow-[0_-10px_30px_rgba(0,0,0,0.03)] z-20">
         {messages.length < 4 && !isLoading && (
             <div className="flex gap-2 overflow-x-auto no-scrollbar mb-4 pb-1">
                {suggestions.map((sugg, idx) => (
                   <button 
                      key={idx} 
                      onClick={() => handleSend(sugg)}
                      className="whitespace-nowrap px-4 py-2 bg-gray-50 text-gray-600 text-[10px] font-bold rounded-full border border-gray-200 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-all active:scale-95"
                   >
                      {sugg}
                   </button>
                ))}
             </div>
         )}

         <div className="flex items-center gap-2 relative">
            <input
               type="text"
               value={inputText}
               onChange={(e) => setInputText(e.target.value)}
               onKeyDown={(e) => e.key === 'Enter' && handleSend()}
               placeholder={isListening ? "Đang nghe..." : "Nhập yêu cầu..."}
               className={`flex-1 bg-gray-100 border-0 rounded-full pl-5 pr-12 py-3.5 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none focus:bg-white transition-all shadow-inner ${isListening ? 'ring-2 ring-red-400 bg-red-50 placeholder-red-400' : ''}`}
            />
            
            <button 
                onClick={toggleListening}
                className={`absolute right-[72px] p-2 rounded-full transition-all ${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-blue-600'}`}
            >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            <button 
               onClick={() => handleSend()}
               disabled={isLoading || (!inputText.trim())}
               className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-3.5 rounded-full transition-all active:scale-90 shadow-lg shadow-blue-200 disabled:opacity-50"
            >
               <Send className="w-5 h-5" />
            </button>
         </div>
      </div>
    </div>
  );
};
