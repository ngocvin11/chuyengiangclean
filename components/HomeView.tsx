
import React, { useState, memo } from 'react';
import { ServiceItem, ViewState } from '../types';
import { Sparkles, ArrowRight, ShieldCheck, Clock, Star, Armchair, BedDouble, Blinds, Layers, Footprints, Shirt, Home, Car, Bell, Search, Phone, ChevronRight, X, Info, Droplets, Award, Zap } from 'lucide-react';

interface HomeViewProps {
  services: ServiceItem[];
  onSelectService: (service: ServiceItem) => void;
  onChangeView: (view: ViewState) => void;
}

// Memoized Service Card for Performance
const ServiceCard = memo(({ service, onClick }: { service: ServiceItem, onClick: () => void }) => {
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
          onClick={onClick}
          className="min-w-[280px] snap-center animate-fade-in-up group"
        >
          <div className="bg-white rounded-[24px] shadow-sm hover:shadow-md border border-gray-100 cursor-pointer active:scale-[0.98] transition-all duration-300 overflow-hidden h-full flex flex-col">
            <div className="h-44 relative bg-gray-100 overflow-hidden">
              <img src={`${service.image}&fm=webp&q=70`} alt={service.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" loading="lazy" />
              <div className="absolute top-3 left-3 bg-white/95 backdrop-blur-md p-2 rounded-xl text-blue-600 shadow-sm z-10">
                  {getServiceIcon(service.icon)}
              </div>
              <div className="absolute bottom-3 left-3 bg-black/40 backdrop-blur-sm px-2.5 py-1 rounded-lg text-white text-[10px] font-bold border border-white/20">
                  <span className="flex items-center gap-1"><Star className="w-3 h-3 fill-yellow-400 text-yellow-400" /> {service.rating}</span>
              </div>
            </div>
            <div className="p-5 flex-1 flex flex-col">
              <div className="mb-2">
                  <h3 className="font-bold text-base text-gray-800 leading-tight mb-1 group-hover:text-blue-600 transition-colors">{service.name}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">{service.description}</p>
              </div>
              <div className="mt-auto pt-4 border-t border-gray-50 flex justify-between items-center">
                  <div className="flex flex-col">
                      <span className="text-[10px] text-gray-400 uppercase font-bold">Giá từ</span>
                      <span className="text-blue-600 font-bold text-base">{service.priceStart.toLocaleString()}đ</span>
                  </div>
                  <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      <ArrowRight className="w-4 h-4" />
                  </div>
              </div>
            </div>
          </div>
        </div>
    );
});

