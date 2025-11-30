
import React, { useState } from 'react';
import { HomeView } from './components/HomeView';
import { ChatView } from './components/ChatView';
import { BookingView } from './components/BookingView';
import { TrackingView } from './components/TrackingView';
import { ServiceDetailView } from './components/ServiceDetailView';
import { BottomNavigation } from './components/Navigation';
import { ServiceType, ServiceItem, ViewState, PricingPackage } from './types';
import { User, QrCode, CreditCard, ChevronRight } from 'lucide-react';

const SERVICES: ServiceItem[] = [
  {
    id: '1',
    type: ServiceType.SOFA,
    name: 'Giặt Sofa Cao Cấp',
    description: 'Làm sạch sâu, khử khuẩn nano bạc, phục hồi màu sắc.',
    priceStart: 350000,
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800',
    icon: 'sofa',
    rating: 4.9,
    ratingCount: 128,
    duration: '60-90p',
    packages: [
      { id: 's1', name: 'Sofa Văng (2-3 chỗ)', price: 350000, description: 'Phù hợp cho sofa thẳng dài < 2.5m' },
      { id: 's2', name: 'Sofa Góc L Tiêu Chuẩn', price: 500000, description: 'Sofa góc kích thước tiêu chuẩn, phổ biến nhất', isPopular: true },
      { id: 's3', name: 'Sofa U / Tân Cổ Điển', price: 700000, description: 'Sofa kích thước lớn hoặc nhiều chi tiết' },
      { id: 's4', name: 'Combo Sofa + 2 Đôn', price: 600000, description: 'Gói tiết kiệm kèm ghế đôn' }
    ]
  },
  {
    id: '2',
    type: ServiceType.MATTRESS,
    name: 'Vệ sinh Đệm Ngủ',
    description: 'Loại bỏ mạt bụi, nấm mốc, an toàn cho da nhạy cảm.',
    priceStart: 350000,
    image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&q=80&w=800',
    icon: 'bed',
    rating: 4.8,
    ratingCount: 95,
    duration: '60p',
    packages: [
      { id: 'm1', name: 'Đệm đơn (1m2 - 1m4)', price: 350000, description: 'Vệ sinh 2 mặt, sấy khô' },
      { id: 'm2', name: 'Đệm đôi (1m6 - 1m8)', price: 450000, description: 'Vệ sinh sâu, khử khuẩn UV', isPopular: true },
      { id: 'm3', name: 'Đệm King Size (2m - 2m2)', price: 550000, description: 'Dành cho đệm kích thước lớn' }
    ]
  },
  {
    id: '3',
    type: ServiceType.CURTAIN,
    name: 'Giặt Rèm Công Nghệ Đức',
    description: 'Tháo lắp trong ngày, công nghệ hấp thơm, là phẳng.',
    priceStart: 350000,
    image: 'https://plus.unsplash.com/premium_photo-1680100256127-e73d3f1f3376?auto=format&fit=crop&q=80&w=800',
    icon: 'blinds',
    rating: 5.0,
    ratingCount: 42,
    duration: 'Trong ngày',
    packages: [
      { id: 'c1', name: 'Gói Tiêu Chuẩn (Rèm Vải)', price: 350000, description: 'Đơn giá tối thiểu cho < 7kg (Khoảng 1 bộ lớn).' },
      { id: 'c2', name: 'Rèm Tráng Cao Su / Blackout', price: 480000, description: 'Quy trình giặt khô bảo vệ lớp chống nắng cao cấp.', isPopular: true },
      { id: 'c3', name: 'Trọn Gói Căn Hộ 2PN', price: 1450000, description: 'Bao gồm tháo + giặt + là hơi + lắp đặt (Tối đa 20kg).' },
      { id: 'c4', name: 'Rèm Voan / Lụa (Giặt Tay)', price: 400000, description: 'Xử lý thủ công cho chất liệu mỏng, nhạy cảm.' }
    ]
  },
  {
    id: '4',
    type: ServiceType.CARPET,
    name: 'Giặt Thảm Trang Trí',
    description: 'Chăm sóc sợi thảm cao cấp (Lông cừu, Len, Sợi dệt).',
    priceStart: 350000,
    image: 'https://images.unsplash.com/photo-1600166898405-da9535204843?auto=format&fit=crop&q=80&w=800',
    icon: 'rug',
    rating: 4.7,
    ratingCount: 38,
    duration: '45-60p',
    packages: [
      { id: 'cp1', name: 'Thảm Size M (1.6m x 2.3m)', price: 350000, description: 'Kích thước tiêu chuẩn. Giặt sâu, sấy khô.' },
      { id: 'cp2', name: 'Thảm Size L (2.0m x 3.0m)', price: 550000, description: 'Thảm phòng khách rộng. Xử lý kỹ 2 mặt.', isPopular: true },
      { id: 'cp3', name: 'Thảm Lông Xù (Shaggy)', price: 600000, description: 'Quy trình đặc biệt làm tơi sợi, hút bụi 3 bước.' },
      { id: 'cp4', name: 'Thảm Lông Cừu / Len (Premium)', price: 850000, description: 'Dung dịch hữu cơ nhập khẩu, chải tơi sợi thủ công.' }
    ]
  },
  {
    id: '8',
    type: ServiceType.CAR_SEAT,
    name: 'Giặt Ghế & Nội Thất Ô Tô',
    description: 'Vệ sinh sâu ghế nỉ/da, trần, sàn. Khử mùi hôi nội thất.',
    priceStart: 500000,
    image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=800',
    icon: 'car_seat',
    rating: 4.9,
    ratingCount: 56,
    duration: '90-120p',
    packages: [
      { id: 'cs1', name: 'Xe 4-5 Chỗ (Ghế Nỉ/Da)', price: 500000, description: 'Giặt sạch ghế, hút bụi sàn, dưỡng bóng taplo.' },
      { id: 'cs2', name: 'Xe 7 Chỗ / SUV', price: 700000, description: 'Dành cho xe gia đình cỡ lớn.', isPopular: true },
      { id: 'cs3', name: 'Combo Nội Thất (Full Xe)', price: 1200000, description: 'Ghế + Sàn + Trần + Cánh cửa + Cốp xe + Dưỡng.' },
      { id: 'cs4', name: 'Dưỡng Da Cao Cấp (Sonax)', price: 900000, description: 'Làm mềm da, phục hồi độ đàn hồi bằng hóa chất Đức.' }
    ]
  },
  {
    id: '5',
    type: ServiceType.SHOE,
    name: 'Spa Giày Hiệu & Sneaker',
    description: 'Chăm sóc giày chuyên sâu, chiếu UV, phục hồi form dáng.',
    priceStart: 80000,
    image: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&q=80&w=800',
    icon: 'shoe',
    rating: 4.8,
    ratingCount: 215,
    duration: '24-48h',
    packages: [
      { id: 'sh1', name: 'Vệ sinh Sneaker Cơ Bản', price: 80000, description: 'Làm sạch bề mặt, đế, dây giày + Sấy UV.' },
      { id: 'sh2', name: 'Giày Da Lộn / Da Thật', price: 120000, description: 'Dung dịch chuyên dụng Saphir, dưỡng da.', isPopular: true },
      { id: 'sh3', name: 'Tẩy Ố Đế & Repaint', price: 250000, description: 'Phục hồi màu đế ố vàng, sơn lại chi tiết.' },
      { id: 'sh4', name: 'Combo 3 Đôi Bất Kỳ', price: 300000, description: 'Tiết kiệm 20% cho gia đình.' }
    ]
  },
  {
    id: '6',
    type: ServiceType.BEDDING,
    name: 'Giặt Hấp Chăn Ga Gối',
    description: 'Giặt riêng từng máy, nước giặt hữu cơ, sấy thơm.',
    priceStart: 120000,
    image: 'https://images.unsplash.com/photo-1616627781431-23b776aad6b2?auto=format&fit=crop&q=80&w=800',
    icon: 'bedding',
    rating: 4.9,
    ratingCount: 180,
    duration: 'Trong ngày',
    packages: [
      { id: 'bd1', name: 'Bộ Ga Gối (Cotton/Poly)', price: 120000, description: 'Giặt sấy tiệt trùng, gấp gọn.' },
      { id: 'bd2', name: 'Bộ Chăn Ga Lụa / Tencel', price: 250000, description: 'Chế độ giặt nhẹ, nước giặt trung tính, không co rút.', isPopular: true },
      { id: 'bd3', name: 'Giặt Ruột Chăn / Ruột Gối', price: 150000, description: 'Hút chân không miễn phí nếu khách yêu cầu.' },
      { id: 'bd4', name: 'Topper / Tấm Trải Đệm', price: 180000, description: 'Làm sạch sâu, loại bỏ mùi hôi ẩm.' }
    ]
  },
  {
    id: '7',
    type: ServiceType.FULL_HOUSE,
    name: 'Vệ Sinh Nhà Trọn Gói',
    description: 'Tổng vệ sinh nhà ở, căn hộ, sau xây dựng chi tiết.',
    priceStart: 1800000,
    image: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&q=80&w=800',
    icon: 'full_house',
    rating: 5.0,
    ratingCount: 24,
    duration: '4-8h',
    packages: [
      { id: 'fh1', name: 'Căn Hộ Studio / 1PN', price: 1800000, description: 'Tổng vệ sinh sàn, kính, toilet, bếp.' },
      { id: 'fh2', name: 'Căn Hộ 2PN (Deep Clean)', price: 2800000, description: 'Bao gồm hút bụi trần, tường, khe kẽ chi tiết.', isPopular: true },
      { id: 'fh3', name: 'Căn Hộ 3PN / Penhouse', price: 4500000, description: 'Đội 4-6 nhân viên, máy chà sàn công nghiệp.' },
      { id: 'fh4', name: 'Vệ Sinh Sau Xây Dựng', price: 35000, description: 'Đơn giá / m2 sàn. Tẩy sơn, xi măng, keo.' }
    ]
  }
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>(ViewState.HOME);
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedPackage, setSelectedPackage] = useState<PricingPackage | null>(null);
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  const handleSelectService = (service: ServiceItem) => {
    setSelectedService(service);
    const defaultPackage = service.packages.find(p => p.isPopular) || service.packages[0];
    setSelectedPackage(defaultPackage);
    setCurrentView(ViewState.SERVICE_DETAIL);
  };

  const handleBookFromDetail = (pkg?: PricingPackage) => {
    if (pkg) setSelectedPackage(pkg);
    setCurrentView(ViewState.BOOKING);
  };

  const handleBookingConfirm = () => {
    setTimeout(() => {
        setCurrentView(ViewState.TRACKING);
        setSelectedService(null);
        setSelectedPackage(null);
    }, 500);
  };

  const renderContent = () => {
    switch (currentView) {
      case ViewState.HOME:
        return (
          <HomeView 
            services={SERVICES} 
            onSelectService={handleSelectService}
            onChangeView={setCurrentView}
          />
        );
      case ViewState.SERVICE_DETAIL:
        return (
            <ServiceDetailView 
                service={selectedService} 
                allServices={SERVICES}
                onSelectService={handleSelectService}
                onBack={() => setCurrentView(ViewState.HOME)} 
                onBook={handleBookFromDetail} 
                onChat={() => setCurrentView(ViewState.CHAT)}
            />
        );
      case ViewState.CHAT:
        return <ChatView onBack={() => setCurrentView(ViewState.HOME)} />;
      case ViewState.BOOKING:
        return (
          <BookingView 
            selectedService={selectedService}
            selectedPackage={selectedPackage}
            onBack={() => setCurrentView(ViewState.SERVICE_DETAIL)}
            onConfirm={handleBookingConfirm}
          />
        );
      case ViewState.TRACKING:
        return <TrackingView />;
      case ViewState.PROFILE:
        return (
            <div className="flex flex-col items-center pt-10 px-6 animate-fade-in pb-32">
                <h1 className="text-2xl font-bold text-gray-800 mb-8">Thẻ thành viên</h1>
                
                {/* 3D Flip Card */}
                <div 
                    className="group w-full max-w-sm h-56 cursor-pointer perspective-1000"
                    onClick={() => setIsCardFlipped(!isCardFlipped)}
                >
                    <div className={`relative w-full h-full duration-700 transform-style-3d transition-transform ${isCardFlipped ? 'rotate-y-180' : ''}`}>
                        {/* Front */}
                        <div className="absolute w-full h-full backface-hidden bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-6 shadow-2xl shadow-blue-900/40 text-white flex flex-col justify-between overflow-hidden">
                             {/* Gold Texture Overlay */}
                             <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
                             
                             <div className="flex justify-between items-start relative z-10">
                                 <div>
                                     <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mb-1">Thành viên hạng</p>
                                     <h3 className="text-yellow-400 text-xl font-bold flex items-center gap-2">
                                         <span className="text-2xl">👑</span> GOLD MEMBER
                                     </h3>
                                 </div>
                                 <QrCode className="w-8 h-8 text-white opacity-80" />
                             </div>
                             
                             <div className="relative z-10">
                                 <p className="font-mono text-lg tracking-wider opacity-90 mb-2">**** **** **** 8839</p>
                                 <div className="flex justify-between items-end">
                                     <div>
                                         <p className="text-[10px] text-gray-400 uppercase">Chủ thẻ</p>
                                         <p className="font-bold">NGUYEN VAN A</p>
                                     </div>
                                     <div className="text-right">
                                         <p className="text-[10px] text-gray-400 uppercase">Điểm tích lũy</p>
                                         <p className="font-bold text-yellow-400">1,250 Điểm</p>
                                     </div>
                                 </div>
                             </div>
                        </div>

                        {/* Back */}
                        <div className="absolute w-full h-full backface-hidden rotate-y-180 bg-gradient-to-bl from-blue-900 to-slate-900 rounded-3xl p-6 shadow-2xl text-white flex flex-col justify-center items-center">
                            <div className="text-center">
                                <QrCode className="w-24 h-24 text-white mx-auto mb-4 bg-white p-2 rounded-lg" />
                                <p className="text-sm font-medium opacity-80">Quét mã để tích điểm</p>
                                <p className="text-xs text-gray-400 mt-2">Mã thành viên: CG-88392-VN</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Menu Options */}
                <div className="w-full mt-10 space-y-3">
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between cursor-pointer hover:bg-gray-50 active:scale-98 transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
                                <User className="w-5 h-5" />
                            </div>
                            <span className="font-bold text-gray-700">Thông tin cá nhân</span>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between cursor-pointer hover:bg-gray-50 active:scale-98 transition-all">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-purple-50 rounded-full flex items-center justify-center text-purple-600">
                                <CreditCard className="w-5 h-5" />
                            </div>
                            <span className="font-bold text-gray-700">Phương thức thanh toán</span>
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                    </div>
                </div>
            </div>
        );
      default:
        return <HomeView services={SERVICES} onSelectService={handleSelectService} onChangeView={setCurrentView} />;
    }
  };

  return (
    <div className="bg-gray-100 min-h-screen flex items-center justify-center font-sans">
      <div className="w-full max-w-[430px] bg-white h-[100dvh] md:h-[850px] md:rounded-[45px] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] overflow-hidden relative flex flex-col md:border-[8px] md:border-white">
        <div className="hidden md:flex justify-between items-center px-8 py-3 bg-white text-gray-800 text-xs font-bold z-50 absolute top-0 left-0 right-0">
            <span>09:41</span>
            <div className="flex gap-1.5">
                <div className="w-4 h-2.5 bg-gray-800 rounded-[2px]"></div>
                <div className="w-4 h-2.5 bg-gray-800 rounded-[2px]"></div>
                <div className="w-5 h-2.5 bg-gray-800 rounded-[2px]"></div>
            </div>
        </div>
        <div className="flex-1 overflow-y-auto no-scrollbar bg-slate-50 relative scroll-smooth md:pt-8">
           {renderContent()}
        </div>
        {(currentView === ViewState.HOME || currentView === ViewState.TRACKING || currentView === ViewState.PROFILE) && (
          <BottomNavigation currentView={currentView} setView={setCurrentView} />
        )}
      </div>
    </div>
  );
};

export default App;
