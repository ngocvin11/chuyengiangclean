import React, { useState, Suspense, lazy, useEffect } from 'react';
import { BottomNavigation } from './components/Navigation';
import { ServiceType, ServiceItem, ViewState, PricingPackage } from './types';
import { User, QrCode, CreditCard, ChevronRight, Settings, Bell, WifiOff, Sparkles, LogOut, ShieldCheck, Phone, Crown } from 'lucide-react';

const HomeView = lazy(() => import('./components/HomeView').then(module => ({ default: module.HomeView })));
const ChatView = lazy(() => import('./components/ChatView').then(module => ({ default: module.ChatView })));
const BookingView = lazy(() => import('./components/BookingView').then(module => ({ default: module.BookingView })));
const TrackingView = lazy(() => import('./components/TrackingView').then(module => ({ default: module.TrackingView })));
const ServiceDetailView = lazy(() => import('./components/ServiceDetailView').then(module => ({ default: module.ServiceDetailView })));

const SERVICES: ServiceItem[] = [
  {
    id: '1',
    type: ServiceType.SOFA,
    name: 'Giặt Sofa Cao Cấp',
    description: 'Làm sạch sâu, khử khuẩn nano bạc, phục hồi màu sắc.',
    priceStart: 450000,
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1200',
    icon: 'sofa',
    rating: 4.9,
    ratingCount: 128,
    duration: '60-90p',
    packages: [
      { id: 's1', name: 'Sofa Văng Nỉ/Vải (2-3 chỗ)', price: 450000, description: 'Giặt phun hút, khử mùi cơ bản' },
      { id: 's2', name: 'Sofa Góc L Tiêu Chuẩn', price: 650000, description: 'Giặt sâu 3 bước + Khử khuẩn Nano Bạc', isPopular: true },
      { id: 's3', name: 'Sofa Da Thật / Luxury', price: 950000, description: 'Làm sạch bằng kem 3M + Phủ dưỡng da chống nứt' },
      { id: 's4', name: 'Sofa Size Lớn / Tân Cổ Điển', price: 1200000, description: 'Xử lý chi tiết tỉ mỉ, bao gồm gối trang trí' },
    ]
  },
  {
    id: '2',
    type: ServiceType.MATTRESS,
    name: 'Vệ sinh Đệm Ngủ',
    description: 'Loại bỏ mạt bụi, nấm mốc, an toàn cho da nhạy cảm.',
    priceStart: 350000,
    image: 'https://images.unsplash.com/photo-1631049552057-403cdb8f0658?auto=format&fit=crop&q=80&w=1200',
    icon: 'bed',
    rating: 4.8,
    ratingCount: 95,
    duration: '60p',
    packages: [
      { id: 'm1', name: 'Đệm Đơn / 1m2-1m4', price: 350000, description: 'Vệ sinh 2 mặt, sấy khô cơ bản' },
      { id: 'm2', name: 'Đệm Đôi / 1m6-1m8', price: 500000, description: 'Công nghệ hơi nước nóng diệt khuẩn 99%', isPopular: true },
      { id: 'm3', name: 'Đệm King Size / 2m2+', price: 700000, description: 'Quy trình Deep Clean 5 bước + Chiếu đèn UV' },
      { id: 'm4', name: 'Đệm Kymdan / Cao Su', price: 850000, description: 'Dung dịch trung tính chuyên dụng bảo vệ cao su' },
    ]
  },
  {
    id: '3',
    type: ServiceType.CURTAIN,
    name: 'Giặt Rèm Công Nghệ Đức',
    description: 'Tháo lắp trong ngày, công nghệ hấp thơm, là phẳng.',
    priceStart: 350000,
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&q=80&w=1200',
    icon: 'blinds',
    rating: 5.0,
    ratingCount: 42,
    duration: 'Trong ngày',
    packages: [
        { id: 'c1', name: 'Rèm Vải Thường (<15kg)', price: 350000, description: 'Giặt ướt, sấy khô, không bao gồm tháo lắp' },
        { id: 'c2', name: 'Gói Tiêu Chuẩn (Tính theo kg)', price: 45000, description: 'Giá/kg. Bao gồm tháo lắp và là hơi (Tối thiểu 10kg)' },
        { id: 'c3', name: 'Trọn Gói Căn Hộ 2PN', price: 1600000, description: 'Tháo lắp, Giặt hấp, Là hơi, Sửa chữa nhẹ', isPopular: true },
        { id: 'c4', name: 'Rèm Tráng Cao Su / Voan', price: 650000, description: 'Giặt tay kỹ thuật cao chống bong tróc lớp cao su' },
    ]
  },
  {
    id: '4',
    type: ServiceType.CARPET,
    name: 'Giặt Thảm Trang Trí',
    description: 'Chăm sóc sợi thảm cao cấp (Lông cừu, Len, Sợi dệt).',
    priceStart: 350000,
    image: 'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&q=80&w=1200',
    icon: 'rug',
    rating: 4.7,
    ratingCount: 38,
    duration: '45-60p',
    packages: [
        { id: 'cp1', name: 'Thảm Size S (< 1.6m)', price: 350000, description: 'Vệ sinh tại chỗ' },
        { id: 'cp2', name: 'Thảm Size M (1.6m - 2m)', price: 550000, description: 'Phù hợp thảm Sofa phòng khách', isPopular: true },
        { id: 'cp3', name: 'Thảm Size L (> 2m)', price: 750000, description: 'Máy chà sàn công nghiệp + Hút nước 3 motor' },
        { id: 'cp4', name: 'Thảm Lông Cừu / Tơ Tằm', price: 1200000, description: 'Hóa chất nhập khẩu Đức an toàn tuyệt đối' },
    ]
  },
  {
    id: '8',
    type: ServiceType.CAR_SEAT,
    name: 'Giặt Ghế & Nội Thất Ô Tô',
    description: 'Vệ sinh sâu ghế nỉ/da, trần, sàn. Khử mùi hôi.',
    priceStart: 600000,
    image: 'https://images.unsplash.com/photo-1601362840469-51e4d8d58785?auto=format&fit=crop&q=80&w=1200',
    icon: 'car_seat',
    rating: 4.9,
    ratingCount: 56,
    duration: '90-120p',
    packages: [
        { id: 'cs1', name: 'Xe 4-5 Chỗ (Ghế nỉ)', price: 600000, description: 'Giặt ghế nỉ, hút bụi sàn' },
        { id: 'cs2', name: 'Xe 7 Chỗ / SUV', price: 900000, description: 'Vệ sinh toàn bộ ghế, sàn, taplo, cánh cửa', isPopular: true },
        { id: 'cs3', name: 'Gói Spa Luxury', price: 1500000, description: 'Dưỡng da ghế, khử mùi Ozone, vệ sinh khoang máy' },
    ]
  },
  {
    id: '5',
    type: ServiceType.SHOE,
    name: 'Spa Giày Hiệu',
    description: 'Chăm sóc giày chuyên sâu, chiếu UV, phục hồi.',
    priceStart: 90000,
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&q=80&w=1200',
    icon: 'shoe',
    rating: 4.8,
    ratingCount: 215,
    duration: '48h',
    packages: [
        { id: 'sh1', name: 'Vệ sinh Sneaker Cơ bản', price: 90000, description: 'Làm sạch mặt ngoài, đế, dây giày' },
        { id: 'sh2', name: 'Giày Da / Suede Cao Cấp', price: 180000, description: 'Dùng dung dịch chuyên dụng Saphir/Crep', isPopular: true },
        { id: 'sh3', name: 'Repaint / Phục hồi màu', price: 350000, description: 'Sơn lại đế ố vàng, dặm màu da xước' },
    ]
  },
  {
      id: '9',
      type: ServiceType.BEDDING,
      name: 'Giặt Hấp Chăn Ga Gối',
      description: 'Giặt khô/giặt ướt cao cấp, là hơi tiêu chuẩn khách sạn 5 sao.',
      priceStart: 150000,
      image: 'https://images.unsplash.com/photo-1522771753035-0a153950c6b2?auto=format&fit=crop&q=80&w=1200',
      icon: 'bedding',
      rating: 4.9,
      ratingCount: 88,
      duration: 'Trong ngày',
      packages: [
          { id: 'bd1', name: 'Chăn/Ga Hè Thu (Cotton/Poly)', price: 150000, description: 'Giặt sạch, sấy thơm, gấp gọn' },
          { id: 'bd2', name: 'Chăn Lông Vũ / Ruột Mền', price: 250000, description: 'Giặt hấp nhẹ nhàng, tránh vón cục, tơi xốp' },
          { id: 'bd3', name: 'Set Chăn Ga Lụa / Tencel', price: 350000, description: 'Quy trình giặt tay/máy chế độ Delicate, là hơi áp suất thấp' },
      ]
  },
  {
      id: '10',
      type: ServiceType.FULL_HOUSE,
      name: 'Vệ Sinh Nhà Toàn Diện',
      description: 'Làm sạch chi tiết từng ngóc ngách, sau xây dựng hoặc định kỳ.',
      priceStart: 1800000,
      image: 'https://images.unsplash.com/photo-1581578731117-104f2a41272c?auto=format&fit=crop&q=80&w=1200',
      icon: 'full_house',
      rating: 4.8,
      ratingCount: 45,
      duration: '4-8h',
      packages: [
          { id: 'fh1', name: 'Căn Hộ Studio / 1PN', price: 1800000, description: 'Vệ sinh cơ bản sàn, kính, toilet, bếp' },
          { id: 'fh2', name: 'Căn Hộ 2PN (Deep Clean)', price: 2800000, description: 'Làm sạch sâu chi tiết, bao gồm nội thất liền tường' },
          { id: 'fh3', name: 'Căn Hộ 3PN / Penthouse', price: 4500000, description: 'Đội ngũ 3-4 người, máy móc công nghiệp chuyên dụng' },
          { id: 'fh4', name: 'Vệ Sinh Sau Xây Dựng', price: 35000, description: 'Giá/m2. Tẩy sơn, xi măng, hút bụi mịn toàn bộ nhà' },
      ]
  }
];

