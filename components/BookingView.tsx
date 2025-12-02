
import React, { useState } from 'react';
import { ServiceItem, PricingPackage } from '../types';
import { Calendar, Clock, MapPin, ChevronLeft, CreditCard, Crosshair, X, Package, Phone, CheckCircle2, QrCode, Copy, Download, ChevronRight } from 'lucide-react';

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
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'QR'>('CASH');
  
  // Celebration State
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  if (!selectedService) return null;

  const displayPrice = selectedPackage ? selectedPackage.price : selectedService.priceStart;
  const displayName = selectedPackage ? `${selectedService.name} - ${selectedPackage.name}` : selectedService.name;

  // VietQR Config
  const BANK_ID = 'TCB'; // Techcombank
  const ACCOUNT_NO = '2726788888';
  const ACCOUNT_NAME = 'GIANG VAN CHUYEN';
  const DESCRIPTION = `CG ${selectedService.id} ${selectedPackage?.id || ''}`;
  const qrUrl = `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact.png?amount=${displayPrice}&addInfo=${encodeURIComponent(DESCRIPTION)}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`;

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

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Could add toast here
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-safe animate-fade-in relative font-sans flex flex-col">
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
              
              <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-8 animate-[bounce_1s_infinite] shadow-lg shadow-green-100">
                  <CheckCircle2 className="w-12 h-12 text-green-500" />
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2 animate-slide-up">Đặt lịch thành công!</h2>
              <p className="text-gray-500 mb-10 animate-slide-up max-w-[80%]" style={{ animationDelay: '100ms' }}>Cảm ơn bạn đã tin chọn dịch vụ Chuyên Giang Premium.</p>
              
              <div className="bg-white p-6 rounded-3xl w-full max-w-xs border border-gray-100 shadow-xl animate-slide-up" style={{ animationDelay: '200ms' }}>
                  <p className="text-[10px] text-gray-400 uppercase font-bold mb-2 tracking-widest">MÃ ĐƠN HÀNG</p>
                  <p className="text-3xl font-bold text-blue-600 tracking-widest font-mono">#CG88392</p>
              </div>
          </div>
      )}

      {/* Loading Overlay */}
      {isProcessing && (
          <div className="fixed inset-0 z-[90] bg-black/60 backdrop-blur-md flex items-center justify-center flex-col text-white">
              <div className="w-16 h-16 border-4 border-white/20 border-t-white rounded-full animate-spin mb-6"></div>
              <p className="font-bold text-lg">Đang xử lý đơn hàng...</p>
          </div>
      )}

      {/* Header */}
      <div className="px-5 pt-safe pb-4 flex items-center gap-4 bg-white sticky top-0 z-20 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)]">
        <button onClick={onBack} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 rounded-full active:bg-gray-100 transition-colors -ml-2">
          <ChevronLeft className="w-6 h-6 text-gray-700" />
        </button>
        <h1 className="text-xl font-bold text-gray-800">Thông tin đặt lịch</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6 pb-32">
        {/* Section 1: Service Summary */}
        <div className="space-y-3">
             <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Dịch vụ đã chọn</h3>
             <div className="bg-white p-5 rounded-3xl shadow-sm border border-gray-100 space-y-4">
                 <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
                        <Package className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-bold text-gray-400 mb-1">Gói dịch vụ</label>
                        <div className="font-bold text-gray-800 text-sm leading-snug">{displayName}</div>
                    </div>
                 </div>
                 <div className="w-full h-px bg-gray-50"></div>
                 <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-green-600 shrink-0">
                        <CreditCard className="w-6 h-6" />
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-bold text-gray-400 mb-1">Tổng chi phí dự kiến</label>
                        <div className="font-bold text-blue-600 text-lg">{displayPrice.toLocaleString()}đ</div>
                    </div>
                 </div>
             </div>
        </div>

        {/* Section 2: Location */}
        <div className="space-y-3">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Địa điểm & Thời gian</h3>
            <div className="bg-white p-2 rounded-3xl shadow-sm border border-gray-100">
                {/* Address Input */}
                <div className="p-3">
                    <div className="relative">
                        <input 
                            type="text" 
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            placeholder="Nhập địa chỉ nhà..." 
                            className="w-full pl-12 pr-12 py-4 bg-gray-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 text-sm font-medium transition-all"
                        />
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                        <button 
                            type="button" 
                            onClick={handleGetCurrentLocation} 
                            className={`absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-xl active:scale-95 transition-all ${isLocating ? 'bg-blue-100 text-blue-600' : 'bg-white text-gray-400 shadow-sm'}`}
                        >
                            <Crosshair className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                    <button onClick={() => setShowMapModal(true)} className="mt-2 text-xs font-bold text-blue-600 flex items-center gap-1 pl-1 hover:underline">
                        Chọn trên bản đồ <ChevronRight className="w-3 h-3" />
                    </button>
                </div>

                <div className="w-full h-px bg-gray-50 mx-2"></div>

                {/* Date & Time */}
                <div className="grid grid-cols-2 gap-2 p-3">
                    <div className="relative">
                        <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input type="date" className="w-full pl-10 pr-2 py-3 bg-gray-50 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none" />
                    </div>
                    <div className="relative">
                        <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <select className="w-full pl-10 pr-4 py-3 bg-gray-50 rounded-xl text-sm font-medium focus:ring-2 focus:ring-blue-500 outline-none appearance-none bg-transparent">
                            <option>08:00</option>
                            <option>10:00</option>
                            <option>14:00</option>
                            <option>16:00</option>
                        </select>
                    </div>
                </div>
            </div>
        </div>

        {/* Section 3: Note */}
        <div className="space-y-3">
             <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Ghi chú thêm</h3>
             <textarea 
               rows={3} 
               placeholder="Ví dụ: Nhà có trẻ nhỏ, vui lòng gọi trước khi đến..." 
               className="w-full p-4 bg-white rounded-3xl shadow-sm border border-gray-100 focus:ring-2 focus:ring-blue-500 outline-none text-sm resize-none"
             ></textarea>
        </div>

        {/* Section 4: Payment */}
        <div className="space-y-3">
             <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wide">Thanh toán</h3>
             <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100">
                 <div className="grid grid-cols-2 gap-4 mb-4">
                    <button 
                      type="button" 
                      onClick={() => setPaymentMethod('CASH')}
                      className={`h-20 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all active:scale-95 ${paymentMethod === 'CASH' ? 'border-blue-600 bg-blue-50/50 text-blue-700' : 'border-gray-100 bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                    >
                       <CreditCard className={`w-6 h-6 ${paymentMethod === 'CASH' ? 'text-blue-600' : 'text-gray-400'}`} />
                       <span className="font-bold text-xs">Tiền mặt</span>
                    </button>
                    <button 
                      type="button" 
                      onClick={() => setPaymentMethod('QR')}
                      className={`h-20 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all active:scale-95 ${paymentMethod === 'QR' ? 'border-blue-600 bg-blue-50/50 text-blue-700' : 'border-gray-100 bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
                    >
                       <QrCode className={`w-6 h-6 ${paymentMethod === 'QR' ? 'text-blue-600' : 'text-gray-400'}`} />
                       <span className="font-bold text-xs">QR Code</span>
                    </button>
                 </div>

                 {/* Dynamic VietQR Display */}
                 {paymentMethod === 'QR' && (
                    <div className="bg-blue-50/50 rounded-2xl p-4 border border-blue-100 animate-slide-up">
                        <div className="flex flex-col items-center">
                            <div className="bg-white p-3 rounded-2xl shadow-sm mb-4">
                                <img src={qrUrl} alt="VietQR Payment" className="w-48 h-auto mix-blend-multiply" />
                            </div>
                            <div className="text-center mb-4 w-full">
                                <p className="font-bold text-gray-900 text-sm">GIANG VAN CHUYEN</p>
                                <button className="mx-auto mt-1 px-3 py-1 bg-white border border-blue-200 rounded-full text-blue-600 font-bold text-lg font-mono flex items-center gap-2 active:scale-95 transition-transform shadow-sm" onClick={() => copyToClipboard(ACCOUNT_NO)}>
                                    {ACCOUNT_NO} <Copy className="w-4 h-4" />
                                </button>
                                <p className="text-xs text-gray-500 mt-1">Techcombank (TCB)</p>
                            </div>
                            <div className="flex gap-3 w-full">
                                <button className="flex-1 bg-white border border-gray-200 py-3 rounded-xl text-xs font-bold text-gray-700 flex items-center justify-center gap-2 hover:bg-gray-50 active:scale-95 transition-all" onClick={() => copyToClipboard(ACCOUNT_NO)}>
                                    <Copy className="w-4 h-4" /> Sao chép STK
                                </button>
                                <a href={qrUrl} download="payment_qr.png" className="flex-1 bg-blue-600 border border-blue-600 py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2 hover:bg-blue-700 active:scale-95 transition-all shadow-lg shadow-blue-200">
                                    <Download className="w-4 h-4" /> Tải ảnh QR
                                </a>
                            </div>
                        </div>
                    </div>
                 )}
             </div>
        </div>
        
        {/* Support Text */}
        <div className="text-center pt-4 pb-4">
            <p className="text-gray-400 text-xs mb-2">Gặp khó khăn khi đặt lịch?</p>
            <a href="tel:0368405694" className="inline-flex items-center gap-2 text-gray-600 font-bold text-sm bg-white px-4 py-2 rounded-full border border-gray-200 shadow-sm hover:text-blue-600">
                <Phone className="w-4 h-4" /> 0368.405.694
            </a>
        </div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-200 p-4 pb-safe z-30 flex items-center justify-between shadow-[0_-10px_30px_rgba(0,0,0,0.05)] max-w-[430px] mx-auto">
          <div className="flex flex-col">
             <span className="text-[10px] text-gray-500 uppercase font-bold tracking-wide">Thanh toán</span>
             <span className="text-xl font-bold text-blue-600">{displayPrice.toLocaleString()}đ</span>
          </div>
          <button 
            onClick={handleBookingSubmit}
            disabled={isProcessing}
            className="bg-gray-900 text-white font-bold py-4 px-8 rounded-2xl shadow-xl shadow-gray-400/50 hover:bg-black transition-all active:scale-[0.98] text-sm flex items-center gap-2 min-w-[180px] justify-center"
          >
            {isProcessing ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
                <>Xác nhận <ChevronRight className="w-4 h-4" /></>
            )}
          </button>
      </div>

      {/* Map Modal */}
      {showMapModal && (
        <div className="fixed inset-0 z-50 flex flex-col bg-white animate-slide-up">
           <div className="pt-safe px-4 pb-4 flex justify-between items-center bg-white z-10">
              <h3 className="font-bold text-lg">Chọn vị trí</h3>
              <button onClick={() => setShowMapModal(false)} className="p-2 bg-gray-100 rounded-full hover:bg-gray-200"><X className="w-6 h-6" /></button>
           </div>
           <div className="flex-1 relative bg-gray-100 flex items-center justify-center overflow-hidden">
               {/* Grid Pattern */}
               <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
               <div className="text-gray-400 text-sm font-medium">Map Simulation</div>
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -mt-8 flex flex-col items-center">
                   <div className="bg-white px-3 py-1.5 rounded-lg shadow-md text-xs font-bold mb-2 whitespace-nowrap">Vị trí của bạn</div>
                   <MapPin className="w-10 h-10 text-red-600 drop-shadow-lg" />
                   <div className="w-3 h-3 bg-black/20 rounded-full blur-sm mt-1"></div>
               </div>
           </div>
           <div className="p-6 bg-white rounded-t-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.1)] -mt-6 relative z-10 pb-safe">
               <div className="mb-6">
                  <p className="font-bold text-gray-900 text-lg mb-1">123 Đường Nguyễn Văn Huyên</p>
                  <p className="text-sm text-gray-500">Cầu Giấy, Hà Nội</p>
               </div>
               <button onClick={handleMapConfirm} className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-blue-200 text-sm active:scale-[0.98] transition-transform">
                   Xác nhận vị trí này
               </button>
           </div>
        </div>
      )}
    </div>
  );
};
