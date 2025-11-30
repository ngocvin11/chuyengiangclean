
import React, { useState, useEffect, useRef } from 'react';
import { ServiceItem, PricingPackage, ChatMessage, ServiceType } from '../types';
import { ChevronLeft, Star, Clock, ShieldCheck, Sparkles, CheckCircle, X, MessageSquareText, ShoppingBag, Share2, Wand2, Crown, FileText, Info, Calculator, Bot, ArrowRight, Send, List, Palette, Cpu, CloudFog, Leaf, Zap, Check, CalendarPlus, Phone, Truck } from 'lucide-react';
import { generateImage, sendMessageToGemini } from '../services/geminiService';

interface ServiceDetailViewProps {
  service: ServiceItem | null;
  allServices: ServiceItem[];
  onSelectService: (service: ServiceItem) => void;
  onBack: () => void;
  onBook: (pkg?: PricingPackage) => void;
  onChat: () => void;
}

interface Review {
    name: string;
    stars: number;
    time: string;
    content: string;
    avatar?: string;
}

interface ColorOption {
    id: string;
    name: string;
    hex: string;
    class: string;
}

// Utility to merge refs using simple function to avoid syntax errors
function mergeRefs(...refs: any[]) {
  return (value: any) => {
    refs.forEach(ref => {
      if (typeof ref === 'function') {
        ref(value);
      } else if (ref != null) {
        ref.current = value;
      }
    });
  };
}