const PremiumSplashScreen = () => (
  <div className="flex flex-col h-screen items-center justify-center bg-gray-50 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-800 opacity-90"></div>
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-20"></div>
      
      <div className="relative z-10 flex flex-col items-center animate-fade-in-up">
          <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-[32px] flex items-center justify-center shadow-2xl border border-white/30 mb-6 animate-float-slow">
             <Sparkles className="w-12 h-12 text-white drop-shadow-md" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">Chuyên Giang</h1>
          <p className="text-blue-200 text-sm font-medium tracking-widest uppercase">Premium Cleaning Service</p>
      </div>

      <div className="absolute bottom-12 z-10">
          <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
      </div>
  </div>
);

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.HOME);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<PricingPackage | null>(null);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate initial loading
    setTimeout(() => setIsLoading(false), 2000);
    window.addEventListener('offline', () => setIsOffline(true));
    window.addEventListener('online', () => setIsOffline(false));
  }, []);

  const handleSelectService = (service: ServiceItem) => {
    setSelectedService(service);
    setSelectedPackage(service.packages && service.packages.length > 0 ? service.packages[0] : null);
    setCurrentView(ViewState.SERVICE_DETAIL);
  };

  const handleBookFromDetail = (pkg?: PricingPackage) => {
    if (pkg) setSelectedPackage(pkg);
    setCurrentView(ViewState.BOOKING);
  };

  const handleAISelectService = (serviceId: string) => {
      const service = SERVICES.find(s => s.id === serviceId);
      if (service) handleSelectService(service);
  };

  const renderContent = () => {
    switch (currentView) {
      case ViewState.HOME:
        return <HomeView services={SERVICES} onSelectService={handleSelectService} onChangeView={setCurrentView} />;
      case ViewState.SERVICE_DETAIL:
        return <ServiceDetailView service={selectedService} allServices={SERVICES} onSelectService={handleSelectService} onBack={() => setCurrentView(ViewState.HOME)} onBook={handleBookFromDetail} onChat={() => setCurrentView(ViewState.CHAT)} />;
      case ViewState.CHAT:
        return <ChatView onBack={() => setCurrentView(ViewState.HOME)} onNavigate={setCurrentView} onBookService={handleAISelectService} services={SERVICES} currentContext={{ currentView, selectedServiceName: selectedService?.name }} />;
      case ViewState.BOOKING:
        return <BookingView selectedService={selectedService} selectedPackage={selectedPackage} onBack={() => setCurrentView(ViewState.SERVICE_DETAIL)} onConfirm={() => setCurrentView(ViewState.TRACKING)} />;
      case ViewState.TRACKING:
        return <TrackingView />;
      case ViewState.PROFILE:
        return (
            <div className="flex flex-col items-center pt-safe px-4 animate-fade-in pb-32 bg-gray-50 min-h-screen">
                <div className="w-full flex justify-between items-center mb-6 mt-2">
                    <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Tài khoản</h1>
                    <button className="p-2 bg-white rounded-full shadow-sm text-gray-600 border border-gray-100 hover:bg-gray-50 active:scale-95 transition-transform"><Settings className="w-5 h-5" /></button>
                </div>
                
                {/* Premium Member Card (Black Card Design) */}
                <div className="w-full bg-[#1A1A1A] rounded-[24px] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.5)] p-6 mb-8 text-white relative overflow-hidden group">
                     {/* Textures */}
                     <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                     <div className="absolute -top-20 -right-20 w-64 h-64 bg-gradient-to-br from-yellow-400 to-yellow-600 rounded-full blur-[80px] opacity-20 group-hover:opacity-30 transition-opacity duration-700"></div>
                     
                     <div className="relative z-10 flex items-center gap-5">
                        <div className="w-16 h-16 rounded-full border-[3px] border-yellow-500/30 p-1 shadow-lg shadow-black/50">
                            <img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100" className="w-full h-full rounded-full object-cover" />
                        </div>
                        <div>
                            <h2 className="font-bold text-xl text-white tracking-wide">Nguyễn Văn A</h2>
                            <div className="flex items-center gap-1.5 mt-1">
                                <Crown className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-200 text-sm font-bold tracking-wider uppercase">Gold Member</span>
                            </div>
                        </div>
                     </div>
                     <div className="mt-8 flex justify-between items-end relative z-10">
                         <div>
                             <p className="text-gray-500 text-[10px] font-bold uppercase tracking-widest mb-1">Điểm tích lũy</p>
                             <p className="text-3xl font-mono text-white tracking-tighter">1,250 <span className="text-sm text-gray-500 font-sans font-normal">pts</span></p>
                         </div>
                         <button className="bg-gradient-to-r from-yellow-600 to-yellow-500 text-black px-5 py-2 rounded-full text-xs font-bold shadow-lg shadow-yellow-500/20 active:scale-95 transition-transform hover:shadow-yellow-500/40">Đổi quà</button>
                     </div>
                </div>

                {/* Settings List */}
                <div className="w-full space-y-4">
                    <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
                         {[
                            { icon: User, label: 'Thông tin cá nhân', sub: 'Chỉnh sửa hồ sơ' },
                            { icon: CreditCard, label: 'Phương thức thanh toán', sub: 'Visa, Momo, VNPay' },
                            { icon: ShieldCheck, label: 'Chính sách bảo mật', sub: null },
                        ].map((item, idx) => (
                            <button key={idx} className="w-full p-4 flex items-center justify-between border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-gray-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                                    <item.icon className="w-5 h-5" />
                                    </div>
                                    <div className="text-left">
                                        <span className="block font-semibold text-gray-800 text-sm">{item.label}</span>
                                        {item.sub && <span className="block text-xs text-gray-400 mt-0.5">{item.sub}</span>}
                                    </div>
                                </div>
                                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                            </button>
                        ))}
                    </div>

                    <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
                        {[
                            { icon: Phone, label: 'Liên hệ hỗ trợ', sub: '0368.405.694' },
                            { icon: LogOut, label: 'Đăng xuất', sub: null, danger: true },
                        ].map((item, idx) => (
                            <button key={idx} className="w-full p-4 flex items-center justify-between border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors group">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${item.danger ? 'bg-red-50 text-red-500' : 'bg-gray-50 text-gray-600 group-hover:bg-blue-50 group-hover:text-blue-600'}`}>
                                    <item.icon className="w-5 h-5" />
                                    </div>
                                    <div className="text-left">
                                        <span className={`block font-semibold text-sm ${item.danger ? 'text-red-600' : 'text-gray-800'}`}>{item.label}</span>
                                        {item.sub && <span className="block text-xs text-gray-400 mt-0.5">{item.sub}</span>}
                                    </div>
                                </div>
                                <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                            </button>
                        ))}
                    </div>
                </div>
                
                <p className="mt-8 text-xs text-gray-400 font-medium opacity-60">Phiên bản Ultimate 3.1.0</p>
            </div>
        );
      default: return null;
    }
  };

  if (isLoading) return <PremiumSplashScreen />;

  return (
    <div className="bg-[#E5E7EB] min-h-screen flex items-center justify-center font-sans overflow-hidden">
      <div className="w-full max-w-[430px] bg-white h-[100dvh] md:h-[880px] md:rounded-[48px] shadow-2xl overflow-hidden relative flex flex-col md:border-[10px] md:border-gray-900 ring-1 ring-black/5">
        {isOffline && (
            <div className="absolute top-0 w-full bg-red-500 text-white text-xs font-bold py-2 text-center z-[100] flex items-center justify-center gap-2 shadow-md">
                <WifiOff className="w-3 h-3" /> Kết nối mạng bị gián đoạn
            </div>
        )}
        <div className="flex-1 overflow-hidden relative">
           <Suspense fallback={<PremiumSplashScreen />}>
              {renderContent()}
           </Suspense>
        </div>
        {(currentView === ViewState.HOME || currentView === ViewState.TRACKING || currentView === ViewState.PROFILE) && (
          <BottomNavigation currentView={currentView} setView={setCurrentView} />
        )}
      </div>
    </div>
  );
};

export default App;