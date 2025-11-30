
import React, { useState } from 'react';
import { ServiceItem, PricingPackage } from '../types';
import { Calendar, Clock, MapPin, ChevronLeft, CreditCard, Crosshair, X, Package, Phone, CheckCircle2 } from 'lucide-react';

interface BookingViewProps {
  selectedService: ServiceItem | null;
  selectedPackage: PricingPackage | null;
  onBack: () => void;
  onConfirm: () => void;
}

export const BookingView: React.FC<BookingViewProps> = ({ selectedService, selectedPackage, onBack, onConfirm }) => {
  const [address, setAddress] = useState('');
  const [isLocating, setIsLocating] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);
  
  // Celebration State
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  if (!selectedService) return null;

  const displayPrice = selectedPackage ? selectedPackage.price : selectedService.priceStart;
  const displayName = selectedPackage ? `${selectedService.name} - ${selectedPackage.name}` : selectedService.name;

  const handleGetCurrentLocation = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setTimeout(() => {
            setAddress(`Toà S2.05, Vinhomes Ocean Park`);
            setIsLocating(false);
          }, 1500);
        },
        () => {
          setIsLocating(false);
        }
      );
    } else {
        setIsLocating(false);
    }
  };

  const handleMapConfirm = () => {
    setAddress("123 Đường Nguyễn Văn Huyên, Q. Cầu Giấy");
    setShowMapModal(false);
  };

  const handleBookingSubmit = () => {
      setIsProcessing(true);
      setTimeout(() => {
          setIsProcessing(false);
          setShowCelebration(true);
          // Auto close after 3s
          setTimeout(() => {
              setShowCelebration(false);
              onConfirm();
          }, 3500);
      }, 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-32 animate-fade-in relative font-sans">
      {/* Celebration Overlay */}
      {showCelebration && (
          <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center animate-fade-in text-center p-6">
              {/* Confetti Elements */}
              {[...Array(20)].map((_, i) => (
                  <div key={i} className="confetti" style={{ 
                      left: `${Math.random() * 100}%`, 
                      animationDelay: `${Math.random() * 2}s`,
                      backgroundColor: ['#3b82f6', '#f59e0b', '#ef4444', '#10b981'][Math.floor(Math.random() * 4)]
                  }}></div>
              ))}
              
              <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-6 animate-[bounce_1s_infinite]">
                  <CheckCircle2 className="w-12 h-12 text-green-500" />
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2 animate-slide-up">Đặt lịch thành công!</h2>
              <p className="text-gray-500 mb-8 animate-slide-up" style={{ animationDelay: '100ms' }}>Cảm ơn bạn đã tin chọn Chuyên Giang Premium.</p>
              
              <div className="bg-blue-50 p-6 rounded-2xl w-full max-w-xs border border-blue-100 animate-slide-up" style={{ animationDelay: '200ms' }}>
                  <p className="text-xs text-gray-500 uppercase font-bold mb-1">Mã đơn hàng</p>
                  <p className="text-2xl font-bold text-blue-600 tracking-widest">#CG88392</p>
              </div>
          </div>
      )}

      {/* Loading Overlay */}
      {isProcessing && (
          <div className="fixed inset-0 z-[90] bg-black/50 backdrop-blur-sm flex items-center justify-center flex-col text-white">
              <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="font-bold">Đang xử lý đơn hàng...</p>
          </div>
      )}

      {/* Header */}
      <div className="px-5 pt-10 pb-4 flex items-center gap-3 bg-white sticky top-0 z-20 shadow-sm">
        <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full active:bg-gray-200 transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-lg font-bold text-gray-800">Đặt dịch vụ</h1>
      </div>

      <div className="p-5 space-y-4">
        {/* Service Info - Read Only Inputs */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3">
             <div>
                 <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Dịch vụ</label>
                 <div className="relative">
                    <Package className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                        type="text" 
                        value={displayName} 
                        readOnly
                        className="w-full pl-9 pr-3 py-3 bg-gray-50 rounded-xl border border-gray-200 text-sm font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-100" 
                    />
                 </div>
             </div>
             <div>
                 <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Giá niêm yết</label>
                 <div className="relative">
                    <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                        type="text" 
                        value={`${displayPrice.toLocaleString()}đ`} 
                        readOnly
                        className="w-full pl-9 pr-3 py-3 bg-gray-50 rounded-xl border border-gray-200 text-sm font-bold text-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100" 
                    />
                 </div>
             </div>
        </div>

        {/* Location Card */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Địa điểm</label>
            <div className="relative">
              <input 
                type="text" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Nhập địa chỉ..." 
                className="w-full pl-3 pr-20 py-3 bg-gray-50 rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
              />
              <div className="absolute right-1 top-1/2 -translate-y-1/2 flex gap-1">
                 <button type="button" onClick={() => setShowMapModal(true)} className="p-2 text-gray-500 bg-white border border-gray-200 rounded-lg shadow-sm active:scale-95">
                    <MapPin className="w-4 h-4" />
                 </button>
                 <button type="button" onClick={handleGetCurrentLocation} className={`p-2 rounded-lg border border-gray-200 shadow-sm active:scale-95 ${isLocating ? 'text-blue-600 bg-blue-50' : 'text-gray-500 bg-white'}`}>
                    <Crosshair className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
                 </button>
              </div>
            </div>
        </div>

        {/* Time Card */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-2 gap-3">
             <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Ngày</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input type="date" className="w-full pl-9 pr-2 py-3 bg-gray-50 rounded-xl border border-gray-200 text-sm focus:border-blue-500 outline-none" />
                </div>
             </div>
             <div>
                <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Giờ</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <select className="w-full pl-9 pr-2 py-3 bg-gray-50 rounded-xl border border-gray-200 text-sm focus:border-blue-500 outline-none appearance-none bg-transparent">
                     <option>08:00</option>
                     <option>10:00</option>
                     <option>14:00</option>
                     <option>16:00</option>
                  </select>
                </div>
             </div>
        </div>

        {/* Note Card */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Ghi chú</label>
            <textarea 
              rows={2} 
              placeholder="Ghi chú cho nhân viên..." 
              className="w-full p-3 bg-gray-50 rounded-xl border border-gray-200 focus:border-blue-500 outline-none text-sm resize-none"
            ></textarea>
        </div>

        {/* Payment Card */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
             <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Thanh toán</label>
             <div className="grid grid-cols-2 gap-3">
                <button type="button" className="p-3 rounded-xl border-2 border-blue-600 bg-blue-50 flex items-center gap-2 justify-center transition-all active:scale-95">
                   <CreditCard className="w-4 h-4 text-blue-600" />
                   <span className="font-bold text-blue-700 text-sm">Tiền mặt</span>
                </button>
                <button type="button" className="p-3 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 flex items-center gap-2 justify-center transition-all active:scale-95 hover:bg-gray-100">
                   <span className="font-bold text-sm">QR Code</span>
                </button>
             </div>
        </div>
        
        {/* Support Text */}
        <div className="text-center mt-2">
            <a href="tel:0368405694" className="inline-flex items-center gap-1.5 text-blue-600 font-bold text-xs bg-blue-50 px-3 py-1.5 rounded-full border border-blue-100">
                <Phone className="w-3 h-3" /> Hotline 0368.405.694
            </a>
        </div>
      </div>

      <div className="fixed bottom-0 left-0 w-full bg-white p-4 border-t border-gray-100 pb-8 flex items-center justify-between z-30 max-w-[430px] mx-auto right-0 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]">
          <div>
             <p className="text-gray-400 text-[10px] font-bold uppercase">Tổng cộng</p>
             <p className="text-xl font-bold text-blue-600 leading-none">{displayPrice.toLocaleString()}đ</p>
          </div>
          <button 
            onClick={handleBookingSubmit}
            disabled={isProcessing}
            className="bg-gray-900 text-white font-bold py-3.5 px-8 rounded-xl shadow-lg hover:bg-black transition-all active:scale-95 text-sm flex items-center gap-2"
          >
            {isProcessing ? (
                <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Đang xử lý...
                </>
            ) : (
                'Xác nhận đặt lịch'
            )}
          </button>
      </div>

      {showMapModal && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white">
           <div className="p-4 pt-10 flex justify-between items-center shadow-sm bg-white z-10 border-b border-gray-100">
              <h3 className="font-bold text-lg">Chọn vị trí</h3>
              <button onClick={() => setShowMapModal(false)} className="p-2 bg-gray-100 rounded-full"><X className="w-5 h-5" /></button>
           </div>
           <div className="flex-1 relative bg-gray-100 flex items-center justify-center">
               <div className="text-gray-400 text-sm">Map View Placeholder</div>
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -mt-4"><MapPin className="w-10 h-10 text-red-600 animate-bounce" /></div>
           </div>
           <div className="p-5 bg-white border-t rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.1)] -mt-6 relative z-10 pb-8">
               <div className="mb-4">
                  <p className="font-bold text-gray-800 text-lg">123 Đường Nguyễn Văn Huyên</p>
                  <p className="text-sm text-gray-500">Cầu Giấy, Hà Nội</p>
               </div>
               <button onClick={handleMapConfirm} className="w-full bg-blue-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-200 text-sm active:scale-95 transition-transform">Xác nhận vị trí</button>
           </div>
        </div>
      )}
    </div>
  );
};