export const HomeView: React.FC<HomeViewProps> = ({ services, onSelectService, onChangeView }) => {
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <div className="pb-32 animate-fade-in bg-slate-50 min-h-screen font-sans" onClick={() => showNotifications && setShowNotifications(false)}>
      
      {/* Immersive Hero Section */}
      <div className="bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#0284c7] pt-safe pb-8 px-6 rounded-b-[40px] shadow-2xl shadow-blue-900/20 relative overflow-hidden">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl -ml-12 -mb-12 pointer-events-none"></div>

        {/* Header Bar */}
        <div className="relative z-10 flex justify-between items-center mb-8 pt-4">
            <div className="flex items-center gap-3 active:opacity-80 transition-opacity" onClick={() => onChangeView(ViewState.PROFILE)}>
                <div className="w-11 h-11 bg-white/10 backdrop-blur-md rounded-full p-0.5 border border-white/20 shadow-inner">
                     <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100" className="w-full h-full rounded-full object-cover" />
                </div>
                <div>
                    <p className="text-blue-200 text-xs font-medium mb-0.5">Xin chào,</p>
                    <h1 className="text-white text-lg font-bold leading-none tracking-tight">Nguyễn Văn A</h1>
                </div>
            </div>
            <div className="flex gap-3">
                <a href="tel:0368405694" className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 hover:bg-white/20 active:scale-95 transition-all">
                    <Phone className="w-5 h-5 text-white" />
                </a>
                <button onClick={(e) => { e.stopPropagation(); setShowNotifications(!showNotifications); }} className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 relative hover:bg-white/20 active:scale-95 transition-all">
                    <Bell className="w-5 h-5 text-white" />
                    <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-[#1e3a8a]"></span>
                </button>
            </div>
            
            {/* Notifications Dropdown */}
            {showNotifications && (
                 <div className="absolute top-20 right-0 w-72 bg-white rounded-2xl shadow-xl z-50 p-2 animate-pop-in origin-top-right border border-gray-100 ring-1 ring-black/5">
                     <div className="flex justify-between items-center px-3 py-2 border-b border-gray-50 mb-1">
                        <p className="text-sm font-bold text-gray-800">Thông báo</p>
                        <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded font-bold">2 Mới</span>
                     </div>
                     <div className="space-y-1">
                         <div className="p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors flex gap-3">
                             <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-blue-600"><Award className="w-4 h-4"/></div>
                             <div>
                                <p className="text-xs font-bold text-gray-800">Khuyến mãi cuối tuần</p>
                                <p className="text-[10px] text-gray-500 mt-0.5">Giảm 20% cho tất cả dịch vụ giặt sofa.</p>
                             </div>
                         </div>
                         <div className="p-3 hover:bg-gray-50 rounded-xl cursor-pointer transition-colors flex gap-3">
                             <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center shrink-0 text-green-600"><Zap className="w-4 h-4"/></div>
                             <div>
                                <p className="text-xs font-bold text-gray-800">Hệ thống bảo trì</p>
                                <p className="text-[10px] text-gray-500 mt-0.5">Nâng cấp server từ 00:00 - 02:00.</p>
                             </div>
                         </div>
                     </div>
                 </div>
            )}
        </div>

        <div className="mb-8 relative z-10">
             <h2 className="text-blue-100 text-xl font-light leading-tight mb-2">
                Bạn muốn tìm kiếm <br/> <span className="font-bold text-white text-3xl tracking-tight">Dịch vụ gì?</span>
             </h2>
        </div>

        {/* Search Bar */}
        <div className="relative z-10">
            <div className="bg-white/10 backdrop-blur-xl p-1.5 rounded-[20px] border border-white/20 shadow-lg flex items-center gap-2 group transition-all hover:bg-white/15">
                <div className="bg-white p-2.5 rounded-[16px] text-blue-600 shadow-sm">
                    <Search className="w-5 h-5" />
                </div>
                <div className="flex-1 px-2">
                    <p className="text-white text-sm font-medium opacity-80 group-hover:opacity-100 transition-opacity">Tìm kiếm dịch vụ...</p>
                </div>
            </div>
        </div>
      </div>

      {/* Floating Stats Pill */}
      <div className="px-6 relative z-20 -mt-8 mb-8">
        <div className="bg-white rounded-[24px] p-4 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] border border-gray-100 flex justify-between items-center animate-fade-in-up">
            {[
              { icon: ShieldCheck, label: 'Bảo hành', sub: '100%', color: 'text-green-500', bg: 'bg-green-50' },
              { icon: Clock, label: 'Tốc độ', sub: '24/7', color: 'text-blue-500', bg: 'bg-blue-50' },
              { icon: Star, label: 'Uy tín', sub: '5.0', color: 'text-orange-500', bg: 'bg-orange-50' },
            ].map((item, index) => (
              <div key={index} className="flex flex-col items-center gap-2 flex-1">
                  <div className={`w-10 h-10 ${item.bg} rounded-full flex items-center justify-center ${item.color}`}>
                    <item.icon className="w-5 h-5" />
                  </div>
                  <div className="text-center">
                      <span className="block text-xs text-gray-800 font-bold">{item.label}</span>
                  </div>
              </div>
            ))}
        </div>
      </div>

      {/* Services List */}
      <div className="mt-4">
        <div className="flex justify-between items-end px-6 mb-4">
          <div>
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                Dịch vụ nổi bật
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">Giải pháp làm sạch toàn diện</p>
          </div>
          <span className="text-blue-600 text-xs font-bold active:opacity-60 flex items-center cursor-pointer hover:underline">
              Xem tất cả <ChevronRight className="w-4 h-4" />
          </span>
        </div>

        <div className="flex gap-5 overflow-x-auto px-6 pb-8 snap-x mandatory no-scrollbar">
          {services.map((service, index) => (
            <div key={service.id} style={{ animationDelay: `${index * 100}ms` }} className="animate-fade-in-up">
                <ServiceCard service={service} onClick={() => onSelectService(service)} />
            </div>
          ))}
        </div>
      </div>

      {/* Promo Banner */}
      <div className="px-6 mb-8 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
        <div className="relative rounded-[28px] overflow-hidden shadow-lg h-40 group cursor-pointer">
            <img src="https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&q=80&w=800" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent flex flex-col justify-center p-6">
                 <div className="bg-yellow-400 text-black text-[10px] font-bold px-2 py-0.5 rounded w-fit mb-2 uppercase tracking-wide">Premium</div>
                 <h3 className="text-white font-bold text-xl mb-1 leading-tight">Vệ sinh nhà trọn gói</h3>
                 <p className="text-white/80 text-xs max-w-[70%] leading-relaxed">Giảm ngay 15% cho khách hàng mới. Đặt lịch ngay hôm nay!</p>
            </div>
        </div>
      </div>

      {/* AI Assistant CTA */}
      <div className="px-6 mb-6 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
         <div 
            onClick={() => onChangeView(ViewState.CHAT)}
            className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-[24px] p-1 shadow-lg shadow-indigo-200 cursor-pointer active:scale-[0.98] transition-transform"
         >
            <div className="bg-white/10 backdrop-blur-sm rounded-[20px] p-4 flex items-center justify-between border border-white/10">
                <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md">
                        <Sparkles className="w-6 h-6 text-indigo-600 animate-pulse" />
                    </div>
                    <div>
                        <h3 className="font-bold text-white text-sm">Trợ lý Chuyên Giang AI</h3>
                        <p className="text-indigo-100 text-xs">Hỏi giá, tư vấn & đặt lịch nhanh</p>
                    </div>
                </div>
                <div className="bg-white/20 p-2 rounded-full">
                   <ChevronRight className="w-5 h-5 text-white" />
                </div>
            </div>
         </div>
      </div>
    </div>
  );
};
