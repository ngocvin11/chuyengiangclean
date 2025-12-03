
import React, { useState, useEffect, useRef } from 'react';
import { ServiceItem, PricingPackage, ChatMessage } from '../types';
import { ChevronLeft, Star, Phone, ArrowRight, ScanEye, Camera, CheckCircle, ClipboardList, Wind, Droplets, Waves, Sun, Bot, Sparkles, List, X, Info, FileText, ShoppingBag, MessageSquareText, Send, WifiOff } from 'lucide-react';
import { analyzeImageWithGemini, sendMessageToGemini } from '../services/geminiService';
import { playSound } from '../services/soundService';

interface ServiceDetailViewProps {
  service: ServiceItem | null;
  allServices: ServiceItem[];
  onSelectService: (service: ServiceItem) => void;
  onBack: () => void;
  onBook: (pkg?: PricingPackage) => void;
  onChat: () => void;
}

// Utility to merge refs safely
function mergeRefs<T = any>(...refs: Array<React.MutableRefObject<T> | React.LegacyRef<T> | undefined | null>): React.RefCallback<T> {
  return (value) => {
    refs.forEach((ref) => {
      if (typeof ref === 'function') {
        ref(value);
      } else if (ref != null) {
        (ref as React.MutableRefObject<T | null>).current = value;
      }
    });
  };
}

