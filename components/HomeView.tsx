import React, { useState, memo, useMemo, useRef } from 'react';
import { ServiceItem, ViewState, ServiceType } from '../types';
import { Sparkles, ArrowRight, Star, Armchair, BedDouble, Blinds, Layers, Footprints, Shirt, Home, Car, Bell, Search, X, Mic, MicOff, ChevronRight, Sun, CalendarCheck } from 'lucide-react';
import { playSound } from '../services/soundService';

interface HomeViewProps {
  services: ServiceItem[];
  onSelectService: (service: ServiceItem) => void;
  onChangeView: (view: ViewState) => void;
}

const ServiceCard = memo(({ service, onClick, highlightQuery, isListView }: { service: ServiceItem, onClick: () => void, highlightQuery?: string, isListView?: boolean }) => {
    const getServiceIcon = (iconName: string) => {
        switch (iconName) {
            case 'sofa': return <Armchair className="w-5 h-5" />;
            case 'bed': return <BedDouble className="w-5 h-5" />;
            case 'blinds': return <Blinds className="w-5 h-5" />;
            case 'rug': return <Layers className="w-5 h-5" />;
            case 'shoe': return <Footprints className="w-5 h-5" />;
            case 'bedding': return <Shirt className="w-5 h-5" />;
            case 'full_house': return <Home className="w-5 h-5" />;
            case 'car_seat': return <Car className="w-5 h-5" />;
            default: return <Sparkles className="w-5 h-5" />;
        }
    };

    return (
        <div 
          onClick={() => { playSound('click'); onClick(); }}
          className={`${isListView ? 'w-full mb-3' : 'min-w-[260px] w-[260px] snap-center'} animate-fade-in-up group perspective-1000 cursor-pointer`}
        >
          <div className={`bg-white rounded-[24px] border border-gray-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_40px_-10px_rgba(37,99,235,0.15)] transition-all duration-300 ease-out group-hover:-translate-y-1 overflow-hidden h-full flex flex-col relative active:scale-[0.98]`}>
            
            {/* Image Container */}
            <div className={`${isListView ? 'w-24 h-24 m-3 rounded-xl' : 'h-48'} relative bg-gray-100 overflow-hidden shrink-0`}>
              <img src={`${service.image}&fm=webp&q=80`} alt={service.name} className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 will-change-transform" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60"></div>
              
              {!isListView && (
                  <>
                    <div className="absolute top-3 left-3 z-10 w-10 h-10 bg-white/20 backdrop-blur-xl rounded-xl flex items-center justify-center text-white border border-white/30 shadow-sm animate-float">
                        {getServiceIcon(service.icon)}
                    </div>
                    <div className="absolute bottom-3 left-3 right-3 z-10 flex justify-between items-end">
                        <div className="flex items-center gap-1.5 text-[10px] font-bold bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10 text-white">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400" /> {service.rating}
                        </div>
                    </div>
                  </>
              )}
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between bg-white relative z-20">
              <div>
                  <h3 className={`font-bold text-slate-800 leading-tight mb-2 group-hover:text-blue-600 transition-colors ${isListView ? 'text-sm' : 'text-lg'}`}>
                      {service.name}
                  </h3>
                  {!isListView && <p className="text-xs text-slate-500 line-clamp-2 font-medium leading-relaxed opacity-80">{service.description}</p>}
              </div>
              
              <div className={`mt-4 pt-4 border-t border-gray-50 flex justify-between items-end ${isListView ? 'hidden' : ''}`}>
                  <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-0.5">Khởi điểm</p>
                      <p className="text-transparent bg-clip-text bg-gradient-to-r from-blue-700 to-blue-500 font-extrabold text-xl tracking-tight">{service.priceStart.toLocaleString()}đ</p>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all shadow-sm">
                      <ArrowRight className="w-4 h-4" />
                  </div>
              </div>
            </div>
          </div>
        </div>
    );
});

