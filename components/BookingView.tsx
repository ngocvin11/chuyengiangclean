import React, { useState, useEffect } from 'react';
import { ServiceItem, PricingPackage } from '../types';
import { Calendar, Clock, MapPin, ChevronLeft, ChevronRight, CheckCircle2, CreditCard, Wallet, FileText, Sparkles, Copy, Download, User, Phone, Navigation, Sun, Moon } from 'lucide-react';
import { playSound } from '../services/soundService';

interface BookingViewProps {
  selectedService: ServiceItem | null;
  selectedPackage: PricingPackage | null;
  onBack: () => void;
  onConfirm: () => void;
}

export const BookingView: React.FC<BookingViewProps> = ({ selectedService, selectedPackage, onBack, onConfirm }) => {
  // Contact Info
  const [name, setName] = useState('Nguyễn Văn A');
  const [phoneNumber, setPhoneNumber] = useState('0912345678');
  
  // Address & Location
  const [address, setAddress] = useState('');
  
  // Schedule
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedTime, setSelectedTime] = useState('09:00');
  
  // Payment & Note
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'TRANSFER'>('CASH');
  const [note, setNote] = useState('');
  
  // UI States
  const [isProcessing, setIsProcessing] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  if (!selectedService) return null;
  const displayPrice = selectedPackage ? selectedPackage.price : selectedService.priceStart;

  // VietQR Configuration
  const BANK_ID = 'TCB'; // Techcombank
  const ACCOUNT_NO = '2726788888';
  const ACCOUNT_NAME = 'GIANG VAN CHUYEN';
  const qrUrl = `https://img.vietqr.io/image/${BANK_ID}-${ACCOUNT_NO}-compact.png?amount=${displayPrice}&addInfo=CG ${selectedService.name}&accountName=${encodeURIComponent(ACCOUNT_NAME)}`;

  // --- Date Picker Logic ---
  const nextDays = Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() + i);
      return d;
  });

  const getDayLabel = (date: Date) => {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      if (date.toDateString() === today.toDateString()) return 'Hôm nay';
      if (date.toDateString() === tomorrow.toDateString()) return 'Ngày mai';
      
      const days = ['CN', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
      return days[date.getDay()];
  };

  // --- Time Picker Logic ---
  const morningSlots = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30'];
  const afternoonSlots = ['13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'];
  
  // High-end locations suggestions
  const suggestedLocations = ["Vinhomes Ocean Park", "Times City", "Royal City", "Ecopark", "Ciputra", "Smart City"];

  const handleUseCurrentLocation = () => {
      playSound('pop');
      setAddress("Toà S2.05, Vinhomes Ocean Park, Gia Lâm, Hà Nội");
  };

  const handleBookingSubmit = () => {
      playSound('click');
      if (!name.trim() || !phoneNumber.trim()) {
          alert("Vui lòng nhập thông tin liên hệ.");
          return;
      }
      if (!address.trim()) {
          alert("Vui lòng nhập địa chỉ.");
          return;
      }
      setIsProcessing(true);
      setTimeout(() => {
          setIsProcessing(false);
          setShowCelebration(true);
          playSound('success');
          setTimeout(() => { setShowCelebration(false); onConfirm(); }, 3000);
      }, 1500);
  };

  const copyToClipboard = (text: string) => {
      navigator.clipboard.writeText(text);
      playSound('pop');
      alert(`Đã sao chép: ${text}`);
  };

  return (
    <div className="h-full bg-[#F3F4F6] flex flex-col font-sans animate-fade-in relative overflow-hidden">
      {/* Celebration Overlay */}
      {showCelebration && (
          <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center animate-fade-in">
              <div className="confetti" style={{ left: '20%' }}></div><div className="confetti" style={{ left: '50%', animationDelay: '0.5s' }}></div><div className="confetti" style={{ left: '80%', animationDelay: '1s' }}></div>
              <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mb-6 animate-pop-in shadow-xl shadow-green-100">
                <CheckCircle2 className="w-12 h-12 text-green-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Đặt lịch thành công!</h2>
              <p className="text-gray-500 text-sm text-center px-8">Kỹ thuật viên sẽ liên hệ với bạn trong vòng 15 phút để xác nhận.</p>
          </div>
      )}

      {/* Header */}
      <div className="px-5 pt-safe pb-4 bg-white flex items-center gap-4 sticky top-0 z-20 shadow-[0_4px_20px_-10px_rgba(0,0,0,0.05)] border-b border-gray-100/50">
        <button onClick={() => { playSound('click'); onBack(); }} className="p-2 -ml-2 hover:bg-gray-50 rounded-full text-gray-600 active:scale-95 transition-transform"><ChevronLeft className="w-6 h-6" /></button>
        <h1 className="text-lg font-bold text-gray-900 tracking-tight">Xác nhận đặt lịch</h1>
      </div>

      <div className="flex-1 overflow-y-auto pb-safe scroll-smooth">
        <div className="p-5 space-y-6">
            
            {/* 1. Service Block */}
            <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 overflow-hidden relative group">
                 <div className="flex gap-4 relative z-10">
                     <div className="w-16 h-16 rounded-2xl bg-gray-100 overflow-hidden shrink-0 shadow-inner">
                         <img src={selectedService.image} className="w-full h-full object-cover" />
                     </div>
                     <div className="flex-1">
                         <h3 className="font-bold text-gray-800 leading-tight text-sm mb-1">{selectedService.name}</h3>
                         <p className="text-sm text-blue-600 font-bold mb-2">{selectedPackage?.name}</p>
                         <div className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-gray-50 rounded-lg border border-gray-100">
                             <Clock className="w-3 h-3 text-gray-400" />
                             <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wide">{selectedService.duration}</span>
                         </div>
                     </div>
                 </div>
            </div>

            {/* 2. Contact & Location Block */}
            <div className="space-y-4">
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Thông tin liên hệ</h2>
                <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
                    <div className="p-4 border-b border-gray-50 flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500"><User className="w-4 h-4" /></div>
                        <div className="flex-1">
                            <label className="text-[10px] text-gray-400 font-bold uppercase block mb-0.5">Họ và tên</label>
                            <input 
                                value={name} 
                                onChange={(e) => setName(e.target.value)} 
                                className="w-full outline-none text-sm font-semibold text-gray-800 bg-transparent placeholder:font-normal" 
                                placeholder="Nhập họ tên" 
                            />
                        </div>
                    </div>
                    <div className="p-4 border-b border-gray-50 flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500"><Phone className="w-4 h-4" /></div>
                        <div className="flex-1">
                            <label className="text-[10px] text-gray-400 font-bold uppercase block mb-0.5">Số điện thoại</label>
                            <input 
                                value={phoneNumber} 
                                onChange={(e) => setPhoneNumber(e.target.value)} 
                                className="w-full outline-none text-sm font-semibold text-gray-800 bg-transparent placeholder:font-normal" 
                                placeholder="Nhập số điện thoại" 
                                type="tel"
                            />
                        </div>
                    </div>
                    <div className="p-4 flex items-start gap-4">
                        <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 shrink-0"><MapPin className="w-4 h-4" /></div>
                        <div className="flex-1">
                             <div className="flex justify-between items-center mb-1">
                                <label className="text-[10px] text-gray-400 font-bold uppercase">Địa chỉ</label>
                                <button onClick={handleUseCurrentLocation} className="text-[10px] font-bold text-blue-600 flex items-center gap-1 active:scale-95 transition-transform"><Navigation className="w-3 h-3" /> Định vị</button>
                             </div>
                             <input 
                                value={address} 
                                onChange={(e) => setAddress(e.target.value)} 
                                className="w-full outline-none text-sm font-semibold text-gray-800 bg-transparent placeholder:font-normal min-h-[40px] resize-none" 
                                placeholder="Số nhà, Tên toà nhà, Khu đô thị..." 
                             />
                             {/* Quick Tags */}
                             <div className="flex gap-2 flex-wrap mt-3">
                                {suggestedLocations.map((loc, idx) => (
                                    <button 
                                        key={idx} 
                                        onClick={() => { playSound('click'); setAddress(prev => prev ? `${prev}, ${loc}` : loc); }}
                                        className="text-[10px] bg-gray-50 border border-gray-100 rounded-lg px-2.5 py-1.5 text-gray-600 hover:border-blue-200 hover:text-blue-600 transition-colors active:scale-95"
                                    >
                                        {loc}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. Schedule Block */}
            <div className="space-y-4">
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Thời gian</h2>
                <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100">
                    <div className="flex gap-2 overflow-x-auto no-scrollbar pb-4 -mx-2 px-2 snap-x">
                        {nextDays.map((date, idx) => {
                            const isSelected = date.toDateString() === selectedDate.toDateString();
                            return (
                                <button 
                                    key={idx}
                                    onClick={() => { playSound('click'); setSelectedDate(date); }}
                                    className={`flex flex-col items-center justify-center min-w-[64px] h-[72px] rounded-2xl border transition-all snap-center ${isSelected ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-gray-50 border-transparent text-gray-400 hover:bg-gray-100'}`}
                                >
                                    <span className={`text-[10px] font-bold mb-0.5 uppercase ${isSelected ? 'text-blue-200' : 'opacity-60'}`}>{getDayLabel(date)}</span>
                                    <span className="text-xl font-bold tracking-tight">{date.getDate()}</span>
                                </button>
                            );
                        })}
                    </div>
                    
                    <div className="grid grid-cols-4 gap-2 pt-2 border-t border-gray-50">
                        {(['08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'] as const).map(time => {
                             const isSelected = time === selectedTime;
                             return (
                                <button
                                    key={time}
                                    onClick={() => { playSound('click'); setSelectedTime(time); }}
                                    className={`py-2 rounded-xl text-xs font-bold border transition-all ${isSelected ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-gray-200 text-gray-500'}`}
                                >
                                    {time}
                                </button>
                             );
                        })}
                    </div>
                </div>
            </div>

            {/* 4. Payment Block */}
            <div className="space-y-4">
                <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Thanh toán</h2>
                <div className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden">
                    <button 
                        onClick={() => { playSound('click'); setPaymentMethod('CASH'); }}
                        className={`w-full p-4 flex items-center gap-4 border-b border-gray-50 transition-colors ${paymentMethod === 'CASH' ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}
                    >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${paymentMethod === 'CASH' ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-400 border-gray-200'}`}>
                            <Wallet className="w-5 h-5" />
                        </div>
                        <div className="flex-1 text-left">
                            <span className={`block font-bold text-sm ${paymentMethod === 'CASH' ? 'text-blue-900' : 'text-gray-800'}`}>Tiền mặt</span>
                            <span className="block text-xs text-gray-400">Thanh toán sau khi hoàn thành</span>
                        </div>
                        {paymentMethod === 'CASH' && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
                    </button>
                    <button 
                        onClick={() => { playSound('click'); setPaymentMethod('TRANSFER'); }}
                        className={`w-full p-4 flex items-center gap-4 transition-colors ${paymentMethod === 'TRANSFER' ? 'bg-blue-50/50' : 'hover:bg-gray-50'}`}
                    >
                         <div className={`w-10 h-10 rounded-full flex items-center justify-center border ${paymentMethod === 'TRANSFER' ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-400 border-gray-200'}`}>
                            <CreditCard className="w-5 h-5" />
                        </div>
                        <div className="flex-1 text-left">
                            <span className={`block font-bold text-sm ${paymentMethod === 'TRANSFER' ? 'text-blue-900' : 'text-gray-800'}`}>Chuyển khoản / QR</span>
                            <span className="block text-xs text-gray-400">Thanh toán ngay</span>
                        </div>
                        {paymentMethod === 'TRANSFER' && <CheckCircle2 className="w-5 h-5 text-blue-600" />}
                    </button>
                </div>

                {/* QR Code Detail */}
                {paymentMethod === 'TRANSFER' && (
                    <div className="mt-4 bg-white rounded-[24px] border border-blue-100 p-6 shadow-sm flex flex-col items-center text-center animate-fade-in-up">
                        <div className="bg-white p-2 rounded-2xl shadow-md border border-gray-100 mb-4">
                            <img src={qrUrl} alt="VietQR" className="w-40 h-40 object-contain" />
                        </div>
                        <p className="text-sm font-bold text-gray-800 mb-1">GIANG VAN CHUYEN</p>
                        <div className="flex items-center gap-2 mb-4 bg-gray-50 px-3 py-1 rounded-lg border border-gray-100">
                            <p className="text-sm text-gray-600 font-mono tracking-wider">{ACCOUNT_NO}</p>
                            <button onClick={() => copyToClipboard(ACCOUNT_NO)} className="text-blue-600 hover:bg-blue-100 p-1 rounded"><Copy className="w-3 h-3" /></button>
                        </div>
                        <div className="flex gap-3 w-full mt-2">
                             <button className="flex-1 py-2.5 text-xs font-bold text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200">
                                <Download className="w-4 h-4 mx-auto mb-1" /> Tải ảnh
                            </button>
                            <button onClick={() => copyToClipboard(`${BANK_ID} ${ACCOUNT_NO}`)} className="flex-1 py-2.5 text-xs font-bold text-blue-600 bg-blue-50 rounded-xl hover:bg-blue-100">
                                <Copy className="w-4 h-4 mx-auto mb-1" /> Sao chép
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Note */}
            <div className="space-y-3">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">Ghi chú</label>
                <textarea 
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full p-4 bg-white border border-gray-200 rounded-[20px] text-sm outline-none focus:border-blue-500 transition-colors h-24 resize-none shadow-sm placeholder:text-gray-400"
                    placeholder="VD: Nhà có trẻ nhỏ, cần mang thang..."
                ></textarea>
            </div>
            
            {/* Spacer */}
            <div className="h-24"></div>
        </div>
      </div>

      {/* Sticky Bottom Action */}
      <div className="fixed bottom-0 w-full bg-white/80 backdrop-blur-xl border-t border-gray-200 p-4 pb-safe z-30 max-w-md mx-auto shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
           <div className="flex justify-between items-center mb-3 px-1">
               <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Tổng thanh toán</span>
               <span className="text-2xl font-extrabold text-blue-600 tracking-tight">{displayPrice.toLocaleString()}đ</span>
           </div>
           <button 
                onClick={handleBookingSubmit}
                disabled={isProcessing}
                className="w-full bg-blue-600 text-white h-14 rounded-2xl font-bold shadow-lg shadow-blue-300 flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-70 disabled:scale-100 hover:bg-blue-700"
            >
                {isProcessing ? (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Đang xử lý...</span>
                    </div>
                ) : (
                    <>Xác nhận đặt lịch <ChevronRight className="w-5 h-5" /></>
                )}
           </button>
      </div>
    </div>
  );
};