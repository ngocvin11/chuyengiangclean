
import React, { useState, useEffect, useRef } from 'react';
import { ServiceItem, PricingPackage, ChatMessage, ServiceType } from '../types';
import { ChevronLeft, Star, Clock, ShieldCheck, Sparkles, CheckCircle, X, MessageSquareText, ShoppingBag, Share2, Wand2, Crown, FileText, Info, Calculator, Bot, ArrowRight, Send, List, Palette, Cpu, CloudFog, Leaf, Zap, Check, CalendarPlus, Phone, Truck, ClipboardList, Target, Waves, Wind, Droplets, Award, Camera, LayoutGrid, FileSearch, Users, MapPin, Calendar, WifiOff, CalendarCheck, Menu, ScanEye, Upload } from 'lucide-react';
import { generateImage, sendMessageToGemini, analyzeImageWithGemini } from '../services/geminiService';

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
  const [activeTab, setActiveTab] = useState<'packages' | 'info' | 'consult'>('packages');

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
  
  // Image Diagnosis State
  const [diagnosisResult, setDiagnosisResult] = useState<string | null>(null);
  const [recommendedPackageId, setRecommendedPackageId] = useState<string | null>(null);
  const [isDiagnosing, setIsDiagnosing] = useState(false);

  // Inline Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Booking Reminder State
  const [showBookingReminder, setShowBookingReminder] = useState(false);

  // Header Animation State
  const [shakeHeader, setShakeHeader] = useState(false);
  
  // Parallax Scroll State
  const [scrollY, setScrollY] = useState(0);

  // Color Preview State
  const [selectedColor, setSelectedColor] = useState<ColorOption | null>(null);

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
  const [showOfflineActionAlert, setShowOfflineActionAlert] = useState(false);

  // AI Image Gen
  const [processImage, setProcessImage] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [shakeImage, setShakeImage] = useState(false);
  
  // Inline Booking State
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState<string>('08:00');
  const [quickAddress, setQuickAddress] = useState('Toà S2.05, Vinhomes Ocean Park');

  // Quick Nav State
  const [showQuickNav, setShowQuickNav] = useState(false);
  
  // Section Refs
  const packagesRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const processRef = useRef<HTMLDivElement>(null);
  const aiChatRef = useRef<HTMLDivElement>(null);
  const reviewsRef = useRef<HTMLDivElement>(null);

  // Reviews Data
  const [reviews, setReviews] = useState<Review[]>([
    { name: 'Chị Lan - R2 Royal City', stars: 5, time: '2 giờ trước', content: 'Dịch vụ rất chuyên nghiệp, nhân viên lễ phép. Sofa sạch như mới!', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100' },
    { name: 'Anh Hùng - Ciputra', stars: 5, time: '1 ngày trước', content: 'Mình thích nhất là công nghệ hơi nước nóng, cảm giác rất an toàn cho bé.', avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=100' },
    { name: 'Chị Mai - Ecopark', stars: 4, time: '3 ngày trước', content: 'Đến đúng giờ, làm việc gọn gàng. Sẽ ủng hộ lần sau.' }
  ]);
  
  // Process Steps Data
  const processSteps = [
    { icon: ClipboardList, title: 'Khảo sát', desc: 'Đánh giá chất liệu' },
    { icon: CloudFog, title: 'Phun hơi', desc: 'Diệt khuẩn 99%' },
    { icon: Target, title: 'Tẩy điểm', desc: 'Xử lý vết bẩn' },
    { icon: Waves, title: 'Hút sâu', desc: 'Loại bỏ bụi bẩn' },
    { icon: Wind, title: 'Sấy khô', desc: 'Phủ Nano bạc' },
  ];
  
  // Helpers for Dates
  const getNextDays = () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        days.push(d);
    }
    return days;
  };

  const timeSlots = ['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

  if (!service) return null;

  const colorOptions: ColorOption[] = [
    { id: 'c1', name: 'Nguyên bản', hex: 'transparent', class: '' },
    { id: 'c2', name: 'Xám Ghi', hex: '#6b7280', class: 'mix-blend-luminosity' },
    { id: 'c3', name: 'Kem Be', hex: '#f5f5dc', class: 'mix-blend-multiply opacity-50' },
    { id: 'c4', name: 'Xanh Navy', hex: '#1e3a8a', class: 'mix-blend-overlay' },
    { id: 'c5', name: 'Nâu Đất', hex: '#78350f', class: 'mix-blend-multiply opacity-60' }
  ];

  const teamMembers = [
    { id: 't1', name: 'Giang Văn Chuyên', role: 'Founder & CEO', avatar: 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&q=80&w=100', status: 'online', experience: '12 năm kinh nghiệm', bio: 'Chuyên gia hàng đầu về công nghệ làm sạch Low-Moisture.' },
    { id: 't2', name: 'Lê Thị C', role: 'Chuyên viên', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100', status: 'busy', experience: '5 năm kinh nghiệm', bio: 'Kỹ thuật viên xuất sắc năm 2024.' },
    { id: 't3', name: 'Phạm Văn D', role: 'Kỹ thuật viên', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100', status: 'online', experience: '3 năm kinh nghiệm', bio: 'Chuyên vận hành máy hơi nước nóng.' }
  ];

  const selectedMember = teamMembers.find(m => m.id === selectedMemberId) || teamMembers[0];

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
    const handleScroll = () => {
        setScrollY(window.scrollY);
    };
  }, []);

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

  // Auto scroll to bottom of chat
  useEffect(() => {
    if (activeTab === 'consult' && chatEndRef.current) {
        chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatLoading, activeTab]);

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

  const handleQuickNav = (targetTab: 'packages' | 'info' | 'consult', ref: React.RefObject<HTMLDivElement>) => {
      setActiveTab(targetTab);
      setShowQuickNav(false);
      setTimeout(() => {
          if (ref.current) {
              ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
      }, 100);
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

    const history = chatMessages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
    }));

    const response = await sendMessageToGemini(context, history);
    
    const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: response, timestamp: new Date() };
    setChatMessages(prev => [...prev, aiMsg]);
    setIsChatLoading(false);
  };

  // Dedicated Package Diagnosis
  const handleDiagnosisUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (isOffline) {
        setShowOfflineActionAlert(true);
        setTimeout(() => setShowOfflineActionAlert(false), 4000);
        return;
      }

      setIsDiagnosing(true);
      
      const reader = new FileReader();
      reader.onloadend = async () => {
          const base64 = reader.result as string;
          
          const packagesList = service.packages.map(p => `[${p.id}]: ${p.name}`).join(', ');
          const prompt = `
            Analyze this image for the service: "${service.name}".
            1. Identify material (leather, fabric, velvet, etc). 
            2. Identify stain condition. 
            3. CRITICAL: Recommend the SINGLE best matching package ID from this list: ${packagesList}. 
            Format the output strictly as: "PACKAGE_ID: [id]". Followed by a short 1-sentence reason.
          `;

          const result = await analyzeImageWithGemini(base64, prompt);
          const responseText = result || "Không thể phân tích ảnh.";
          
          // Parse for Package ID
          const match = responseText.match(/PACKAGE_ID:\s*\[?([a-zA-Z0-9_-]+)\]?/);
          if (match && match[1]) {
             const foundId = match[1];
             if (service.packages.some(p => p.id === foundId)) {
                 setRecommendedPackageId(foundId);
                 setSelectedPackageId(foundId);
             }
          }
          
          // Remove ID from display text for cleaner UI
          const displayText = responseText.replace(/PACKAGE_ID:\s*\[?[a-zA-Z0-9_-]+\]?/, "").trim();
          setDiagnosisResult(displayText);
          setIsDiagnosing(false);
      };
      reader.readAsDataURL(file);
  };
  
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (isOffline) {
          setShowOfflineActionAlert(true);
          setTimeout(() => setShowOfflineActionAlert(false), 4000);
          return;
      }
      
      const reader = new FileReader();
      reader.onloadend = async () => {
          const base64 = reader.result as string;
          const userMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: '📷 Đã gửi ảnh để phân tích...', timestamp: new Date() };
          setChatMessages(prev => [...prev, userMsg]);
          setIsChatLoading(true);
          
          const prompt = `Analyze this image in the context of cleaning service: ${service.name}. What material is this and how should I clean it?`;
          const result = await analyzeImageWithGemini(base64, prompt);
          const responseText = result || "Không thể phân tích ảnh.";

          const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'model', text: responseText, timestamp: new Date() };
          setChatMessages(prev => [...prev, aiMsg]);
          setIsChatLoading(false);
      };
      reader.readAsDataURL(file);
  };

  const handleGenerateProcessImage = async () => {
    if (isOffline) {
        setShowOfflineActionAlert(true);
        setTimeout(() => setShowOfflineActionAlert(false), 4000);
        return;
    }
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
    if (isOffline) {
        setShowOfflineActionAlert(true);
        setTimeout(() => setShowOfflineActionAlert(false), 4000);
        return;
    }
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
      if (isOffline) {
        setShowOfflineActionAlert(true);
        setTimeout(() => setShowOfflineActionAlert(false), 4000);
        return;
      }
      setShowBookingConfirmation(true);
  };
  
  const handleConfirmBooking = () => {
      const pkg = service.packages.find(p => p.id === selectedPackageId);
      setShowBookingConfirmation(false);
      onBook(pkg);
  };

  const selectedPackage = service.packages.find(p => p.id === selectedPackageId);
  const relatedServices = allServices.filter(s => s.id !== service.id).slice(0, 4);

  // Chat Suggestion Chips
  const quickQuestions = ["Quy trình bao lâu?", "Có an toàn cho bé?", "Giá đã gồm VAT?", "Đặt lịch cuối tuần?"];

  return (
    <div className="bg-slate-50 h-full flex flex-col font-sans overflow-hidden">
      <style>{`
        @keyframes scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-scroll-infinite {
          animation: scroll 25s linear infinite;
        }
      `}</style>

      {/* COMPACT HEADER (35% Height) */}
      <div 
        className="relative h-[35dvh] shrink-0 group cursor-pointer overflow-hidden z-10"
        onClick={() => setShowImageModal(true)}
      >
        <img 
          src={`${service.image}&fm=webp&q=75`}
          alt={service.name} 
          fetchPriority="high"
          className={`w-full h-full object-cover transition-transform duration-100 ease-out will-change-transform ${shakeHeader ? 'animate-shake-subtle' : ''}`}
          style={{ transform: `translateY(${scrollY * 0.4}px) scale(1.05)` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
        
        {/* Header Controls */}
        <div className="absolute top-0 left-0 right-0 p-4 pt-12 flex justify-between items-start z-20">
          <button 
             onClick={(e) => { e.stopPropagation(); onBack(); }}
             className="w-10 h-10 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center text-white hover:bg-white/30 active:scale-95 transition-all"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          
          <div className="flex gap-2">
            <button 
                onClick={(e) => { e.stopPropagation(); onChat(); }}
                className="bg-white/20 backdrop-blur-xl px-3 py-2 rounded-full text-white text-xs font-bold flex items-center gap-2 hover:bg-white/30 active:scale-95 transition-all border border-white/10"
            >
                <MessageSquareText className="w-4 h-4" />
                AI Chat
            </button>
            <button 
                onClick={(e) => { e.stopPropagation(); setShowQuickNav(true); }}
                className="w-10 h-10 bg-white/20 backdrop-blur-xl rounded-full flex items-center justify-center text-white hover:bg-white/30 active:scale-95 transition-all"
            >
                <List className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Service Title Overlay */}
        <div className="absolute bottom-6 left-5 right-5 text-white z-20 animate-slide-up">
            <div className="flex gap-2 mb-2">
                <span className="bg-blue-600/90 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                    <Crown className="w-3 h-3 text-yellow-400" /> Premium
                </span>
                <span className="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 border border-white/20">
                    <Clock className="w-3 h-3" /> {service.duration || '60p'}
                </span>
            </div>
            <h1 className="text-3xl font-bold leading-tight mb-1 shadow-sm">{service.name}</h1>
            <div className="flex items-center gap-2 text-sm text-white/90">
                <div className="flex items-center text-yellow-400">
                    <Star className="w-4 h-4 fill-current" />
                    <span className="ml-1 font-bold">{service.rating || '4.9'}</span>
                </div>
                <span className="w-1 h-1 bg-white/50 rounded-full"></span>
                <span>{service.ratingCount || '100+'} đánh giá</span>
            </div>
        </div>
      </div>

      {/* TABS NAVIGATION */}
      <div className="bg-white border-b border-gray-100 flex sticky top-0 z-40 shadow-sm shrink-0">
          {[
              { id: 'packages', label: 'Gói & Giá', icon: ShoppingBag },
              { id: 'info', label: 'Thông tin', icon: Info },
              { id: 'consult', label: 'Tư vấn', icon: MessageSquareText },
          ].map((tab) => (
              <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-all ${
                      activeTab === tab.id 
                          ? 'border-blue-600 text-blue-600' 
                          : 'border-transparent text-gray-400 hover:text-gray-600'
                  }`}
              >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
              </button>
          ))}
      </div>

      {/* SCROLLABLE CONTENT AREA */}
      <div 
        className="flex-1 overflow-y-auto bg-slate-50 relative scroll-smooth pb-32" 
        onScroll={(e) => setScrollY(e.currentTarget.scrollTop)}
      >
         
         {/* TAB: PACKAGES */}
         {activeTab === 'packages' && (
             <div className="p-5 space-y-6 animate-fade-in" ref={packagesRef}>
                 {/* AI Smart Diagnosis Card */}
                 <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-5 text-white shadow-lg relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                     <div className="relative z-10">
                        <div className="flex justify-between items-start mb-2">
                             <div>
                                 <h3 className="font-bold text-base flex items-center gap-2">
                                     <ScanEye className="w-5 h-5" /> Chẩn đoán thông minh
                                 </h3>
                                 <p className="text-xs text-indigo-100 mt-1 opacity-90">
                                     Tải ảnh {service.name.toLowerCase()} lên để AI phân tích & đề xuất gói phù hợp nhất.
                                 </p>
                             </div>
                             <button className="bg-white/20 p-2 rounded-full hover:bg-white/30 transition-colors relative">
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="absolute inset-0 opacity-0 cursor-pointer z-20"
                                    onChange={handleDiagnosisUpload}
                                    disabled={isDiagnosing}
                                />
                                {isDiagnosing ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <Camera className="w-5 h-5" />}
                             </button>
                        </div>
                        
                        {diagnosisResult && (
                             <div className="mt-3 bg-black/20 backdrop-blur-sm p-3 rounded-xl border border-white/10 animate-fade-in-up">
                                 <p className="text-xs font-medium leading-relaxed mb-2">{diagnosisResult}</p>
                                 <div className="flex items-center gap-1 text-[10px] font-bold bg-white/20 w-fit px-2 py-0.5 rounded-full">
                                     <CheckCircle className="w-3 h-3" /> Đã chọn gói đề xuất
                                 </div>
                             </div>
                        )}
                        {!diagnosisResult && !isDiagnosing && (
                             <button className="mt-3 w-full bg-white text-indigo-600 text-xs font-bold py-2.5 rounded-xl shadow-sm hover:bg-indigo-50 transition-colors active:scale-95 flex items-center justify-center gap-2 relative">
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="absolute inset-0 opacity-0 cursor-pointer z-20"
                                    onChange={handleDiagnosisUpload}
                                />
                                <Upload className="w-4 h-4" /> Tải ảnh lên ngay
                             </button>
                        )}
                     </div>
                 </div>

                 {/* Color Preview */}
                 {['sofa', 'curtain', 'bedding', 'car_seat'].includes(service.icon) && (
                    <div>
                        <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                            <Palette className="w-4 h-4 text-blue-600" /> Xem trước màu sắc
                        </h3>
                        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
                             <div className="h-40 rounded-xl bg-gray-100 mb-4 overflow-hidden relative">
                                 <img src={service.image} className="w-full h-full object-cover" />
                                 <div 
                                    className={`absolute inset-0 mix-blend-multiply transition-colors duration-500`}
                                    style={{ backgroundColor: selectedColor?.hex || 'transparent' }}
                                 ></div>
                                 <div className={`absolute inset-0 ${selectedColor?.class}`}></div>
                             </div>
                             <div className="flex gap-3 overflow-x-auto pb-2 snap-x">
                                 {colorOptions.map(color => (
                                     <button
                                        key={color.id}
                                        onClick={() => setSelectedColor(color)}
                                        className={`shrink-0 snap-center flex flex-col items-center gap-2 p-2 rounded-xl border-2 transition-all ${selectedColor?.id === color.id ? 'border-blue-500 bg-blue-50' : 'border-transparent hover:bg-gray-50'}`}
                                     >
                                         <div className="w-8 h-8 rounded-full border border-gray-200 shadow-sm" style={{ backgroundColor: color.hex === 'transparent' ? 'white' : color.hex }}>
                                             {color.hex === 'transparent' && <div className="w-full h-full flex items-center justify-center text-[8px] text-gray-400">Gốc</div>}
                                         </div>
                                         <span className="text-[10px] font-bold text-gray-600">{color.name}</span>
                                     </button>
                                 ))}
                             </div>
                        </div>
                    </div>
                 )}

                 {/* Package List */}
                 <div>
                     <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2">
                         <ShoppingBag className="w-4 h-4 text-blue-600" /> Chọn gói dịch vụ
                     </h3>
                     <div className="space-y-3">
                        {service.packages.map((pkg, idx) => {
                           const isSelected = pkg.id === selectedPackageId;
                           return (
                               <div 
                                   key={pkg.id}
                                   onClick={() => setSelectedPackageId(pkg.id)}
                                   className={`relative rounded-2xl p-4 border-2 transition-all cursor-pointer shadow-sm active:scale-[0.98] animate-fade-in-up ${
                                       isSelected 
                                           ? 'bg-blue-50 border-blue-600 shadow-md ring-1 ring-blue-200' 
                                           : 'bg-white border-transparent hover:border-gray-200'
                                   } ${pkg.isPopular && !isSelected ? 'animate-pulse-glow-orange border-orange-200 bg-orange-50/30' : ''}`}
                                   style={{ animationDelay: `${idx * 100}ms` }}
                               >
                                   {pkg.isPopular && (
                                       <div className="absolute -top-3 right-4 bg-gradient-to-r from-orange-500 to-red-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1 z-10">
                                           <Sparkles className="w-3 h-3 animate-pulse" /> Phổ biến
                                       </div>
                                   )}
                                   {pkg.id === recommendedPackageId && (
                                       <div className="absolute -top-3 left-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1 z-10">
                                           <Bot className="w-3 h-3" /> AI Đề Xuất
                                       </div>
                                   )}
                                   <div className="flex justify-between items-start">
                                       <div className="flex-1 pr-4">
                                           <div className="flex items-center gap-2 mb-1">
                                               <h4 className={`font-bold text-sm ${isSelected ? 'text-blue-700' : 'text-gray-800'}`}>{pkg.name}</h4>
                                           </div>
                                           <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">{pkg.description}</p>
                                       </div>
                                       <div className="text-right">
                                           <span className={`block font-bold text-lg ${isSelected ? 'text-blue-700' : 'text-gray-800'}`}>{pkg.price.toLocaleString()}đ</span>
                                           {isSelected && <CheckCircle className="w-5 h-5 text-blue-600 ml-auto mt-1 animate-pop-in" />}
                                       </div>
                                   </div>
                               </div>
                           );
                        })}
                     </div>
                 </div>
                 
                 {/* Selected Package Summary Card */}
                 {selectedPackage && (
                    <div className="mt-4 bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-5 text-white shadow-[0_20px_50px_-12px_rgba(15,23,42,0.5)] relative overflow-hidden animate-fade-in-up border border-slate-700/50">
                        {/* Decorative blurs */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
                        <div className="absolute bottom-0 left-0 w-24 h-24 bg-purple-500/20 rounded-full blur-3xl -ml-10 -mb-10 pointer-events-none"></div>
                        
                        <div className="relative z-10">
                            <div className="flex items-center gap-2 mb-2 text-blue-300 text-xs font-bold uppercase tracking-wider">
                                <Award className="w-4 h-4" /> Đã chọn
                            </div>
                            <h3 className="text-xl font-bold mb-1">{selectedPackage.name}</h3>
                            <p className="text-slate-300 text-sm mb-5 leading-relaxed bg-white/5 p-3 rounded-xl border border-white/5 backdrop-blur-sm">
                                {selectedPackage.description}
                            </p>
                            
                            <div className="flex justify-between items-end pt-2 border-t border-white/10">
                                <div className="flex flex-col">
                                    <span className="text-xs text-slate-400 mb-0.5">Tạm tính</span>
                                    <span className="text-2xl font-bold text-white tracking-tight">{selectedPackage.price.toLocaleString()}đ</span>
                                </div>
                                <div className="text-right">
                                     <span className="text-xs text-slate-400 block mb-0.5">Thời gian</span>
                                     <span className="text-sm font-bold flex items-center gap-1 justify-end"><Clock className="w-3 h-3" /> {service.duration || '60p'}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                 )}
                 
                 {/* Inline Scheduling */}
                 <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
                     <h3 className="text-sm font-bold text-gray-800 mb-3 flex items-center gap-2"><Calendar className="w-4 h-4 text-blue-600" /> Chọn lịch làm việc</h3>
                     <div className="flex gap-2 overflow-x-auto pb-4 snap-x no-scrollbar">
                         {getNextDays().map((d, i) => (
                             <button 
                                key={i} 
                                onClick={() => setSelectedDate(d)}
                                className={`snap-center shrink-0 min-w-[70px] flex flex-col items-center p-2 rounded-xl border transition-all ${
                                    d.getDate() === selectedDate.getDate() ? 'bg-blue-600 text-white border-blue-600 shadow-md' : 'bg-gray-50 text-gray-600 border-transparent hover:bg-gray-100'
                                }`}
                             >
                                 <span className="text-[10px] uppercase font-bold opacity-80">{d.toLocaleDateString('vi-VN', { weekday: 'short' })}</span>
                                 <span className="text-lg font-bold">{d.getDate()}</span>
                             </button>
                         ))}
                     </div>
                     <div className="grid grid-cols-4 gap-2">
                         {timeSlots.map(t => (
                             <button 
                                key={t}
                                onClick={() => setSelectedTime(t)}
                                className={`py-2 rounded-lg text-xs font-bold transition-all border ${
                                    selectedTime === t ? 'bg-blue-50 text-blue-600 border-blue-200' : 'bg-white text-gray-600 border-gray-100 hover:border-gray-300'
                                }`}
                             >
                                 {t}
                             </button>
                         ))}
                     </div>
                 </div>
             </div>
         )}
         
         {/* TAB: INFO */}
         {activeTab === 'info' && (
             <div className="p-5 space-y-8 animate-fade-in">
                 {/* Description */}
                 <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 scroll-mt-24" ref={descriptionRef}>
                     <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                         <FileText className="w-5 h-5 text-blue-600" /> Mô tả dịch vụ
                     </h3>
                     <p className="text-sm text-gray-600 leading-relaxed">{service.description}</p>
                 </div>

                 {/* Advanced Technology */}
                 <div>
                    <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                        <Cpu className="w-5 h-5 text-blue-600" /> Công nghệ vượt trội
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                            <CloudFog className="w-8 h-8 text-blue-500 mb-3 animate-float" />
                            <h4 className="font-bold text-xs text-gray-800 uppercase mb-1">Steam Hơi Nước</h4>
                            <p className="text-[10px] text-gray-500">Diệt khuẩn 99.9% bằng nhiệt độ cao.</p>
                        </div>
                        <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
                            <Leaf className="w-8 h-8 text-green-500 mb-3 animate-[bounce_3s_infinite]" />
                            <h4 className="font-bold text-xs text-gray-800 uppercase mb-1">Hóa chất Bio</h4>
                            <p className="text-[10px] text-gray-500">An toàn tuyệt đối cho trẻ nhỏ & thú cưng.</p>
                        </div>
                        <div className="col-span-2 bg-slate-900 p-4 rounded-2xl border border-slate-800 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] animate-shimmer"></div>
                            <Zap className="w-8 h-8 text-yellow-400 mb-3" />
                            <h4 className="font-bold text-xs text-white uppercase mb-1">Phủ Nano Bạc</h4>
                            <p className="text-[10px] text-slate-400">Lớp khiên bảo vệ kháng khuẩn kéo dài 30 ngày.</p>
                        </div>
                    </div>
                 </div>
                 
                 {/* Process 5 Steps */}
                 <div className="scroll-mt-24" ref={processRef}>
                     <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                         <List className="w-5 h-5 text-blue-600" /> Quy trình 5 bước
                     </h3>
                     
                     {/* AI Visualization */}
                     <div className={`relative rounded-2xl overflow-hidden aspect-video shadow-md group mb-6 ${shakeImage ? 'animate-shake-subtle' : ''}`}>
                         {processImage ? (
                             <img src={processImage} alt="AI Simulation" className="w-full h-full object-cover" />
                         ) : (
                             <div className="w-full h-full bg-gradient-to-br from-gray-100 to-gray-200 flex flex-col items-center justify-center p-6 text-center relative">
                                  <img src={`${service.image}&blur=50`} className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" />
                                  <Wand2 className="w-8 h-8 text-blue-500 mb-2 z-10" />
                                  <p className="text-gray-500 text-xs font-medium z-10 max-w-[200px] mb-4">Mô phỏng quy trình làm sạch bằng AI Vision</p>
                                  <button 
                                     onClick={handleGenerateProcessImage}
                                     disabled={isGeneratingImage || isOffline}
                                     className="bg-white px-4 py-2 rounded-full shadow-sm text-xs font-bold text-blue-600 flex items-center gap-2 hover:bg-blue-50 active:scale-95 transition-all disabled:opacity-50 z-10"
                                  >
                                     {isGeneratingImage ? <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div> : <Sparkles className="w-3 h-3" />}
                                     {isOffline ? 'Cần có mạng' : 'Tạo mô phỏng AI'}
                                  </button>
                             </div>
                         )}
                     </div>

                     <div className="grid grid-cols-2 gap-3">
                        {processSteps.map((step, idx) => (
                             <div key={idx} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm flex items-center gap-3 hover:shadow-md transition-shadow hover:scale-[1.02] duration-300">
                                 <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600 shrink-0">
                                     <step.icon className="w-5 h-5" />
                                 </div>
                                 <div>
                                     <h4 className="text-xs font-bold text-gray-800">B{idx+1}. {step.title}</h4>
                                     <p className="text-[10px] text-gray-500">{step.desc}</p>
                                 </div>
                             </div>
                        ))}
                     </div>
                 </div>
             </div>
         )}

         {/* TAB: CONSULT */}
         {activeTab === 'consult' && (
             <div className="p-5 space-y-8 min-h-[500px] flex flex-col">
                 
                 {/* Featured Technician Spotlight */}
                 <div className="bg-white p-5 rounded-2xl shadow-lg shadow-blue-100 border border-blue-50 relative overflow-hidden animate-fade-in-up">
                      <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-yellow-200 to-transparent opacity-20 rounded-bl-full"></div>
                      <div className="flex gap-4">
                          <div className="w-16 h-16 rounded-full p-1 bg-gradient-to-br from-blue-400 to-indigo-600">
                              <img src={selectedMember.avatar} className="w-full h-full rounded-full object-cover border-2 border-white" />
                          </div>
                          <div>
                              <div className="flex items-center gap-2 mb-1">
                                  <h3 className="font-bold text-lg text-gray-800">{selectedMember.name}</h3>
                                  <Crown className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                              </div>
                              <p className="text-blue-600 text-xs font-bold uppercase tracking-wide mb-1">{selectedMember.role}</p>
                              <div className="flex items-center gap-1 text-[10px] text-gray-500 bg-gray-50 px-2 py-0.5 rounded-full w-fit">
                                  <Star className="w-3 h-3 text-yellow-400 fill-current" /> 5.0 • {selectedMember.experience}
                              </div>
                          </div>
                      </div>
                      <p className="mt-3 text-sm text-gray-600 italic border-l-2 border-blue-200 pl-3">"{selectedMember.bio}"</p>
                 </div>

                 {/* Team List */}
                 <div className="animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                     <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Đội ngũ kỹ thuật</h3>
                     <div className="flex gap-3 overflow-x-auto pb-2 snap-x no-scrollbar">
                         {teamMembers.map(member => (
                             <div 
                                key={member.id} 
                                onClick={() => setSelectedMemberId(member.id)}
                                className={`snap-center shrink-0 w-20 flex flex-col items-center gap-1 cursor-pointer transition-opacity ${selectedMemberId === member.id ? 'opacity-100' : 'opacity-60'}`}
                             >
                                 <div className="w-12 h-12 rounded-full relative">
                                     <img src={member.avatar} className="w-full h-full rounded-full object-cover border border-gray-100 shadow-sm" />
                                     <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${member.status === 'online' ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                                 </div>
                                 <p className="text-[10px] font-bold text-gray-700 text-center truncate w-full">{member.name}</p>
                             </div>
                         ))}
                     </div>
                 </div>

                 {/* Inline AI Chat */}
                 <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden animate-fade-in-up scroll-mt-24" style={{ animationDelay: '200ms' }} ref={aiChatRef}>
                     <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-3 flex justify-between items-center text-white">
                         <div className="flex items-center gap-2">
                             <div className="bg-white/20 p-1 rounded-lg"><Bot className="w-4 h-4" /></div>
                             <span className="font-bold text-sm">Hỏi Trợ lý AI</span>
                         </div>
                         <div className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full">Đang tư vấn: {service.name}</div>
                     </div>
                     
                     <div className="flex-1 bg-slate-50 p-3 overflow-y-auto max-h-[300px] min-h-[200px] space-y-3">
                         {chatMessages.map(msg => (
                             <div key={msg.id} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                 {msg.role === 'model' && (
                                     <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 border border-indigo-200">
                                         <Bot className="w-3 h-3 text-indigo-600" />
                                     </div>
                                 )}
                                 <div className={`max-w-[85%] p-2.5 rounded-2xl text-xs leading-relaxed shadow-sm ${
                                     msg.role === 'user' 
                                         ? 'bg-blue-600 text-white rounded-br-none' 
                                         : 'bg-gradient-to-br from-indigo-50 via-blue-50 to-white text-gray-800 border border-blue-200 rounded-bl-none'
                                 }`}>
                                     {msg.text}
                                 </div>
                             </div>
                         ))}
                         {isChatLoading && (
                            <div className="flex gap-2">
                                <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center shrink-0 border border-indigo-200">
                                     <Bot className="w-3 h-3 text-indigo-600" />
                                </div>
                                <div className="bg-white p-2.5 rounded-2xl rounded-bl-none shadow-sm border border-gray-100 flex items-center gap-2">
                                    <span className="text-[10px] text-gray-500 font-medium">AI đang suy nghĩ...</span>
                                    <div className="flex gap-0.5">
                                        <div className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce"></div>
                                        <div className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce delay-75"></div>
                                        <div className="w-1 h-1 bg-indigo-400 rounded-full animate-bounce delay-150"></div>
                                    </div>
                                </div>
                            </div>
                         )}
                         <div ref={chatEndRef}></div>
                     </div>

                     {/* Suggestions & Input */}
                     <div className="p-3 bg-white border-t border-gray-100">
                         {/* Quick Questions */}
                         <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar mb-1">
                             {quickQuestions.map((q, i) => (
                                 <button key={i} onClick={() => handleSendChat(q)} className="whitespace-nowrap px-3 py-1.5 bg-gray-50 text-gray-600 text-[10px] font-bold rounded-full border border-gray-200 hover:bg-gray-100 transition-colors">
                                     {q}
                                 </button>
                             ))}
                         </div>
                         <div className="flex items-center gap-2">
                            <button className="p-2 text-gray-400 hover:bg-gray-100 rounded-full active:scale-90 transition-transform relative overflow-hidden">
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                    onChange={handleImageUpload}
                                />
                                <Camera className="w-5 h-5" />
                            </button>
                            <input 
                                type="text" 
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                                placeholder="Nhập câu hỏi..."
                                className="flex-1 bg-gray-100 border-0 rounded-full px-4 py-2 text-xs focus:ring-1 focus:ring-blue-500 outline-none"
                            />
                            <button onClick={() => handleSendChat()} className="p-2 bg-blue-600 text-white rounded-full shadow-md active:scale-90 transition-transform">
                                <Send className="w-4 h-4" />
                            </button>
                         </div>
                     </div>
                 </div>
                 
                 {/* Image Diagnosis Result Card */}
                 {diagnosisResult && (
                     <div className="bg-white p-4 rounded-2xl shadow-md border-l-4 border-purple-500 animate-fade-in-up">
                         <h4 className="font-bold text-sm text-purple-700 flex items-center gap-2 mb-2">
                             <Sparkles className="w-4 h-4" /> Kết quả phân tích ảnh
                         </h4>
                         <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">{diagnosisResult}</p>
                         {recommendedPackageId && (
                             <div className="mt-3 bg-purple-50 p-2 rounded-lg text-xs font-medium text-purple-800 flex items-center gap-2">
                                 <CheckCircle className="w-4 h-4" />
                                 Đã tự động chọn gói phù hợp nhất.
                             </div>
                         )}
                     </div>
                 )}

                 {/* Reviews */}
                 <div className="animate-fade-in-up scroll-mt-24" style={{ animationDelay: '300ms' }} ref={reviewsRef}>
                     <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                         <Star className="w-5 h-5 text-yellow-400 fill-current" /> Đánh giá ({reviews.length})
                     </h3>
                     
                     {/* Write Review Toggle */}
                     {!isReviewing ? (
                         <button 
                             onClick={() => setIsReviewing(true)}
                             className="w-full py-3 border-2 border-dashed border-gray-300 rounded-xl text-sm font-bold text-gray-500 hover:border-blue-400 hover:text-blue-500 transition-colors mb-4 flex items-center justify-center gap-2"
                         >
                             <FileText className="w-4 h-4" /> Viết đánh giá của bạn
                         </button>
                     ) : (
                         <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-6 animate-fade-in">
                             <div className="flex justify-between items-center mb-4">
                                 <h4 className="font-bold text-sm">Viết đánh giá</h4>
                                 <button onClick={() => setIsReviewing(false)}><X className="w-4 h-4 text-gray-400" /></button>
                             </div>
                             
                             {/* Rating Slider */}
                             <div className="mb-4">
                                 <div className="flex justify-between text-yellow-400 mb-2">
                                     {[1,2,3,4,5].map(s => (
                                         <Star key={s} className={`w-6 h-6 transition-all ${s <= userRating ? 'fill-current scale-110' : 'text-gray-300 scale-100'}`} />
                                     ))}
                                 </div>
                                 <input 
                                     type="range" min="1" max="5" step="1" 
                                     value={userRating} onChange={(e) => setUserRating(Number(e.target.value))}
                                     className="w-full accent-yellow-400"
                                 />
                                 <div className="text-center font-bold text-yellow-500 text-sm mt-1">{userRating === 5 ? 'Tuyệt vời!' : userRating >= 4 ? 'Rất tốt' : 'Bình thường'}</div>
                             </div>

                             <textarea 
                                 value={userReview}
                                 onChange={(e) => setUserReview(e.target.value)}
                                 placeholder="Chia sẻ trải nghiệm của bạn..."
                                 className="w-full p-3 bg-gray-50 rounded-xl text-sm mb-4 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none"
                                 rows={3}
                             />
                             <button 
                                 onClick={handleSubmitReview}
                                 disabled={isSubmittingReview}
                                 className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl shadow-md hover:bg-blue-700 active:scale-95 transition-all disabled:opacity-50"
                             >
                                 {isSubmittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
                             </button>
                         </div>
                     )}
                     
                     {/* Success Message */}
                     {showSuccess && (
                         <div className="bg-green-50 text-green-700 p-4 rounded-xl mb-4 flex items-center gap-3 animate-fade-in-up border border-green-100">
                             <CheckCircle className="w-5 h-5" />
                             <span className="text-sm font-bold">Cảm ơn đánh giá của bạn!</span>
                         </div>
                     )}

                     <div className="space-y-4">
                         {reviews.map((review, idx) => (
                             <div 
                                 key={idx} 
                                 className={`bg-white p-4 rounded-2xl shadow-sm border transition-all hover:-translate-y-1 hover:shadow-md duration-300 ${
                                     review.stars === 5 
                                         ? 'border-yellow-200 bg-gradient-to-r from-yellow-50/50 to-white' 
                                         : 'border-gray-100'
                                 }`}
                             >
                                 <div className="flex justify-between items-start mb-2">
                                     <div className="flex gap-3">
                                         <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                                             {review.avatar ? (
                                                 <img src={review.avatar} alt="Avatar" className="w-full h-full object-cover" />
                                             ) : (
                                                 <span className="font-bold text-gray-500">{review.name.charAt(0)}</span>
                                             )}
                                         </div>
                                         <div>
                                             <h4 className="font-bold text-sm text-gray-800">{review.name}</h4>
                                             <div className="flex items-center gap-1">
                                                 <div className="flex text-yellow-400">
                                                     {[...Array(5)].map((_, i) => (
                                                         <Star key={i} className={`w-3 h-3 ${i < review.stars ? 'fill-current' : 'text-gray-200'}`} />
                                                     ))}
                                                 </div>
                                                 <span className="text-[10px] text-gray-400">• {review.time}</span>
                                             </div>
                                         </div>
                                     </div>
                                     {review.stars === 5 && (
                                         <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1 shadow-sm border border-yellow-200 shadow-[0_0_10px_rgba(234,179,8,0.2)]">
                                             <Crown className="w-3 h-3" /> Tuyệt vời
                                         </span>
                                     )}
                                 </div>
                                 <p className="text-sm text-gray-600 leading-relaxed pl-[52px]">{review.content}</p>
                             </div>
                         ))}
                     </div>
                 </div>
             </div>
         )}
      </div>

      {/* STICKY FOOTER (Optimized for Mobile) */}
      <div className="bg-white border-t border-gray-100 p-3 pb-safe shadow-[0_-10px_30px_rgba(0,0,0,0.05)] relative z-50">
           {/* Booking Reminder Notification */}
           {showBookingReminder && (
               <div className="absolute bottom-full left-4 right-4 mb-4 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-blue-100 animate-fade-in-up flex items-center justify-between">
                   <div>
                       <h4 className="font-bold text-sm text-blue-600 mb-1">Ưu đãi sắp hết hạn!</h4>
                       <p className="text-xs text-gray-600">Còn 2 chỗ trống cho ngày mai.</p>
                   </div>
                   <button onClick={() => { setActiveTab('packages'); setShowBookingReminder(false); }} className="bg-blue-100 text-blue-700 px-3 py-1.5 rounded-lg text-xs font-bold">
                       Đặt ngay
                   </button>
                   <button onClick={() => setShowBookingReminder(false)} className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md"><X className="w-3 h-3" /></button>
                   <div className="absolute bottom-0 left-4 right-4 h-1 bg-gray-100 rounded-full overflow-hidden">
                       <div className="h-full bg-blue-500 animate-[width_15s_linear_forwards]" style={{ width: '100%' }}></div>
                   </div>
               </div>
           )}

           <div className="flex gap-3 items-center">
               {/* Contact Actions */}
               <div className="flex gap-2">
                   <a 
                      href="tel:0368405694"
                      className="w-12 h-12 rounded-xl bg-green-50 border border-green-200 flex flex-col items-center justify-center text-green-600 active:scale-95 transition-all shadow-sm"
                   >
                       <Phone className="w-5 h-5" />
                       <span className="text-[8px] font-bold">Gọi</span>
                   </a>
                   <a 
                      href="https://zalo.me/0368405694" target="_blank"
                      className={`w-12 h-12 rounded-xl bg-blue-50 border border-blue-200 flex flex-col items-center justify-center text-blue-600 active:scale-95 transition-all shadow-sm ${shakeContact ? 'animate-shake-subtle' : ''}`}
                      onMouseEnter={() => setShakeContact(false)}
                      onTouchStart={() => setShakeContact(false)}
                   >
                       <MessageSquareText className="w-5 h-5" />
                       <span className="text-[8px] font-bold">Zalo</span>
                   </a>
               </div>

               {/* Main Action */}
               <div className="flex-1">
                   <button 
                       onClick={handleBookNow}
                       className={`w-full h-12 bg-gray-900 text-white rounded-xl shadow-lg shadow-gray-300 flex items-center justify-between px-4 transition-all active:scale-[0.98] active:shadow-none ripple ${shakeBookNow ? 'animate-shake-subtle' : ''}`}
                       onMouseEnter={() => setShakeBookNow(false)}
                       onTouchStart={() => setShakeBookNow(false)}
                   >
                       <div className="flex flex-col items-start">
                           <span className="text-[10px] text-gray-400 font-medium uppercase tracking-wider">Tổng cộng</span>
                           <span className="text-base font-bold leading-none">{(selectedPackage?.price || service.priceStart).toLocaleString()}đ</span>
                       </div>
                       <div className="flex items-center gap-2 font-bold text-sm">
                           Đặt ngay <ArrowRight className="w-4 h-4" />
                       </div>
                   </button>
               </div>
           </div>
      </div>

      {/* FULL SCREEN IMAGE MODAL */}
      {showImageModal && (
          <div 
            className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-xl flex items-center justify-center p-4 transition-opacity duration-300 animate-fade-in"
            onClick={() => setShowImageModal(false)}
          >
              <div className="absolute inset-0 overflow-hidden opacity-30">
                 <img 
                    src={service.image} 
                    className="w-full h-full object-cover blur-3xl scale-150 animate-pulse" 
                 />
              </div>
              <img 
                src={service.image} 
                className="max-w-full max-h-[90vh] object-contain rounded-lg shadow-2xl relative z-10 transition-transform duration-300 scale-100"
                onClick={(e) => e.stopPropagation()}
              />
              <button 
                onClick={() => setShowImageModal(false)}
                className="absolute top-5 right-5 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center text-white backdrop-blur-md z-20 active:scale-90"
              >
                  <X className="w-6 h-6" />
              </button>
          </div>
      )}

      {/* BOOKING CONFIRMATION MODAL */}
      {showBookingConfirmation && (
          <div className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 animate-fade-in">
              <div 
                className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl animate-slide-up"
                onClick={(e) => e.stopPropagation()}
              >
                  <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-3">
                          <CalendarCheck className="w-8 h-8 text-blue-600" />
                      </div>
                      <h3 className="text-xl font-bold text-gray-800">Xác nhận đặt lịch</h3>
                      <p className="text-sm text-gray-500 mt-1">Vui lòng kiểm tra lại thông tin</p>
                  </div>

                  <div className="bg-gray-50 rounded-2xl p-4 mb-6 border border-gray-100">
                      <div className="flex justify-between mb-2">
                          <span className="text-xs text-gray-500">Dịch vụ</span>
                          <span className="text-xs font-bold text-gray-800 text-right">{service.name}</span>
                      </div>
                      <div className="flex justify-between mb-2">
                          <span className="text-xs text-gray-500">Gói</span>
                          <span className="text-xs font-bold text-gray-800 text-right">{selectedPackage?.name}</span>
                      </div>
                      <div className="flex justify-between mb-2">
                          <span className="text-xs text-gray-500">Thời gian</span>
                          <span className="text-xs font-bold text-blue-600 text-right">{selectedTime}, {selectedDate.toLocaleDateString('vi-VN')}</span>
                      </div>
                      <div className="border-t border-gray-200 my-2 pt-2 flex justify-between">
                          <span className="font-bold text-gray-800">Tổng cộng</span>
                          <span className="font-bold text-blue-600 text-lg">{(selectedPackage?.price || 0).toLocaleString()}đ</span>
                      </div>
                      
                      <div className="mt-3 pt-3 border-t border-gray-200">
                         <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Địa chỉ nhanh</label>
                         <div className="flex gap-2">
                             <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                             <input 
                                value={quickAddress}
                                onChange={(e) => setQuickAddress(e.target.value)}
                                className="bg-transparent text-xs font-medium w-full outline-none text-gray-700 placeholder-gray-400"
                                placeholder="Nhập địa chỉ của bạn..."
                             />
                         </div>
                      </div>
                  </div>

                  <div className="flex gap-3">
                      <button 
                        onClick={() => setShowBookingConfirmation(false)}
                        className="flex-1 py-3.5 rounded-xl border border-gray-200 font-bold text-gray-600 hover:bg-gray-50 transition-colors"
                      >
                          Quay lại
                      </button>
                      <button 
                        onClick={handleConfirmBooking}
                        className="flex-1 py-3.5 rounded-xl bg-blue-600 text-white font-bold shadow-lg shadow-blue-200 active:scale-95 transition-transform"
                      >
                          Xác nhận
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* OFFLINE ACTION ALERT */}
      {showOfflineActionAlert && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center px-6 pointer-events-none">
            <div className="bg-gray-900/95 backdrop-blur-md text-white p-5 rounded-2xl shadow-2xl animate-pop-in flex items-start gap-4 max-w-sm pointer-events-auto border border-white/10">
                <div className="bg-red-500/20 p-2.5 rounded-full shrink-0">
                    <WifiOff className="w-6 h-6 text-red-400" />
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-base mb-1">Chưa có kết nối mạng</h3>
                    <p className="text-xs text-gray-300 leading-relaxed">
                        Vui lòng kết nối internet để đặt lịch dịch vụ. 
                        Trong khi chờ đợi, bạn có thể xem lại thông tin đã tải hoặc tra cứu lịch sử Trợ lý AI.
                    </p>
                </div>
                <button onClick={() => setShowOfflineActionAlert(false)} className="p-1 text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
            </div>
        </div>
      )}

      {/* SHARE TOAST */}
      {showShareToast && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-gray-800 text-white px-4 py-2 rounded-full text-xs font-bold shadow-lg animate-fade-in-up z-50 flex items-center gap-2">
              <CheckCircle className="w-3 h-3 text-green-400" />
              Đã sao chép liên kết!
          </div>
      )}
      
      {/* QUICK NAV SIDEBAR DRAWER */}
       <div className={`fixed inset-y-0 right-0 w-[80vw] max-w-[300px] bg-white z-[80] shadow-2xl transform transition-transform duration-300 ${showQuickNav ? 'translate-x-0' : 'translate-x-full'}`}>
           <div className="flex flex-col h-full">
               <div className="p-4 flex items-center justify-between border-b border-gray-100 bg-gray-50">
                   <h3 className="font-bold text-gray-800">Mục lục</h3>
                   <button onClick={() => setShowQuickNav(false)} className="p-2 bg-white rounded-full shadow-sm"><X className="w-5 h-5 text-gray-500" /></button>
               </div>
               <div className="flex-1 overflow-y-auto p-4 space-y-2">
                   {[
                       { id: 'packages', label: 'Gói dịch vụ', icon: ShoppingBag, ref: packagesRef, tab: 'packages' },
                       { id: 'description', label: 'Mô tả dịch vụ', icon: FileText, ref: descriptionRef, tab: 'info' },
                       { id: 'process', label: 'Quy trình 5 bước', icon: List, ref: processRef, tab: 'info' },
                       { id: 'ai_chat', label: 'Trợ lý AI', icon: Bot, ref: aiChatRef, tab: 'consult' },
                       { id: 'reviews', label: 'Đánh giá khách hàng', icon: Star, ref: reviewsRef, tab: 'consult' },
                   ].map(item => (
                       <button 
                         key={item.id}
                         onClick={() => handleQuickNav(item.tab as any, item.ref)}
                         className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-blue-50 transition-colors text-left"
                       >
                           <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 group-hover:bg-blue-200">
                               <item.icon className="w-4 h-4" />
                           </div>
                           <span className="text-sm font-medium text-gray-700">{item.label}</span>
                       </button>
                   ))}
               </div>
           </div>
       </div>
    </div>
  );
};