const WeatherWidget = () => {
    return (
        <div className="flex items-center gap-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-[20px] p-3 text-white shadow-lg max-w-fit">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-300 to-orange-400 rounded-xl flex items-center justify-center shadow-lg animate-float" style={{ animationDelay: '1s' }}>
                <Sun className="w-6 h-6 text-white" />
            </div>
            <div>
                <p className="text-[10px] font-semibold text-blue-100 tracking-wide uppercase">Hà Nội • Hôm nay</p>
                <p className="text-sm font-bold text-white">Nắng đẹp, giặt ngay! ☀️</p>
            </div>
        </div>
    );
};

export const HomeView: React.FC<HomeViewProps> = ({ services, onSelectService, onChangeView }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const categories = [
      { id: 'ALL', label: 'Tất cả' },
      { id: ServiceType.SOFA, label: 'Sofa' },
      { id: ServiceType.MATTRESS, label: 'Đệm' },
      { id: ServiceType.CURTAIN, label: 'Rèm' },
      { id: ServiceType.CARPET, label: 'Thảm' },
      { id: ServiceType.CAR_SEAT, label: 'Ô tô' },
      { id: ServiceType.SHOE, label: 'Giày' },
  ];

  const filteredServices = services.filter(s => {
      const matchesCategory = activeCategory === 'ALL' || s.type === activeCategory;
      const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           s.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
  });

  const startListening = () => {
      if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
          alert("Trình duyệt không hỗ trợ.");
          return;
      }
      playSound('pop');
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.lang = 'vi-VN';
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;

      recognitionRef.current.onstart = () => setIsListening(true);
      recognitionRef.current.onend = () => setIsListening(false);
      recognitionRef.current.onerror = (event: any) => {
           console.error("Speech error", event);
           setIsListening(false);
           if (event.error === 'not-allowed') {
               alert("Vui lòng cấp quyền micro để sử dụng tìm kiếm bằng giọng nói.");
           } else {
               playSound('error');
           }
      };
      recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setSearchQuery(transcript);
          playSound('success');
      };
      recognitionRef.current.start();
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 font-sans selection:bg-blue-100">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-600 pt-safe pb-8 px-5 rounded-b-[40px] shadow-xl relative overflow-hidden animate-gradient-xy">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-white/5 rounded-full blur-3xl animate-pulse-slow"></div>
        
        {/* Top Nav */}
        <div className="flex justify-between items-center mb-6 relative z-10 pt-2">
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full border border-white/30 p-0.5 shadow-sm">
                    <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100" className="w-full h-full rounded-full object-cover" />
                </div>
                <div>
                    <p className="text-blue-200 text-[10px] font-bold uppercase tracking-wider mb-0.5">Xin chào,</p>
                    <h2 className="text-lg font-bold text-white tracking-tight">Anh A (Gold)</h2>
                </div>
            </div>
            <div className="relative">
                <button 
                    onClick={() => { playSound('click'); setShowNotifications(!showNotifications); }} 
                    className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center text-white border border-white/10 hover:bg-white/20 active:scale-95 transition-all relative"
                >
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-2.5 right-3 w-2 h-2 bg-red-500 rounded-full border border-white/50 animate-pop-in"></span>
                </button>
                {/* Notification Dropdown */}
                {showNotifications && (
                    <div className="absolute right-0 top-12 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 z-50 animate-fade-in-up origin-top-right">
                        <div className="p-3 border-b border-gray-50 flex justify-between items-center">
                            <h3 className="font-bold text-gray-800 text-sm">Thông báo</h3>
                            <button onClick={() => setShowNotifications(false)}><X className="w-4 h-4 text-gray-400"/></button>
                        </div>
                        <div className="max-h-60 overflow-y-auto">
                            <div className="p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors flex gap-3">
                                <div className="w-8 h-8 bg-green-100 text-green-600 rounded-full flex items-center justify-center shrink-0"><CalendarCheck className="w-4 h-4"/></div>
                                <div>
                                    <p className="text-xs font-bold text-gray-800">Đặt lịch thành công</p>
                                    <p className="text-[10px] text-gray-500 mt-0.5">Đơn hàng #CG8392 đã được xác nhận.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>

        {/* Dynamic Greeting & Weather */}
        <div className="mb-6 relative z-10">
            <h1 className="text-3xl font-extrabold text-white leading-tight mb-4 tracking-tight">
                Không gian sống <br/> <span className="text-blue-200">Chuẩn 5 sao</span>
            </h1>
            <WeatherWidget />
        </div>
      </div>

      {/* Floating Search Bar */}
      <div className="px-5 -mt-6 relative z-20 mb-6">
          <div className="bg-white rounded-2xl shadow-[0_15px_30px_-5px_rgba(0,0,0,0.06)] p-2 flex items-center gap-2 border border-white/50 ring-1 ring-black/5 animate-fade-in-up">
              <div className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center text-gray-400">
                  <Search className="w-5 h-5" />
              </div>
              <input 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm dịch vụ (Sofa, Đệm...)" 
                  className="flex-1 bg-transparent text-sm font-medium text-gray-800 placeholder:text-gray-400 outline-none"
              />
              <button 
                  onClick={startListening}
                  className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all active:scale-95 ${isListening ? 'bg-red-50 text-red-500 animate-pulse' : 'bg-blue-50 text-blue-600'}`}
              >
                  {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
          </div>
      </div>

      {/* Today's Suggestions (Auto-scroll Marquee) */}
      <div className="mb-6 overflow-hidden py-1 relative cursor-pointer">
          <div className="flex items-center gap-2 px-5 mb-3">
             <div className="w-1 h-4 bg-amber-400 rounded-full"></div>
             <h2 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Gợi ý hôm nay</h2>
          </div>
          <div className="flex gap-3 animate-scroll whitespace-nowrap px-5 hover:[animation-play-state:paused]">
              {[...services, ...services].slice(0, 8).map((s, idx) => (
                  <div key={idx} onClick={() => onSelectService(s)} className="inline-flex items-center gap-3 bg-white p-2 pr-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow shrink-0 active:scale-95">
                      <img src={`${s.image}&fm=webp&q=60&w=100`} className="w-10 h-10 rounded-lg object-cover" loading="lazy" />
                      <div>
                          <p className="text-xs font-bold text-gray-800">{s.name}</p>
                          <p className="text-[10px] text-blue-600 font-bold">{s.priceStart.toLocaleString()}đ</p>
                      </div>
                  </div>
              ))}
          </div>
          <style>{`
            @keyframes scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
            .animate-scroll { animation: scroll 30s linear infinite; }
          `}</style>
      </div>

      {/* Categories & Main List */}
      <div className="px-5 pb-4">
          <div className="flex items-center gap-2 mb-4 overflow-x-auto no-scrollbar pb-1 snap-x">
              {categories.map((cat, idx) => (
                  <button 
                    key={cat.id} 
                    onClick={() => { playSound('click'); setActiveCategory(cat.id as any); }}
                    className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-bold transition-all active:scale-95 snap-center border ${
                        activeCategory === cat.id 
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-200' 
                        : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50'
                    }`}
                  >
                      {cat.label}
                  </button>
              ))}
          </div>

          <div className={`grid ${searchQuery ? 'grid-cols-1 gap-3' : 'grid-flow-col auto-cols-[max-content] gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory py-4 -my-4 px-1'}`}>
              {filteredServices.length > 0 ? (
                  filteredServices.map((service, idx) => (
                      <ServiceCard 
                        key={service.id} 
                        service={service} 
                        onClick={() => onSelectService(service)} 
                        isListView={!!searchQuery}
                      />
                  ))
              ) : (
                  <div className="col-span-full py-10 text-center">
                      <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <Search className="w-6 h-6 text-gray-400" />
                      </div>
                      <p className="text-gray-500 text-sm font-medium">Không tìm thấy dịch vụ nào.</p>
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};