export const ServiceDetailView: React.FC<ServiceDetailViewProps> = ({ service, allServices, onSelectService, onBack, onBook, onChat }) => {
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<'packages' | 'info' | 'consult'>('packages');
  const [scrollY, setScrollY] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showQuickNav, setShowQuickNav] = useState(false);
  const [showOfflineActionAlert, setShowOfflineActionAlert] = useState(false);
  
  const [diagnosisResult, setDiagnosisResult] = useState<string | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [recommendedPackageId, setRecommendedPackageId] = useState<string | null>(null);

  // Inline Chat State
  const [inlineMessages, setInlineMessages] = useState<ChatMessage[]>([]);
  const [inlineInput, setInlineInput] = useState('');
  const [isInlineChatLoading, setIsInlineChatLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Section Refs for Navigation
  const descriptionRef = useRef<HTMLDivElement>(null);
  const techRef = useRef<HTMLDivElement>(null);
  const processRef = useRef<HTMLDivElement>(null);
  const aiChatRef = useRef<HTMLDivElement>(null);
  const packagesRef = useRef<HTMLDivElement>(null);
  const reviewsRef = useRef<HTMLDivElement>(null);
  const priceDetailsRef = useRef<HTMLDivElement>(null);

  if (!service) return null;

  const selectedPackage = service.packages.find(p => p.id === selectedPackageId);
  const relatedServices = allServices.filter(s => s.id !== service.id).slice(0, 4);

  useEffect(() => {
    // Load cached state on mount
    const cachedPkg = localStorage.getItem(`selected_pkg_${service.id}`);
    const cachedDiagnosis = localStorage.getItem(`diagnosis_${service.id}`);
    const cachedRec = localStorage.getItem(`recommendation_${service.id}`);

    if (cachedPkg) setSelectedPackageId(cachedPkg);
    else if (service.packages && service.packages.length > 0) {
        const defaultPackage = service.packages.find(p => p.isPopular) || service.packages[0];
        if (defaultPackage) {
            setSelectedPackageId(defaultPackage.id);
        }
    }

    if (cachedDiagnosis) setDiagnosisResult(cachedDiagnosis);
    if (cachedRec) setRecommendedPackageId(cachedRec);
    
    // Initialize inline chat
    setInlineMessages([
        { 
            id: 'init', 
            role: 'model', 
            text: `Chào bạn! Tôi là trợ lý chuyên về ${service.name}. Bạn cần tư vấn gì về kỹ thuật hoặc giá cả không ạ?`, 
            timestamp: new Date() 
        }
    ]);
    
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
    };
  }, [service.id, service.name]);

  // Persist state changes
  useEffect(() => {
      if (selectedPackageId) localStorage.setItem(`selected_pkg_${service.id}`, selectedPackageId);
  }, [selectedPackageId, service.id]);

  useEffect(() => {
      if (diagnosisResult) localStorage.setItem(`diagnosis_${service.id}`, diagnosisResult);
  }, [diagnosisResult, service.id]);

  useEffect(() => {
      if (recommendedPackageId) localStorage.setItem(`recommendation_${service.id}`, recommendedPackageId);
  }, [recommendedPackageId, service.id]);

  useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [inlineMessages, activeTab]);


  const handleDiagnosisUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setIsDiagnosing(true);
      const reader = new FileReader();
      
      reader.onloadend = async () => {
          const base64 = reader.result as string;
          
          // Vietnamese Prompt with full context
          const prompt = `
            Bạn là Chuyên gia Kỹ thuật của Chuyên Giang Clean.
            Nhiệm vụ: Phân tích hình ảnh thực tế khách hàng gửi cho dịch vụ "${service.name}".
            
            Hãy thực hiện:
            1. Nhận diện bề mặt/chất liệu (Ví dụ: Vải nỉ, Da, Lông cừu...) và tình trạng vết bẩn.
            2. Dựa vào danh sách các gói dịch vụ sau đây:
            ${service.packages.map(p => `- ID: ${p.id} | Tên: ${p.name} | Mô tả: ${p.description}`).join('\n')}
            
            3. Đề xuất DUY NHẤT 1 gói dịch vụ phù hợp nhất để xử lý vấn đề này.
            
            Định dạng trả lời bắt buộc:
            "Đánh giá: [Nhận xét ngắn gọn khoảng 2 câu bằng tiếng Việt về tình trạng]
            PACKAGE_ID: [ID gói dịch vụ được chọn]"
          `;

          const result = await analyzeImageWithGemini(base64, prompt);
          
          const match = result?.match(/PACKAGE_ID:\s*\[?([a-zA-Z0-9_-]+)\]?/);
          if (match && match[1]) {
             setRecommendedPackageId(match[1]);
             setSelectedPackageId(match[1]);
             playSound('success');
          }
          
          // Remove the ID line to show only the analysis text to user
          const displayText = result?.replace(/PACKAGE_ID:\s*\[?[a-zA-Z0-9_-]+\]?/, "").trim();
          setDiagnosisResult(displayText);
          setIsDiagnosing(false);
      };
      
      reader.readAsDataURL(file);
  };

  const handleSelectPackage = (id: string) => {
      setSelectedPackageId(id);
      playSound('success');
  };

  const handleInlineSend = async () => {
      if (!inlineInput.trim()) return;
      
      const userMsg: ChatMessage = {
          id: Date.now().toString(),
          role: 'user',
          text: inlineInput,
          timestamp: new Date()
      };
      
      setInlineMessages(prev => [...prev, userMsg]);
      setInlineInput('');
      setIsInlineChatLoading(true);
      playSound('pop');

      const history = inlineMessages.map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
      }));

      const aiResponse = await sendMessageToGemini(
          userMsg.text,
          history,
          allServices,
          { currentView: 'SERVICE_DETAIL', selectedServiceName: service.name }
      );

      const aiMsg: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'model',
          text: aiResponse,
          timestamp: new Date()
      };

      setInlineMessages(prev => [...prev, aiMsg]);
      setIsInlineChatLoading(false);
      playSound('notification');
  };

  const scrollToSection = (section: string) => {
      setShowQuickNav(false);
      
      let ref: React.RefObject<HTMLDivElement> | null = null;
      let targetTab: 'packages' | 'info' | 'consult' = 'packages';

      switch(section) {
          case 'description': ref = descriptionRef; targetTab = 'info'; break;
          case 'tech': ref = techRef; targetTab = 'info'; break;
          case 'process': ref = processRef; targetTab = 'info'; break;
          case 'chat': ref = aiChatRef; targetTab = 'consult'; break;
          case 'packages': ref = packagesRef; targetTab = 'packages'; break;
          case 'reviews': ref = reviewsRef; targetTab = 'consult'; break;
          case 'price': ref = priceDetailsRef; targetTab = 'packages'; break;
      }

      if (targetTab !== activeTab) {
          setActiveTab(targetTab);
          // Wait for render
          setTimeout(() => {
              ref?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 100);
      } else {
          ref?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
  };

  const handleBookNow = () => {
    if (isOffline) {
        setShowOfflineActionAlert(true);
        setTimeout(() => setShowOfflineActionAlert(false), 3000);
        return;
    }
    onBook(selectedPackage);
  };

  const processSteps = [
    { icon: ClipboardList, title: "1. Khảo sát", desc: "Kiểm tra chất liệu & vết bẩn" },
    { icon: Wind, title: "2. Hút bụi", desc: "Hút sạch bụi bẩn bề mặt" },
    { icon: Droplets, title: "3. Phun dung dịch", desc: "Hóa chất sinh học an toàn" },
    { icon: Waves, title: "4. Làm sạch sâu", desc: "Công nghệ hơi nước nóng" },
    { icon: Sun, title: "5. Làm khô", desc: "Sấy khô & khử khuẩn UV" }
  ];

  return (
    <div className="bg-gray-50 h-full flex flex-col font-sans overflow-hidden relative">
      
      {/* Offline Banner */}
      {isOffline && (
        <div className="absolute top-0 z-[70] w-full bg-amber-100 text-amber-800 text-xs px-4 py-2 flex items-center justify-between shadow-sm">
            <span className="flex items-center gap-2"><Info className="w-3 h-3"/> Bạn đang offline. Đặt lịch có thể bị hạn chế.</span>
        </div>
      )}

      {/* Offline Action Alert */}
      {showOfflineActionAlert && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[80] bg-white rounded-2xl p-6 shadow-2xl w-[80%] text-center animate-pop-in border border-gray-100">
              <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-3">
                  <WifiOff className="w-6 h-6 text-red-500" />
              </div>
              <h3 className="font-bold text-gray-800 mb-2">Cần kết nối mạng</h3>
              <p className="text-sm text-gray-500 mb-4">Vui lòng kiểm tra kết nối để đặt lịch. Bạn có thể chat với AI để được tư vấn offline.</p>
              <button onClick={() => setShowOfflineActionAlert(false)} className="bg-gray-100 text-gray-600 px-6 py-2 rounded-full text-sm font-bold hover:bg-gray-200">Đã hiểu</button>
          </div>
      )}

      {/* Sidebar Drawer */}
      {showQuickNav && (
          <div className="absolute inset-0 z-[80] flex justify-end">
              <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" onClick={() => setShowQuickNav(false)}></div>
              <div className="w-[70%] bg-white h-full shadow-2xl p-6 animate-slide-in-right flex flex-col">
                  <div className="flex justify-between items-center mb-8">
                      <h3 className="font-bold text-lg text-gray-800">Mục lục</h3>
                      <button onClick={() => setShowQuickNav(false)} className="p-2 bg-gray-100 rounded-full"><X className="w-5 h-5"/></button>
                  </div>
                  <div className="space-y-2 flex-1 overflow-y-auto">
                      {[
                          { id: 'packages', label: 'Gói dịch vụ', icon: ShoppingBag },
                          { id: 'price', label: 'Chi tiết giá', icon: FileText },
                          { id: 'description', label: 'Mô tả dịch vụ', icon: Info },
                          { id: 'tech', label: 'Công nghệ', icon: Sparkles },
                          { id: 'process', label: 'Quy trình', icon: ClipboardList },
                          { id: 'chat', label: 'Tư vấn AI', icon: Bot },
                          { id: 'reviews', label: 'Đánh giá', icon: Star },
                      ].map(item => (
                          <button key={item.id} onClick={() => scrollToSection(item.id)} className="w-full flex items-center gap-3 p-4 rounded-xl hover:bg-gray-50 text-left transition-colors">
                              <item.icon className="w-5 h-5 text-blue-600" />
                              <span className="font-medium text-gray-700">{item.label}</span>
                          </button>
                      ))}
                  </div>
              </div>
          </div>
      )}

      {/* Header */}
      <div className="relative h-[35dvh] shrink-0 overflow-hidden cursor-pointer group" onClick={() => setShowImageModal(true)}>
        <div 
            className="absolute inset-0 w-full h-[120%] -top-[10%] will-change-transform" 
            style={{ transform: `translateY(${scrollY * 0.15}px)` }}
        >
            <img 
                src={service.image} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                alt={service.name}
            />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30 pointer-events-none"></div>
        <div className="absolute top-0 w-full p-4 pt-safe flex justify-between items-center z-30 pointer-events-auto">
          <button onClick={(e) => { e.stopPropagation(); onBack(); }} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20"><ChevronLeft /></button>
          <div className="flex gap-2">
            <button onClick={(e) => { e.stopPropagation(); setActiveTab('consult'); }} className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full text-white text-xs font-bold flex items-center gap-2 border border-white/20"><MessageSquareText className="w-4 h-4" /> Chat</button>
            <button onClick={(e) => { e.stopPropagation(); setShowQuickNav(true); }} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/20"><List className="w-5 h-5"/></button>
          </div>
        </div>
        <div className="absolute bottom-0 w-full p-6 text-white z-30 pointer-events-none">
            <h1 className="text-3xl font-bold mb-2 tracking-tight">{service.name}</h1>
            <div className="flex items-center gap-4 text-xs opacity-90 font-medium">
                <span className="flex items-center gap-1 bg-white/20 backdrop-blur-sm px-2 py-1 rounded-lg"><Star className="w-3 h-3 text-amber-400 fill-amber-400"/> {service.rating}</span>
                <span>{service.ratingCount} đánh giá</span>
                <span>• {service.duration}</span>
            </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-100 flex px-4 shadow-sm relative z-20">
          {[{id: 'packages', label: 'Gói & Giá'}, {id: 'info', label: 'Thông tin'}, {id: 'consult', label: 'Tư vấn'}].map(tab => (
              <button 
                  key={tab.id} 
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 py-4 text-sm font-bold border-b-2 transition-all ${activeTab === tab.id ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-400'}`}
              >
                  {tab.label}
              </button>
          ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto pb-32 p-4 scroll-smooth bg-gray-50/50" onScroll={(e) => setScrollY(e.currentTarget.scrollTop)}>
         {activeTab === 'packages' && (
             <div className="space-y-6 animate-fade-in" ref={packagesRef}>
                 {/* Smart Diagnosis Card */}
                 <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-2xl p-5 text-white shadow-xl shadow-blue-200 relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 group-hover:bg-white/20 transition-colors"></div>
                     <div className="flex justify-between items-start mb-4 relative z-10">
                         <div>
                             <h3 className="font-bold flex items-center gap-2 text-lg"><ScanEye className="w-5 h-5" /> AI Chẩn đoán</h3>
                             <p className="text-sm text-blue-100 opacity-90 mt-1 max-w-[200px]">Tải ảnh lên để AI phân tích vết bẩn và đề xuất gói phù hợp nhất.</p>
                         </div>
                         <label className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center cursor-pointer hover:bg-white/30 transition-all active:scale-95 border border-white/20 shadow-lg">
                             <input type="file" accept="image/*" className="hidden" onChange={handleDiagnosisUpload} />
                             {isDiagnosing ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Camera className="w-6 h-6" />}
                         </label>
                     </div>
                     {diagnosisResult && <div className="text-xs bg-black/20 backdrop-blur-md p-3 rounded-xl border border-white/10 whitespace-pre-line leading-relaxed">{diagnosisResult}</div>}
                 </div>

                 {/* Packages */}
                 <div className="grid gap-4">
                     {service.packages.length > 0 ? (
                         service.packages.map((pkg, idx) => {
                             const isSelected = pkg.id === selectedPackageId;
                             return (
                                 <div 
                                     key={pkg.id} 
                                     onClick={() => handleSelectPackage(pkg.id)}
                                     className={`p-5 rounded-[20px] border-2 transition-all cursor-pointer relative overflow-hidden group animate-fade-in-up ${isSelected ? 'border-blue-600 bg-white shadow-lg shadow-blue-100 scale-[1.01]' : 'border-transparent bg-white shadow-sm hover:shadow-md'}`}
                                     style={{ animationDelay: `${idx * 100}ms` }}
                                 >
                                     {isSelected && <div className="absolute top-4 right-4 animate-pop-in"><CheckCircle className="w-6 h-6 text-blue-600 fill-blue-100" /></div>}
                                     {pkg.isPopular && <span className="text-[10px] font-bold bg-amber-100 text-amber-700 px-2.5 py-1 rounded-full mb-3 inline-flex items-center gap-1"><Sparkles className="w-3 h-3"/> Phổ biến nhất</span>}
                                     {pkg.id === recommendedPackageId && <span className="text-[10px] font-bold bg-purple-100 text-purple-700 px-2.5 py-1 rounded-full mb-3 inline-flex items-center gap-1 ml-2 border border-purple-200"><Bot className="w-3 h-3"/> AI Khuyên Dùng</span>}
                                     
                                     <h3 className={`font-bold text-lg ${isSelected ? 'text-blue-900' : 'text-gray-800'}`}>{pkg.name}</h3>
                                     <p className="text-sm text-gray-500 mt-2 leading-relaxed">{pkg.description}</p>
                                     <div className="mt-4 pt-4 border-t border-gray-50 flex justify-between items-center">
                                        <p className={`text-2xl font-extrabold tracking-tight ${isSelected ? 'text-blue-600' : 'text-gray-900'}`}>{pkg.price.toLocaleString()}đ</p>
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isSelected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
                                            <ArrowRight className="w-4 h-4" />
                                        </div>
                                     </div>
                                 </div>
                             );
                         })
                     ) : (
                         <div className="text-center py-10 text-gray-400">Chưa có gói dịch vụ.</div>
                     )}
                 </div>

                 {/* Selected Package Detail Card */}
                 {selectedPackage && (
                     <div ref={priceDetailsRef} className="scroll-mt-24 mt-4 bg-white rounded-2xl p-6 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] border border-gray-100">
                        <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-4"><FileText className="w-5 h-5 text-blue-600"/> Chi tiết thanh toán</h4>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between text-gray-600">
                                <span>Gói dịch vụ</span>
                                <span className="font-bold text-gray-800">{selectedPackage.name}</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Phí dịch vụ</span>
                                <span className="font-bold">{selectedPackage.price.toLocaleString()}đ</span>
                            </div>
                            <div className="flex justify-between text-gray-600">
                                <span>Phí di chuyển</span>
                                <span className="text-green-600 font-bold">Miễn phí</span>
                            </div>
                            <div className="border-t border-dashed border-gray-200 my-2 pt-2 flex justify-between text-base">
                                <span className="font-bold text-gray-800">Tổng cộng</span>
                                <span className="font-extrabold text-blue-600">{selectedPackage.price.toLocaleString()}đ</span>
                            </div>
                        </div>
                     </div>
                 )}
             </div>
         )}
         {activeTab === 'info' && (
             <div className="space-y-8 animate-fade-in" ref={descriptionRef}>
                 <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-50">
                    <p className="text-gray-600 leading-relaxed">{service.description}</p>
                 </div>

                 <div ref={processRef} className="scroll-mt-24">
                    <h3 className="font-bold text-gray-800 text-lg mb-4">Quy trình 5 bước Chuyên Giang</h3>
                    <div className="grid grid-cols-1 gap-3">
                        {processSteps.map((step, idx) => (
                            <div key={idx} className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all hover:scale-[1.02]">
                                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 shrink-0">
                                    <step.icon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800 text-sm">{step.title}</h4>
                                    <p className="text-xs text-gray-500 mt-0.5">{step.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                 </div>
                 
                 <div ref={techRef} className="scroll-mt-24 bg-amber-50 rounded-2xl p-5 border border-amber-100 relative overflow-hidden">
                     <div className="absolute top-0 right-0 p-4 opacity-10"><Sparkles className="w-24 h-24 text-amber-500"/></div>
                     <h4 className="font-bold text-amber-800 text-sm flex items-center gap-2 mb-2 relative z-10">
                         <Sparkles className="w-4 h-4" /> Cam kết bảo hành
                     </h4>
                     <p className="text-xs text-amber-700 leading-relaxed relative z-10">
                         Nếu quý khách không hài lòng về chất lượng làm sạch, Chuyên Giang sẽ hoàn tiền 100% hoặc làm lại miễn phí trong vòng 7 ngày.
                     </p>
                 </div>
             </div>
         )}
         {activeTab === 'consult' && (
             <div className="flex flex-col h-[500px]" ref={aiChatRef}>
                <div className="flex-1 overflow-y-auto space-y-4 pb-4">
                    {inlineMessages.map(msg => (
                        <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
                             {msg.role === 'model' && (
                                <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center mr-2 shrink-0">
                                    <Bot className="w-4 h-4 text-blue-600" />
                                </div>
                             )}
                             <div className={`max-w-[85%] p-3.5 rounded-2xl text-sm shadow-sm leading-relaxed ${
                                msg.role === 'user' 
                                ? 'bg-blue-600 text-white rounded-br-none' 
                                : 'bg-gradient-to-br from-indigo-50 via-blue-50 to-white border border-blue-200 text-gray-800 rounded-bl-none'
                             }`}>
                                {msg.text}
                             </div>
                        </div>
                    ))}
                    {isInlineChatLoading && (
                        <div className="flex justify-start items-center gap-2 animate-pulse">
                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                                <Bot className="w-4 h-4 text-gray-400" />
                            </div>
                            <div className="text-xs text-gray-400 font-medium bg-gray-50 px-3 py-2 rounded-full">AI đang soạn tin...</div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
                
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100 bg-white sticky bottom-0 z-10">
                    <input 
                        value={inlineInput}
                        onChange={(e) => setInlineInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleInlineSend()}
                        className="flex-1 bg-gray-50 border border-gray-200 rounded-full px-4 py-2.5 text-sm focus:border-blue-500 outline-none"
                        placeholder="Hỏi về quy trình, giá..."
                    />
                    <button onClick={handleInlineSend} className="bg-blue-600 text-white p-2.5 rounded-full hover:bg-blue-700 transition-colors shadow-md">
                        <Send className="w-4 h-4" />
                    </button>
                </div>
             </div>
         )}
      </div>

      {/* Sticky Footer */}
      <div className="fixed bottom-0 w-full bg-white/90 backdrop-blur-xl border-t border-gray-100 p-4 pb-safe flex gap-3 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] z-50 max-w-md mx-auto">
           <button className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 hover:bg-blue-100 active:scale-95 transition-all"><Phone className="w-6 h-6" /></button>
           <button onClick={handleBookNow} className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold shadow-lg shadow-blue-200 flex items-center justify-between px-6 hover:shadow-xl active:scale-[0.98] transition-all">
               <div className="flex flex-col items-start">
                   <span className="text-[10px] opacity-80 font-normal uppercase tracking-wider">Tổng tiền</span>
                   <span className="text-lg font-extrabold">{(selectedPackage?.price || service.priceStart).toLocaleString()}đ</span>
               </div>
               <div className="flex items-center gap-2 text-sm bg-white/20 px-3 py-1.5 rounded-lg backdrop-blur-sm">Đặt ngay <ArrowRight className="w-4 h-4" /></div>
           </button>
      </div>

      {showImageModal && (
          <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center animate-fade-in" onClick={() => setShowImageModal(false)}>
              <img src={service.image} className="max-w-full max-h-full object-contain p-4 animate-pop-in" />
              <button className="absolute top-8 right-6 text-white bg-white/20 p-2 rounded-full"><X/></button>
          </div>
      )}
    </div>
  );
};
