
import React, { useState } from 'react';
import { ServiceItem, ViewState } from '../types';
import { Sparkles, ArrowRight, ShieldCheck, Clock, Star, Armchair, BedDouble, Blinds, Layers, Footprints, Shirt, Home, Car, Bell, Search, Phone, ChevronRight, X, Info } from 'lucide-react';

interface HomeViewProps {
  services: ServiceItem[];
  onSelectService: (service: ServiceItem) => void;
  onChangeView: (view: ViewState) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ services, onSelectService, onChangeView }) => {
  const [showNotifications, setShowNotifications] = useState(false);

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

  const notifications = [
    { id: 1, title: 'Ưu đãi thành viên', text: 'Bạn được giảm 20% cho dịch vụ giặt rèm tháng này!', time: '1 giờ trước', read: false },
    { id: 2, title: 'Nhắc nhở', text: 'Đã 6 tháng kể từ lần giặt sofa cuối cùng của bạn.', time: '1 ngày trước', read: true },
    { id: 3, title: 'Hệ thống', text: 'Chào mừng bạn đến với Chuyên Giang Premium.', time: '2 ngày trước', read: true },
  ];

  return (
    <div className="pb-28 animate-fade-in bg-slate-50 min-h-screen relative" onClick={() => showNotifications && setShowNotifications(false)}>
      {/* Seamless Hero Section */}
      <div className="bg-gradient-to-b from-[#004e92] via-[#0061a8] to-[#0277bd] pt-14 pb-24 px-6 rounded-b-[48px] relative overflow-visible z-10">
        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden rounded-b-[48px] z-0 pointer-events-none">
             <div className="absolute top-[-20%] right-[-10%] w-80 h-80 bg-white opacity-5 rounded-full blur-3xl animate-float"></div>
             <div className="absolute bottom-[10%] left-[-10%] w-60 h-60 bg-cyan-400 opacity-10 rounded-full blur-3xl animate-float-delayed"></div>
        </div>

        {/* Header Content */}
        <div className="relative z-10">
            {/* Top Row: Greeting & Avatar */}
            <div className="flex justify-between items-center mb-8">
                <div 
                    className="flex items-center gap-3 cursor-pointer"
                    onClick={(e) => { e.stopPropagation(); onChangeView(ViewState.PROFILE); }}
                >
                    <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full p-0.5 border border-white/30 hover:scale-105 transition-transform duration-300">
                         <div className="w-full h-full bg-white rounded-full flex items-center justify-center overflow-hidden">
                             <span className="text-[#004e92] font-bold text-lg">CG</span>
                         </div>
                    </div>
                    <div>
                        <p className="text-blue-100 text-xs font-medium mb-0.5 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.6)]"></span>
                            Xin chào, Cư dân
                        </p>
                        <h1 className="text-white text-xl font-bold tracking-tight">Nguyễn Văn A</h1>
                    </div>
                </div>

                <div className="flex gap-3">
                    <a href="tel:0368405694" className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border border-white/20 hover:bg-white/20 transition-colors active:scale-95 group relative z-20">
                        <Phone className="w-5 h-5 text-white group-hover:animate-shake-subtle" />
                    </a>
                    <div className="relative z-30">
                        <button 
                            onClick={(e) => { e.stopPropagation(); setShowNotifications(!showNotifications); }}
                            className={`w-10 h-10 backdrop-blur-md rounded-full flex items-center justify-center border transition-all active:scale-95 ${showNotifications ? 'bg-white text-blue-600 border-white' : 'bg-white/10 border-white/20 text-white hover:bg-white/20'}`}
                        >
                            <Bell className="w-5 h-5" />
                        </button>
                        <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border border-[#0061a8]"></span>
                        
                        {/* Notification Dropdown */}
                        {showNotifications && (
                            <div className="absolute top-12 right-0 w-80 bg-white rounded-2xl shadow-2xl p-4 animate-fade-in-up origin-top-right border border-gray-100">
                                <div className="flex justify-between items-center mb-3 pb-2 border-b border-gray-50">
                                    <h3 className="font-bold text-gray-800">Thông báo</h3>
                                    <button onClick={() => setShowNotifications(false)} className="text-gray-400 hover:text-gray-600"><X className="w-4 h-4" /></button>
                                </div>
                                <div className="space-y-3">
                                    {notifications.map(notif => (
                                        <div key={notif.id} className={`p-3 rounded-xl flex gap-3 ${notif.read ? 'bg-white' : 'bg-blue-50/50'}`}>
                                            <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${notif.read ? 'bg-gray-300' : 'bg-blue-500'}`}></div>
                                            <div>
                                                <h4 className="text-sm font-bold text-gray-800 mb-0.5">{notif.title}</h4>
                                                <p className="text-xs text-gray-500 leading-relaxed mb-1">{notif.text}</p>
                                                <p className="text-[10px] text-gray-400">{notif.time}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Big Headline */}
            <div className="mb-6">
                 <h2 className="text-white/90 text-2xl font-light leading-tight">
                    Bạn muốn <br/>
                    <span className="font-bold text-white text-3xl">làm sạch gì hôm nay?</span>
                 </h2>
            </div>

            {/* Premium Search Bar */}
            <div className="bg-white/15 backdrop-blur-xl p-1.5 rounded-[20px] border border-white/20 shadow-lg shadow-blue-900/10 flex items-center gap-3 active:scale-[0.99] transition-transform cursor-pointer group hover:bg-white/20">
                <div className="bg-white p-3 rounded-[16px] text-blue-600 shadow-sm group-hover:scale-105 transition-transform">
                    <Search className="w-5 h-5" />
                </div>
                <div className="flex-1">
                    <p className="text-white text-sm font-medium">Tìm dịch vụ, gói giặt...</p>
                    <p className="text-blue-100 text-[10px] opacity-70">Ví dụ: Giặt sofa, rèm cửa...</p>
                </div>
                <div className="pr-4">
                    <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center group-hover:bg-white/20 transition-colors">
                        <ChevronRight className="w-4 h-4 text-white" />
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* Bridged Quick Stats (Floating Pill) */}
      <div className="px-6 relative z-20 -mt-10">
        <div className="bg-white rounded-[24px] p-4 shadow-[0_15px_30px_-10px_rgba(0,0,0,0.08)] border border-blue-50/50 flex justify-between items-center animate-fade-in-up">
            {[
              { icon: ShieldCheck, label: 'Bảo hiểm', sub: '100%', color: 'text-green-500', bg: 'bg-green-50' },
              { icon: Clock, label: 'Nhanh chóng', sub: '24/7', color: 'text-blue-500', bg: 'bg-blue-50' },
              { icon: Star, label: 'Chất lượng', sub: '5.0/5', color: 'text-orange-500', bg: 'bg-orange-50' },
            ].map((item, index) => (
              <div key={index} className="flex flex-col items-center gap-1.5 flex-1 border-r border-gray-50 last:border-0 group cursor-default">
                  <div className={`${item.bg} p-2 rounded-full mb-0.5 group-hover:scale-110 transition-transform duration-300`}>
                     <item.icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                  <div className="text-center leading-none">
                      <span className="block text-xs text-gray-800 font-bold mb-0.5">{item.label}</span>
                      <span className="block text-[10px] text-gray-400 font-medium">{item.sub}</span>
                  </div>
              </div>
            ))}
        </div>
      </div>

      {/* Promotion Banner */}
      <div className="px-5 mt-6 mb-8">
        <div className="bg-gradient-to-r from-orange-400 to-amber-500 p-4 rounded-[24px] shadow-lg shadow-orange-500/20 text-white relative overflow-hidden group cursor-pointer active:scale-[0.98] transition-all">
          {/* Shimmer overlay */}
          <div className="absolute inset-0 z-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -skew-x-12 translate-x-[-150%] animate-shimmer"></div>
          
          <div className="absolute -right-4 -top-8 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl animate-float"></div>
          <div className="absolute -left-4 -bottom-8 w-24 h-24 bg-yellow-300 opacity-20 rounded-full blur-xl animate-float-delayed"></div>
          
          <div className="flex items-center gap-4 relative z-10">
             <div className="bg-white/20 backdrop-blur-md p-3 rounded-2xl border border-white/20 shrink-0 group-hover:rotate-12 transition-transform duration-500">
                <Sparkles className="w-6 h-6 text-white" />
             </div>
             <div className="flex-1">
               <div className="flex items-center gap-2 mb-1">
                   <span className="bg-white text-orange-600 text-[9px] font-bold px-1.5 py-0.5 rounded-md uppercase tracking-wider">Ưu đãi</span>
                   <p className="text-orange-50 text-[10px]">Dành riêng cho bạn</p>
               </div>
               <h3 className="font-bold text-lg leading-tight">Giảm 20% đơn đầu tiên</h3>
             </div>
             <div className="bg-white text-orange-600 p-2 rounded-full shadow-sm group-hover:translate-x-1 transition-transform">
                <ArrowRight className="w-4 h-4" />
             </div>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <div className="px-5 mb-8">
        <div className="flex justify-between items-end mb-4">
          <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
            Dịch vụ nổi bật
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse"></span>
          </h2>
          <button className="text-blue-600 text-xs font-bold flex items-center gap-1 bg-blue-50 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors active:bg-blue-200">
            Xem tất cả <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {services.map((service, index) => (
            <div 
              key={service.id} 
              onClick={() => onSelectService(service)}
              className="bg-white rounded-[24px] shadow-[0_2px_15px_-4px_rgba(0,0,0,0.05)] border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 active:scale-[0.98] cursor-pointer group animate-fade-in-up opacity-0 overflow-hidden flex flex-col"
              style={{ animationDelay: `${(index + 3) * 100}ms` }}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                <img 
                  src={service.image} 
                  alt={service.name} 
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-70"></div>
                <div className="absolute top-2.5 left-2.5 bg-white/95 backdrop-blur-sm p-1.5 rounded-xl text-blue-600 shadow-sm z-10 transition-transform group-hover:scale-110">
                    {getServiceIcon(service.icon)}
                </div>
                {(service.type === 'SOFA' || service.type === 'FULL_HOUSE') && (
                    <div className="absolute top-2.5 right-2.5 bg-red-500 text-white text-[9px] font-bold px-2 py-0.5 rounded-full shadow-sm z-10 animate-pulse">
                        HOT
                    </div>
                )}
              </div>
              
              <div className="p-3.5 flex-1 flex flex-col">
                <h3 className="font-bold text-sm text-gray-800 leading-tight mb-1 line-clamp-2">{service.name}</h3>
                <p className="text-[11px] text-gray-500 line-clamp-2 mb-2.5 leading-relaxed">{service.description}</p>
                <div className="mt-auto pt-2 border-t border-gray-50 flex items-center justify-between">
                    <div className="text-blue-600 font-bold text-sm">
                        <span className="text-[10px] text-gray-400 font-normal mr-0.5">từ</span>
                        {service.priceStart.toLocaleString()}đ
                    </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI Assistant Banner */}
      <div className="px-5 mb-6">
         <div 
            onClick={() => onChangeView(ViewState.CHAT)}
            className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-[28px] p-5 shadow-xl shadow-indigo-500/20 flex items-center justify-between cursor-pointer animate-fade-in-up opacity-0 relative overflow-hidden group active:scale-[0.99] transition-transform"
            style={{ animationDelay: '600ms' }}
         >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 translate-x-[-150%] animate-shimmer"></div>
            <div className="absolute -right-8 -bottom-8 w-32 h-32 bg-white opacity-10 rounded-full blur-2xl animate-float"></div>
            <div className="text-white relative z-10 flex-1 pr-4">
              <div className="flex items-center gap-2 mb-1.5">
                  <span className="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-md text-[9px] font-bold text-indigo-100 border border-white/10 tracking-wider">NEW AI</span>
              </div>
              <h3 className="font-bold text-lg mb-0.5">Hỏi giá nhanh?</h3>
              <p className="text-indigo-100 text-xs font-medium opacity-90">Trợ lý Chuyên Giang AI sẵn sàng 24/7</p>
            </div>
            <div className="bg-white/20 p-2.5 rounded-full backdrop-blur-md border border-white/20 shadow-inner relative z-10 shrink-0 group-hover:rotate-12 transition-transform duration-500">
               <Sparkles className="w-6 h-6 text-yellow-300 animate-pulse" />
            </div>
         </div>
      </div>
    </div>
  );
};