export const ServiceDetailView: React.FC<ServiceDetailViewProps> = ({ 
  service, 
  allServices, 
  onSelectService, 
  onBack, 
  onBook, 
  onChat 
}) => {
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");
  const [isReviewing, setIsReviewing] = useState(false);
  const [userRating, setUserRating] = useState(5);
  const [userReview, setUserReview] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [showShareToast, setShowShareToast] = useState(false);
  const [showBookingConfirmation, setShowBookingConfirmation] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  
  // Quote State
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [quoteForm, setQuoteForm] = useState({ material: '', size: '', condition: '' });
  const [quoteResult, setQuoteResult] = useState('');
  const [isQuoting, setIsQuoting] = useState(false);
  
  // Inline Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [isAiSectionVisible, setIsAiSectionVisible] = useState(false);

  // Booking Reminder State
  const [showBookingReminder, setShowBookingReminder] = useState(false);

  // Header Animation State
  const [shakeHeader, setShakeHeader] = useState(false);

  // Color Preview State
  const [selectedColor, setSelectedColor] = useState<ColorOption | null>(null);

  // Quick Nav State & Refs
  const [showQuickNav, setShowQuickNav] = useState(false);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const techRef = useRef<HTMLDivElement>(null);
  const processRef = useRef<HTMLDivElement>(null);
  const aiChatRef = useRef<HTMLDivElement>(null);
  const packagesRef = useRef<HTMLDivElement>(null);
  const reviewsRef = useRef<HTMLDivElement>(null);
  const priceDetailsRef = useRef<HTMLDivElement>(null);
  
  // Intersection Observer Refs
  const aiSectionRef = useRef<HTMLDivElement>(null);
  const processSectionRef = useRef<HTMLDivElement>(null);

  // Team Selection
  const [selectedMemberId, setSelectedMemberId] = useState<string>('t1');

  // Reservation State
  const [isReserving, setIsReserving] = useState(false);
  const [reserveSuccess, setReserveSuccess] = useState(false);

  // Inactivity & Shake State
  const [shakeContact, setShakeContact] = useState(false);
  const [shakeBookNow, setShakeBookNow] = useState(false);
  const activityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  // AI Image Gen
  const [processImage, setProcessImage] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [shakeImage, setShakeImage] = useState(false);

  // Reviews Data
  const [reviews, setReviews] = useState<Review[]>([
    { name: 'Chị Lan - R2 Royal City', stars: 5, time: '2 giờ trước', content: 'Dịch vụ rất chuyên nghiệp, nhân viên lễ phép. Sofa sạch như mới!', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100' },
    { name: 'Anh Hùng - Ciputra', stars: 5, time: '1 ngày trước', content: 'Mình thích nhất là công nghệ hơi nước nóng, cảm giác rất an toàn cho bé.', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=100' },
    { name: 'Chị Mai - Ecopark', stars: 4, time: '3 ngày trước', content: 'Đến đúng giờ, làm việc gọn gàng. Sẽ ủng hộ lần sau.' }
  ]);
  
  // Process Steps Data
  const processSteps = [
    { icon: Wand2, title: 'Khảo sát', desc: 'Đánh giá chất liệu & vết bẩn' },
    { icon: CloudFog, title: 'Phun hơi', desc: 'Diệt khuẩn 99% bằng hơi nóng' },
    { icon: Zap, title: 'Tẩy điểm', desc: 'Xử lý vết bẩn cứng đầu' },
    { icon: CheckCircle, title: 'Hút sâu', desc: 'Loại bỏ bụi bẩn tận gốc' },
    { icon: Sparkles, title: 'Sấy khô', desc: 'Thổi khô & phủ Nano bạc' },
  ];

  if (!service) return null;

  const colorOptions: ColorOption[] = [
    { id: 'c1', name: 'Nguyên bản', hex: 'transparent', class: '' },
    { id: 'c2', name: 'Xám Ghi', hex: '#6b7280', class: 'mix-blend-luminosity' },
    { id: 'c3', name: 'Kem Be', hex: '#f5f5dc', class: 'mix-blend-multiply opacity-50' },
    { id: 'c4', name: 'Xanh Navy', hex: '#1e3a8a', class: 'mix-blend-overlay' },
    { id: 'c5', name: 'Nâu Đất', hex: '#78350f', class: 'mix-blend-multiply opacity-60' }
  ];

  const teamMembers = [
    { id: 't1', name: 'Trần Văn B', role: 'Trưởng nhóm KT', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100', status: 'online' },
    { id: 't2', name: 'Lê Thị C', role: 'Chuyên viên', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100', status: 'busy' },
    { id: 't3', name: 'Phạm Văn D', role: 'Kỹ thuật viên', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100', status: 'online' }
  ];

  useEffect(() => {
    const defaultPackage = service.packages.find(p => p.isPopular) || service.packages[0];
    setSelectedPackageId(defaultPackage.id);
    setShakeHeader(true);
    const timer = setTimeout(() => setShakeHeader(false), 2000);
    const cachedImage = localStorage.getItem(`service_process_image_${service.id}`);
    if (cachedImage) setProcessImage(cachedImage);
    const cachedReviews = localStorage.getItem(`service_reviews_${service.id}`);
    if (cachedReviews) setReviews(JSON.parse(cachedReviews));
    return () => clearTimeout(timer);
  }, [service]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
     if (showBookingConfirmation || showImageModal || showQuoteModal) {
         document.body.style.overflow = 'hidden';
     } else {
         document.body.style.overflow = '';
     }
  }, [showBookingConfirmation, showImageModal, showQuoteModal]);

  const resetInactivityTimer = () => {
    if (activityTimerRef.current) clearTimeout(activityTimerRef.current);
    setShakeContact(false);
    setShakeBookNow(false);
    activityTimerRef.current = setTimeout(() => {
       setShakeContact(true);
    }, 30000);
  };

  useEffect(() => {
    const events = ['mousemove', 'touchstart', 'scroll', 'click', 'keydown'];
    events.forEach(e => window.addEventListener(e, resetInactivityTimer, { capture: true }));
    resetInactivityTimer();
    const reminderTimer = setTimeout(() => {
        setShowBookingReminder(true);
        setShakeBookNow(true);
        setTimeout(() => setShowBookingReminder(false), 15000);
    }, 120000);
    return () => {
        events.forEach(e => window.removeEventListener(e, resetInactivityTimer, { capture: true }));
        if (activityTimerRef.current) clearTimeout(activityTimerRef.current);
        clearTimeout(reminderTimer);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
            if (entry.target === aiSectionRef.current) setIsAiSectionVisible(true);
            if (entry.target === processSectionRef.current) {
                setShakeImage(true);
                setTimeout(() => setShakeImage(false), 2000);
            }
        }
      });
    }, { threshold: 0.2 });
    if (aiSectionRef.current) observer.observe(aiSectionRef.current);
    if (processSectionRef.current) observer.observe(processSectionRef.current);
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (ref: React.RefObject<HTMLDivElement | null>) => {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setShowQuickNav(false);
  };

  const handleShare = async () => {
    const shareData = {
      title: `Dịch vụ ${service.name} - Chuyên Giang Clean`,
      text: `Dịch vụ ${service.name} cao cấp, uy tín. Đặt ngay! 🌟`,
      url: window.location.href,
    };
    if (navigator.share) {
      try { await navigator.share(shareData); } catch (err) { console.error(err); }
    } else {
      navigator.clipboard.writeText(`${shareData.text} ${shareData.url}`);
      setShowShareToast(true);
      setTimeout(() => setShowShareToast(false), 3000);
    }
  };

  const handleSubmitReview = async () => {
     if (!userReview.trim()) return;
     setIsSubmittingReview(true);
     let avatarUrl = undefined;
     if (!isOffline) {
         const prompt = `cute 3D avatar icon, simple, minimalist, for a user reviewing a ${service.name} service, colorful background, unique and random style`;
         const gen = await generateImage(prompt);
         if (gen) avatarUrl = gen;
     }
     const newReview: Review = {
        name: 'Bạn',
        stars: userRating,
        time: 'Vừa xong',
        content: userReview,
        avatar: avatarUrl
     };
     const updatedReviews = [newReview, ...reviews];
     setReviews(updatedReviews);
     localStorage.setItem(`service_reviews_${service.id}`, JSON.stringify(updatedReviews));
     setIsSubmittingReview(false);
     setIsReviewing(false);
     setShowSuccess(true);
     setUserReview('');
     setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleSendChat = async (textOverride?: string) => {
    const text = textOverride || chatInput;
    if (!text.trim()) return;
    const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text, timestamp: new Date() };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsChatLoading(true);
    const context = `
      Dịch vụ hiện tại: ${service.name}
      Mô tả: ${service.description}
      Giá từ: ${service.priceStart}
      Câu hỏi khách hàng: ${text}
    `;
    const response = await sendMessageToGemini(context);
    const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: response, timestamp: new Date() };
    setChatMessages(prev => [...prev, aiMsg]);
    setIsChatLoading(false);
  };

  const handleGenerateProcessImage = async () => {
    if (isOffline) return;
    setIsGeneratingImage(true);
    const prompt = `Professional cleaning process steps for ${service.name}, showing modern equipment, steam cleaning, safe chemicals, high quality, photorealistic, cinematic lighting, 8k`;
    const img = await generateImage(prompt);
    if (img) {
        setProcessImage(img);
        localStorage.setItem(`service_process_image_${service.id}`, img);
    }
    setIsGeneratingImage(false);
  };

  const handleGetQuote = async () => {
    if (!quoteForm.material || !quoteForm.size) return;
    setIsQuoting(true);
    const prompt = `Báo giá dịch vụ ${service.name}. Chất liệu: ${quoteForm.material}, Kích thước: ${quoteForm.size}, Tình trạng: ${quoteForm.condition}. Ước tính giá (VND) và lời khuyên.`;
    const res = await sendMessageToGemini(prompt);
    setQuoteResult(res);
    setIsQuoting(false);
  };

  const handleReserve = () => {
    setIsReserving(true);
    setTimeout(() => {
        setIsReserving(false);
        setReserveSuccess(true);
        setTimeout(() => {
            const pkg = service.packages.find(p => p.id === selectedPackageId);
            onBook(pkg);
        }, 800);
    }, 1500);
  };

  const handleBookNow = () => {
      setShowBookingConfirmation(true);
  };
  
  const handleConfirmBooking = () => {
      const pkg = service.packages.find(p => p.id === selectedPackageId);
      setShowBookingConfirmation(false);
      onBook(pkg);
  };

  const selectedPackage = service.packages.find(p => p.id === selectedPackageId);
  const relatedServices = allServices.filter(s => s.id !== service.id).slice(0, 4);

  return (
    <div className="bg-slate-50 min-h-screen relative pb-32 animate-fade-in font-sans">
      {isOffline && (
        <div className="sticky top-0 z-[60] bg-gray-800 text-white text-xs py-2 px-4 text-center flex items-center justify-center gap-2">
            <Info className="w-4 h-4" />
            Bạn đang ngoại tuyến. Một số tính năng AI có thể bị hạn chế.
        </div>
      )}

      <div 
        className="relative h-80 group cursor-pointer overflow-hidden rounded-b-[40px] shadow-[0_25px_50px_-12px_rgba(59,130,246,0.25)] hover:-translate-y-1.5 transition-all duration-500 z-10"
        onClick={() => setShowImageModal(true)}
      >
        <img 
          src={service.image.includes('unsplash') ? `${service.image}&fm=webp&q=75` : service.image} 
          alt={service.name} 
          className={`w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${shakeHeader ? 'animate-shake-subtle' : ''}`}
          style={selectedColor ? { mixBlendMode: 'multiply' } : {}}
          fetchPriority="high"
        />
        {selectedColor && selectedColor.hex !== 'transparent' && (
             <div className="absolute inset-0 pointer-events-none mix-blend-color opacity-60" style={{ backgroundColor: selectedColor.hex }}></div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
        <div className="absolute top-0 left-0 w-full p-5 pt-12 flex justify-between items-center z-20" onClick={(e) => e.stopPropagation()}>
          <button onClick={onBack} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30 hover:bg-white/30 transition-colors">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div className="flex-1 mx-4 relative">
             <div className="bg-white/20 backdrop-blur-md rounded-full px-4 py-2 flex items-center gap-2 border border-white/30 text-white cursor-text group-hover:bg-white/30 transition-colors">
                 <ShoppingBag className="w-4 h-4 opacity-70" />
                 <span className="text-sm font-medium opacity-90 truncate">{service.name}</span>
             </div>
          </div>
          <button onClick={() => setShowQuickNav(!showQuickNav)} className="w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/30 hover:bg-white/30 transition-colors">
            <List className="w-5 h-5" />
          </button>
        </div>
        <div className="absolute bottom-8 left-6 right-6 text-white z-20">
            <div className="flex items-center gap-3 mb-2">
                 <div className="flex items-center gap-1 bg-amber-400 text-black text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg">
                     <Star className="w-3 h-3 fill-black" /> {service.rating || 4.9}
                 </div>
                 <span className="text-xs text-white/80 font-medium">({service.ratingCount || 100}+ đánh giá)</span>
            </div>
            <h1 className="text-3xl font-bold mb-2 leading-tight drop-shadow-md">{service.name}</h1>
            <div className="flex items-center gap-4 text-sm font-medium text-blue-50">
                <span className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-lg backdrop-blur-sm border border-white/10">
                    <Clock className="w-4 h-4 text-blue-300" /> {service.duration || '60 phút'}
                </span>
                <span className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded-lg backdrop-blur-sm border border-white/10">
                    <ShieldCheck className="w-4 h-4 text-green-300" /> Bảo hành 7 ngày
                </span>
            </div>
        </div>
      </div>

      <div className="px-5 -mt-6 relative z-20">
         {(service.type === ServiceType.SOFA || service.type === ServiceType.CURTAIN || service.type === ServiceType.BEDDING) && (
            <div className="bg-white p-3 rounded-2xl shadow-lg shadow-blue-900/5 border border-gray-100 mb-6 flex items-center gap-3 animate-slide-up">
                <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500">
                    <Palette className="w-4 h-4" />
                </div>
                <div className="flex-1 overflow-x-auto no-scrollbar flex gap-2">
                    {colorOptions.map(color => (
                        <button
                            key={color.id}
                            onClick={() => setSelectedColor(color)}
                            className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${selectedColor?.id === color.id ? 'border-blue-500 scale-110 shadow-md' : 'border-transparent'}`}
                            style={{ backgroundColor: color.hex === 'transparent' ? 'white' : color.hex }}
                            title={color.name}
                        >
                            {color.hex === 'transparent' && <span className="text-[8px] flex items-center justify-center h-full text-gray-400">Gốc</span>}
                        </button>
                    ))}
                </div>
            </div>
         )}
      
         <div ref={descriptionRef} className="scroll-mt-24 mb-6">
            <p className="text-gray-600 leading-relaxed text-sm bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                {service.description} Dịch vụ của chúng tôi sử dụng quy trình chuẩn 5 bước, kết hợp công nghệ hơi nước nóng và hóa chất sinh học nhập khẩu từ Đức, đảm bảo an toàn tuyệt đối cho trẻ nhỏ và thú cưng.
            </p>
         </div>

         <div ref={techRef} className="scroll-mt-24 bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" /> Công nghệ vượt trội
            </h3>
            <div className="grid grid-cols-2 gap-3">
                <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 relative overflow-hidden group">
                    <div className="absolute top-2 right-2 opacity-20">
                        <CloudFog className="w-12 h-12 text-blue-600 animate-float" />
                    </div>
                    <div className="relative z-10">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mb-2 shadow-sm text-blue-600">
                            <CloudFog className="w-5 h-5" />
                        </div>
                        <h4 className="font-bold text-blue-800 text-sm">Hơi nước nóng</h4>
                        <p className="text-[10px] text-blue-600 mt-1">Diệt 99.9% vi khuẩn</p>
                    </div>
                </div>
                <div className="bg-green-50 p-4 rounded-xl border border-green-100 relative overflow-hidden group">
                    <div className="absolute -bottom-2 -right-2 opacity-20">
                        <Leaf className="w-12 h-12 text-green-600 animate-bounce-slow" />
                    </div>
                    <div className="relative z-10">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center mb-2 shadow-sm text-green-600">
                            <Leaf className="w-5 h-5" />
                        </div>
                        <h4 className="font-bold text-green-800 text-sm">Hóa chất Bio</h4>
                        <p className="text-[10px] text-green-600 mt-1">An toàn cho bé</p>
                    </div>
                </div>
                <div className="col-span-2 bg-slate-800 p-4 rounded-xl border border-slate-700 relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 animate-shimmer"></div>
                    <div className="flex items-center gap-4 relative z-10">
                        <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center shadow-inner text-cyan-400">
                            <Cpu className="w-5 h-5" />
                        </div>
                        <div>
                             <h4 className="font-bold text-white text-sm">Công nghệ Nano Silver</h4>
                             <p className="text-[10px] text-slate-300">Lớp phủ bảo vệ kháng khuẩn 30 ngày</p>
                        </div>
                    </div>
                </div>
            </div>
         </div>

         <div ref={mergeRefs(processRef, processSectionRef)} className="scroll-mt-24 mb-6">
            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" /> Quy trình 5 bước Chuyên Giang
            </h3>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-3">
                {processSteps.map((step, idx) => (
                    <div key={idx} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:scale-105 transition-all text-center group cursor-default">
                        <div className="w-10 h-10 mx-auto bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mb-2 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                            <step.icon className="w-5 h-5" />
                        </div>
                        <h4 className="font-bold text-xs text-gray-800 mb-0.5">{step.title}</h4>
                        <p className="text-[9px] text-gray-500">{step.desc}</p>
                    </div>
                ))}
            </div>

            <div className={`relative rounded-2xl overflow-hidden aspect-[21/9] shadow-md group ${shakeImage ? 'animate-shake-subtle' : ''}`}>
                {processImage ? (
                    <img src={processImage} alt="Process" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-gray-100 relative">
                        <img src={service.image} className="w-full h-full object-cover opacity-60 blur-sm" alt="Placeholder" />
                        <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-center p-4">
                            <p className="text-white font-medium mb-3 text-sm">Xem mô phỏng quy trình chi tiết</p>
                            <button 
                                onClick={handleGenerateProcessImage}
                                disabled={isGeneratingImage || isOffline}
                                className="bg-white text-purple-600 px-4 py-2 rounded-full font-bold text-xs flex items-center gap-2 shadow-lg hover:scale-105 transition-transform disabled:opacity-70 active:scale-95"
                            >
                                {isGeneratingImage ? <Wand2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                                {isGeneratingImage ? 'Đang tạo...' : 'Tạo mô phỏng AI'}
                            </button>
                        </div>
                    </div>
                )}
                {processImage && (
                    <div className="absolute bottom-2 right-2 bg-black/50 text-white text-[9px] px-2 py-1 rounded backdrop-blur-sm">
                        Generated by Gemini
                    </div>
                )}
            </div>
         </div>

         <div ref={mergeRefs(aiChatRef, aiSectionRef)} className={`bg-gradient-to-br from-indigo-50 to-blue-50 rounded-2xl p-5 mb-8 border border-blue-100 shadow-inner scroll-mt-24 transition-all duration-1000 ${isAiSectionVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
             <div className="flex items-center gap-3 mb-4">
                 <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-2xl border border-blue-100">🐻</div>
                 <div>
                     <h3 className="font-bold text-blue-900 text-sm">Hỏi trợ lý AI</h3>
                     <p className="text-[10px] text-blue-600">Thắc mắc về {service.name}?</p>
                 </div>
             </div>
             <div className="bg-white/60 backdrop-blur-sm rounded-xl p-3 h-48 overflow-y-auto mb-3 border border-white/50 space-y-3 shadow-inner">
                 {chatMessages.length === 0 && (
                     <p className="text-gray-400 text-xs text-center italic mt-10">Hãy đặt câu hỏi, ví dụ: "Giặt có lâu không?"</p>
                 )}
                 {chatMessages.map(msg => (
                     <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                         <div className={`max-w-[85%] p-2.5 rounded-2xl text-xs leading-relaxed ${
                             msg.role === 'user' 
                             ? 'bg-blue-600 text-white rounded-br-none' 
                             : 'bg-gradient-to-br from-sky-50 to-blue-50 border border-blue-200 text-blue-900 rounded-bl-none shadow-sm'
                         }`}>
                             {msg.text}
                         </div>
                     </div>
                 ))}
                 {isChatLoading && (
                    <div className="flex justify-start items-center gap-2 animate-fade-in">
                        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-sm">🐻</div>
                        <div className="bg-white px-3 py-2 rounded-xl rounded-bl-none border border-gray-100 shadow-sm flex items-center gap-2">
                            <span className="text-[10px] text-gray-500 font-medium">AI đang suy nghĩ...</span>
                            <div className="flex gap-1">
                                <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                <div className="w-1 h-1 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                            </div>
                        </div>
                    </div>
                 )}
             </div>
             <div className="flex gap-2 overflow-x-auto no-scrollbar mb-3">
                {['Giá bao nhiêu?', 'Bao lâu thì khô?', 'Có bị phai màu?', 'Đặt lịch sáng mai'].map((q, i) => (
                    <button key={i} onClick={() => handleSendChat(q)} className="whitespace-nowrap px-3 py-1.5 bg-white text-blue-600 text-[10px] font-bold rounded-full border border-blue-100 shadow-sm hover:bg-blue-50 active:scale-95 transition-all opacity-0 animate-fade-in" style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'forwards' }}>
                        {q}
                    </button>
                ))}
             </div>
             <div className="flex gap-2">
                 <input 
                    type="text" 
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Nhập câu hỏi..."
                    className="flex-1 bg-white border border-blue-100 rounded-full px-4 py-2 text-xs focus:ring-2 focus:ring-blue-400 outline-none shadow-sm"
                 />
                 <button onClick={() => handleSendChat()} disabled={isChatLoading} className="w-9 h-9 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-md active:scale-90 transition-transform">
                     <Send className="w-4 h-4" />
                 </button>
             </div>
         </div>
         
         <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-center mb-8">
             <h3 className="font-bold text-gray-800 text-lg mb-1">Sẵn sàng làm sạch?</h3>
             <p className="text-gray-500 text-xs mb-4">Cam kết chất lượng 5 sao cho căn hộ của bạn</p>
             <div className="flex flex-col gap-3">
                 <button onClick={handleBookNow} className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-blue-200 active:scale-[0.98] transition-transform flex items-center justify-center gap-2">
                     Đặt lịch {service.name} ngay <ArrowRight className="w-4 h-4" />
                 </button>
                 <button 
                    onClick={handleReserve} 
                    disabled={isReserving || reserveSuccess}
                    className={`w-full py-3 rounded-xl font-bold text-sm border-2 transition-all flex items-center justify-center gap-2 ${
                        reserveSuccess 
                        ? 'bg-green-50 border-green-500 text-green-700' 
                        : 'bg-white border-blue-100 text-blue-600 hover:bg-blue-50'
                    }`}
                 >
                    {isReserving ? <span className="animate-spin text-xl">◌</span> : 
                     reserveSuccess ? <><CheckCircle className="w-4 h-4" /> Đã giữ chỗ thành công!</> : 
                     <><CalendarPlus className="w-4 h-4" /> Giữ chỗ ưu tiên</>}
                 </button>
             </div>
         </div>

         <div ref={packagesRef} className="scroll-mt-24 mb-6">
            <h3 className="font-bold text-gray-800 mb-4 text-lg">Bảng giá chi tiết</h3>
            <div className="space-y-3">
                {service.packages.map((pkg, idx) => {
                    const isSelected = selectedPackageId === pkg.id;
                    const isPopular = pkg.isPopular;
                    return (
                        <div 
                            key={pkg.id}
                            onClick={() => setSelectedPackageId(pkg.id)}
                            className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all duration-300 animate-slide-up ${
                                isSelected 
                                ? 'border-blue-500 bg-blue-50 shadow-md scale-[1.01]' 
                                : 'border-gray-100 bg-white hover:border-blue-200'
                            } ${isPopular && !isSelected ? 'animate-pulse-glow-orange border-orange-200 bg-orange-50/30' : ''}`}
                            style={{ animationDelay: `${idx * 100}ms` }}
                        >
                            {isPopular && (
                                <div className="absolute -top-3 left-4 bg-gradient-to-r from-orange-500 to-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                                   <Sparkles className="w-3 h-3 animate-pulse" /> Phổ biến
                                </div>
                            )}
                            <div className="flex justify-between items-start mb-1">
                                <h4 className={`font-bold ${isSelected ? 'text-blue-700' : 'text-gray-800'}`}>{pkg.name}</h4>
                                {isSelected && <CheckCircle className="w-5 h-5 text-blue-600 fill-blue-100" />}
                            </div>
                            <p className="text-xs text-gray-500 mb-2">{pkg.description}</p>
                            <p className="text-blue-600 font-bold text-lg">{pkg.price.toLocaleString()}đ</p>
                        </div>
                    );
                })}
            </div>

            {selectedPackage && (
                <div className="mt-4 bg-gray-900 rounded-2xl p-5 text-white shadow-xl relative overflow-hidden animate-fade-in-up">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 opacity-20 rounded-full blur-3xl -mr-10 -mt-10"></div>
                    <div className="relative z-10">
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-1">Bạn đã chọn</p>
                        <h3 className="text-xl font-bold mb-1">{selectedPackage.name}</h3>
                        <p className="text-blue-300 text-sm mb-4">{selectedPackage.description}</p>
                        <div className="flex justify-between items-end border-t border-gray-700 pt-3">
                            <span className="text-xs text-gray-400">Tổng tạm tính</span>
                            <span className="text-2xl font-bold text-white">{selectedPackage.price.toLocaleString()}đ</span>
                        </div>
                    </div>
                </div>
            )}
            
            <button 
                onClick={() => setShowQuoteModal(true)}
                className="w-full mt-4 bg-gradient-to-r from-violet-600 to-purple-600 text-white p-3 rounded-xl font-bold text-sm shadow-lg hover:shadow-purple-500/30 active:scale-95 transition-all flex items-center justify-center gap-2"
            >
                <Calculator className="w-4 h-4" /> Nhận báo giá riêng từ AI
            </button>
         </div>
         
         <div className="mb-8">
             <h3 className="font-bold text-gray-800 mb-4 text-lg">Đội ngũ Chuyên Giang</h3>
             <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
                 {teamMembers.map((member, i) => (
                     <div 
                        key={member.id} 
                        onClick={() => setSelectedMemberId(member.id)}
                        className={`min-w-[120px] bg-white p-3 rounded-xl border transition-all cursor-pointer relative ${selectedMemberId === member.id ? 'border-blue-500 shadow-md bg-blue-50' : 'border-gray-100'}`}
                     >
                        <div className="w-14 h-14 mx-auto mb-2 relative">
                            <img src={member.avatar} alt={member.name} className="w-full h-full rounded-full object-cover border-2 border-white shadow-sm" />
                            <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white ${member.status === 'online' ? 'bg-green-500' : 'bg-gray-300'}`}>
                                {member.status === 'online' && <span className="absolute inset-0 rounded-full bg-green-500 animate-ping opacity-75"></span>}
                            </div>
                        </div>
                        <div className="text-center">
                            <h4 className="font-bold text-xs text-gray-800 truncate">{member.name}</h4>
                            <p className="text-[10px] text-gray-500 truncate">{member.role}</p>
                        </div>
                        {selectedMemberId === member.id && (
                            <div className="absolute top-2 right-2 bg-blue-500 text-white rounded-full p-0.5"><Check className="w-3 h-3" /></div>
                        )}
                     </div>
                 ))}
             </div>
         </div>

         <div ref={reviewsRef} className="scroll-mt-24 mb-6">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-800 text-lg">Đánh giá & Nhận xét</h3>
                <button onClick={() => setIsReviewing(!isReviewing)} className="text-blue-600 text-xs font-bold bg-blue-50 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors">Viết đánh giá</button>
            </div>
            {isReviewing && (
                <div className="bg-white p-4 rounded-2xl border border-gray-100 mb-4 animate-fade-in shadow-sm">
                    <p className="text-sm font-bold text-gray-700 mb-3">Bạn chấm mấy sao?</p>
                    <div className="mb-4">
                        <div className="flex justify-between items-center mb-2 px-2">
                            <span className="text-2xl font-bold text-amber-400 flex items-center gap-1">
                                {userRating} <Star className="w-5 h-5 fill-amber-400" />
                            </span>
                            <span className="text-xs font-medium text-gray-400">
                                {userRating === 5 ? 'Tuyệt vời!' : userRating >= 4 ? 'Rất tốt' : 'Tạm được'}
                            </span>
                        </div>
                        <input type="range" min="1" max="5" step="1" value={userRating} onChange={(e) => setUserRating(Number(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-amber-400" />
                    </div>
                    <textarea className="w-full bg-gray-50 rounded-xl p-3 text-sm border border-gray-200 outline-none focus:ring-2 focus:ring-blue-100 resize-none mb-3" rows={3} placeholder="Chia sẻ trải nghiệm của bạn..." value={userReview} onChange={(e) => setUserReview(e.target.value)}></textarea>
                    <div className="flex gap-2">
                        <button onClick={() => setIsReviewing(false)} className="flex-1 py-2 text-gray-500 text-sm font-bold bg-gray-100 rounded-xl">Hủy</button>
                        <button onClick={handleSubmitReview} disabled={isSubmittingReview || !userReview.trim()} className="flex-1 py-2 bg-blue-600 text-white text-sm font-bold rounded-xl shadow-lg shadow-blue-200 flex items-center justify-center gap-2">
                            {isSubmittingReview ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Gửi đánh giá'}
                        </button>
                    </div>
                </div>
            )}
            {showSuccess && (
                <div className="bg-green-50 text-green-700 p-4 rounded-2xl mb-4 flex items-center gap-3 animate-fade-in-up border border-green-100 shadow-sm">
                    <CheckCircle className="w-5 h-5 flex-shrink-0" />
                    <p className="text-sm font-medium">Cảm ơn bạn đã đánh giá dịch vụ!</p>
                </div>
            )}
            <div className="space-y-4">
                {reviews.map((review, idx) => (
                    <div 
                        key={idx} 
                        className={`bg-white p-4 rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-lg animate-slide-up ${
                            review.stars === 5 
                            ? 'border-amber-100 bg-gradient-to-r from-amber-50/30 to-white shadow-sm' 
                            : 'border-gray-50 shadow-sm'
                        }`}
                        style={{ animationDelay: `${idx * 100}ms` }}
                    >
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                                {review.avatar ? (
                                    <img src={review.avatar} alt={review.name} className="w-10 h-10 rounded-full object-cover border border-gray-100" />
                                ) : (
                                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-bold">
                                        {review.name.charAt(0)}
                                    </div>
                                )}
                                <div>
                                    <h4 className="font-bold text-sm text-gray-800">{review.name}</h4>
                                    <p className="text-[10px] text-gray-400">{review.time}</p>
                                </div>
                            </div>
                            {review.stars === 5 ? (
                                <div className="bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 border border-amber-200">
                                    <Crown className="w-3 h-3 fill-amber-500 text-amber-600" /> Tuyệt vời
                                </div>
                            ) : (
                                <div className="flex">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`w-3 h-3 ${i < review.stars ? 'fill-amber-400 text-amber-400' : 'text-gray-200'}`} />
                                    ))}
                                </div>
                            )}
                        </div>
                        <p className="text-sm text-gray-600 leading-relaxed pl-[52px]">{review.content}</p>
                    </div>
                ))}
            </div>
         </div>
         
         <div ref={priceDetailsRef} className="scroll-mt-24 bg-white rounded-2xl border border-gray-100 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.05)] overflow-hidden transition-all mb-8">
            <div className="bg-gradient-to-r from-gray-50 to-white p-4 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-gray-800 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-blue-500" /> Chi tiết giá dịch vụ
                </h3>
                <div className="bg-blue-50 text-blue-600 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Verified
                </div>
            </div>
            <div className="p-5 space-y-4">
                 <div className="flex justify-between items-center text-sm">
                     <span className="text-gray-500">Giá gói cơ bản</span>
                     <span className="font-bold text-gray-800">{selectedPackage?.price.toLocaleString()}đ</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                     <span className="text-gray-500 flex items-center gap-1"><Zap className="w-3 h-3" /> Phí dịch vụ & Thiết bị</span>
                     <span className="font-bold text-green-600">Miễn phí</span>
                 </div>
                 <div className="flex justify-between items-center text-sm">
                     <span className="text-gray-500 flex items-center gap-1"><Truck className="w-3 h-3" /> Phí di chuyển (&lt;5km)</span>
                     <span className="font-bold text-green-600">0đ</span>
                 </div>
                 <div className="border-t border-dashed border-gray-200 pt-3 mt-2">
                     <p className="text-[10px] text-gray-400 italic mb-1">* Giá chưa bao gồm VAT (8%) nếu xuất hóa đơn.</p>
                     <p className="text-[10px] text-gray-400 italic">* Phụ thu ngoài giờ hành chính (sau 18h): +10%.</p>
                 </div>
            </div>
         </div>

         {/* Related Services Carousel */}
         <div className="mb-8">
             <h3 className="font-bold text-gray-800 mb-4 text-lg">Dịch vụ bạn có thể quan tâm</h3>
             <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
                 {relatedServices.map((relService) => (
                     <div 
                        key={relService.id}
                        onClick={() => onSelectService(relService)}
                        className="min-w-[160px] bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-all active:scale-95"
                     >
                        <div className="h-24 bg-gray-100">
                             <img src={relService.image} className="w-full h-full object-cover" loading="lazy" />
                        </div>
                        <div className="p-3">
                            <h4 className="font-bold text-xs text-gray-800 truncate mb-1">{relService.name}</h4>
                            <p className="text-[10px] text-blue-600 font-bold">Từ {relService.priceStart.toLocaleString()}đ</p>
                        </div>
                     </div>
                 ))}
             </div>
         </div>
      </div>

      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-100 px-4 py-3 flex items-center gap-3 z-40 pb-8 shadow-[0_-5px_20px_rgba(0,0,0,0.05)] max-w-[430px] mx-auto right-0">
          <div className="flex gap-2 shrink-0">
             <a href="tel:0368405694" className="w-11 h-11 bg-green-500 hover:bg-green-600 rounded-xl flex items-center justify-center text-white shadow-md active:scale-90 transition-transform">
                <Phone className="w-5 h-5" />
             </a>
             <a href="https://zalo.me/0368405694" target="_blank" rel="noreferrer" className="w-11 h-11 bg-blue-500 hover:bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-md active:scale-90 transition-transform">
                <MessageSquareText className="w-5 h-5" />
             </a>
          </div>
          <button 
             onClick={handleReserve}
             disabled={isReserving || reserveSuccess}
             className={`w-11 h-11 rounded-xl flex items-center justify-center border transition-all active:scale-90 shrink-0 ${reserveSuccess ? 'bg-green-50 border-green-500 text-green-600' : 'bg-white border-blue-200 text-blue-600'}`}
          >
             {isReserving ? <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div> : 
              reserveSuccess ? <CheckCircle className="w-5 h-5" /> : 
              <CalendarPlus className="w-5 h-5" />}
          </button>
          <button 
            onClick={handleBookNow}
            className={`flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white font-bold h-11 rounded-xl shadow-lg shadow-blue-200 hover:shadow-blue-300 transition-all active:scale-[0.98] active:shadow-none flex items-center justify-between px-4 ${shakeBookNow ? 'animate-pulse-action' : ''}`}
            onMouseEnter={() => setShakeBookNow(false)}
            onTouchStart={() => setShakeBookNow(false)}
          >
            <span className="text-xs font-normal opacity-90">Đặt ngay</span>
            <span className="text-sm">{selectedPackage ? selectedPackage.price.toLocaleString() : service.priceStart.toLocaleString()}đ</span>
          </button>
      </div>

      {showBookingConfirmation && selectedPackage && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setShowBookingConfirmation(false)}>
              <div className="bg-white rounded-3xl p-6 w-full max-w-sm shadow-2xl animate-fade-in-up" onClick={(e) => e.stopPropagation()}>
                  <h3 className="text-xl font-bold text-gray-800 mb-4 text-center">Xác nhận đặt lịch</h3>
                  <div className="bg-blue-50 p-4 rounded-2xl mb-6 border border-blue-100">
                      <div className="flex justify-between mb-2">
                          <span className="text-gray-500 text-sm">Dịch vụ</span>
                          <span className="font-bold text-gray-800 text-sm text-right">{service.name}</span>
                      </div>
                      <div className="flex justify-between mb-2">
                          <span className="text-gray-500 text-sm">Gói</span>
                          <span className="font-bold text-gray-800 text-sm text-right">{selectedPackage.name}</span>
                      </div>
                      <div className="border-t border-blue-200 my-2 pt-2 flex justify-between">
                          <span className="text-gray-500 text-sm">Tổng tiền</span>
                          <span className="font-bold text-blue-600 text-lg">{selectedPackage.price.toLocaleString()}đ</span>
                      </div>
                  </div>
                  <div className="flex gap-3">
                      <button onClick={() => setShowBookingConfirmation(false)} className="flex-1 py-3 bg-gray-100 font-bold text-gray-600 rounded-xl hover:bg-gray-200 transition-colors">Hủy bỏ</button>
                      <button onClick={handleConfirmBooking} className="flex-1 py-3 bg-blue-600 font-bold text-white rounded-xl shadow-lg hover:bg-blue-700 transition-colors">Xác nhận</button>
                  </div>
              </div>
          </div>
      )}

      {showQuoteModal && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
              <div className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-fade-in-up">
                  <div className="bg-gradient-to-r from-violet-600 to-purple-600 p-5 text-white">
                      <h3 className="font-bold text-lg flex items-center gap-2"><Calculator className="w-5 h-5" /> Báo giá thông minh</h3>
                      <p className="text-purple-100 text-xs mt-1">AI sẽ phân tích và đưa ra giá tốt nhất</p>
                  </div>
                  <div className="p-6">
                      {!quoteResult ? (
                          <div className="space-y-4">
                              <div>
                                  <label className="text-xs font-bold text-gray-500 uppercase">Chất liệu</label>
                                  <input type="text" value={quoteForm.material} onChange={e => setQuoteForm({...quoteForm, material: e.target.value})} className="w-full border-b border-gray-200 py-2 outline-none focus:border-purple-500 transition-colors" placeholder="Vd: Da bò Ý, Nỉ Hàn Quốc..." />
                              </div>
                              <div>
                                  <label className="text-xs font-bold text-gray-500 uppercase">Kích thước</label>
                                  <input type="text" value={quoteForm.size} onChange={e => setQuoteForm({...quoteForm, size: e.target.value})} className="w-full border-b border-gray-200 py-2 outline-none focus:border-purple-500 transition-colors" placeholder="Vd: 2m x 1.6m" />
                              </div>
                              <div>
                                  <label className="text-xs font-bold text-gray-500 uppercase">Tình trạng (Tùy chọn)</label>
                                  <input type="text" value={quoteForm.condition} onChange={e => setQuoteForm({...quoteForm, condition: e.target.value})} className="w-full border-b border-gray-200 py-2 outline-none focus:border-purple-500 transition-colors" placeholder="Vd: Bị mốc nhẹ, vết mực..." />
                              </div>
                              <button 
                                onClick={handleGetQuote} 
                                disabled={isQuoting || !quoteForm.material}
                                className="w-full bg-purple-600 text-white font-bold py-3 rounded-xl shadow-md mt-4 flex items-center justify-center gap-2"
                              >
                                {isQuoting ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Tính toán giá'}
                              </button>
                          </div>
                      ) : (
                          <div className="animate-fade-in">
                              <div className="bg-purple-50 p-4 rounded-xl border border-purple-100 text-sm text-gray-800 leading-relaxed mb-4 whitespace-pre-wrap font-medium">
                                  {quoteResult}
                              </div>
                              <div className="flex gap-3">
                                  <button onClick={() => {setQuoteResult(''); setShowQuoteModal(false)}} className="flex-1 py-3 text-gray-500 font-bold bg-gray-100 rounded-xl">Đóng</button>
                                  <button onClick={() => {onBook(); setShowQuoteModal(false)}} className="flex-1 py-3 bg-purple-600 text-white font-bold rounded-xl shadow-lg">Đặt theo giá này</button>
                              </div>
                          </div>
                      )}
                  </div>
              </div>
          </div>
      )}

      {showImageModal && (
          <div className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-xl flex items-center justify-center animate-fade-in" onClick={() => setShowImageModal(false)}>
               <div className="absolute inset-0 z-0 opacity-30 blur-3xl scale-150 animate-pulse-action pointer-events-none">
                    <img src={service.image} className="w-full h-full object-cover" />
               </div>
               <button className="absolute top-6 right-6 p-2 bg-white/10 rounded-full text-white hover:bg-white/20 z-20">
                   <X className="w-6 h-6" />
               </button>
               <img 
                 src={service.image} 
                 className="max-w-full max-h-screen object-contain p-4 relative z-10 shadow-2xl" 
                 onClick={(e) => e.stopPropagation()} 
               />
          </div>
      )}

      {showBookingReminder && (
          <div className="fixed bottom-24 right-4 left-4 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-2xl border border-blue-100 z-30 animate-fade-in-up flex items-center gap-4">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center shrink-0 animate-bounce">
                  <Clock className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                  <h4 className="font-bold text-gray-800 text-sm">Ưu đãi sắp hết hạn!</h4>
                  <p className="text-[10px] text-gray-500">Đừng bỏ lỡ lịch trống tốt nhất hôm nay.</p>
                  <div className="w-full bg-gray-200 h-1 rounded-full mt-2 overflow-hidden">
                      <div className="bg-orange-500 h-full animate-[shimmer_15s_linear_forwards] w-full origin-left transform"></div>
                  </div>
              </div>
              <button onClick={() => { handleBookNow(); setShowBookingReminder(false); }} className="bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-sm active:scale-95">Đặt ngay</button>
              <button onClick={() => setShowBookingReminder(false)} className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow border border-gray-100"><X className="w-3 h-3" /></button>
          </div>
      )}

      {showShareToast && (
          <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs py-2 px-4 rounded-full shadow-lg z-[80] animate-fade-in-up flex items-center gap-2">
              <CheckCircle className="w-3 h-3 text-green-400" /> Đã sao chép liên kết!
          </div>
      )}
      
      {showQuickNav && (
        <>
            <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[45]" onClick={() => setShowQuickNav(false)}></div>
            <div className="fixed top-0 right-0 h-full w-64 bg-white/95 backdrop-blur-xl shadow-2xl z-[50] p-6 pt-20 animate-slide-in-right flex flex-col gap-2 border-l border-white/50">
                <h3 className="text-lg font-bold text-gray-800 mb-4 px-2 border-b border-gray-100 pb-2">Mục lục</h3>
                {[
                    { label: 'Giới thiệu', icon: Info, ref: descriptionRef },
                    { label: 'Công nghệ', icon: Zap, ref: techRef },
                    { label: 'Quy trình', icon: Sparkles, ref: processRef },
                    { label: 'Hỏi AI', icon: Bot, ref: aiChatRef },
                    { label: 'Bảng giá', icon: ShoppingBag, ref: packagesRef },
                    { label: 'Đánh giá', icon: Star, ref: reviewsRef },
                    { label: 'Chi tiết phí', icon: FileText, ref: priceDetailsRef },
                ].map((item, idx) => (
                    <button 
                        key={idx}
                        onClick={() => scrollToSection(item.ref)}
                        className="flex items-center gap-3 p-3 rounded-xl hover:bg-blue-50 text-gray-600 hover:text-blue-600 font-medium transition-colors text-left"
                    >
                        <item.icon className="w-5 h-5" /> {item.label}
                    </button>
                ))}
                <button onClick={() => setShowQuickNav(false)} className="mt-auto flex items-center gap-2 text-gray-400 text-sm justify-center p-4 hover:text-gray-600">
                    <X className="w-4 h-4" /> Đóng menu
                </button>
            </div>
        </>
      )}
    </div>
  );
};
