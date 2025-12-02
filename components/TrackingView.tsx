
import React, { useState, useEffect } from 'react';
import { Truck, Phone, Navigation, MapPin } from 'lucide-react';

export const TrackingView: React.FC = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    // Simulate journey progress
    const interval = setInterval(() => {
        setProgress(prev => (prev < 90 ? prev + 0.5 : prev));
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-white pb-24 animate-fade-in relative flex flex-col">
       {/* Visual Map Background Simulation */}
       <div className="absolute inset-0 bg-[#e5e7eb] z-0 overflow-hidden">
            {/* Grid Pattern */}
            <div className="absolute inset-0" style={{ 
                backgroundImage: 'linear-gradient(#d1d5db 1px, transparent 1px), linear-gradient(90deg, #d1d5db 1px, transparent 1px)', 
                backgroundSize: '40px 40px',
                opacity: 0.5 
            }}></div>
            
            {/* Roads Simulation */}
            <div className="absolute top-[30%] left-0 w-full h-8 bg-white border-y border-gray-300"></div>
            <div className="absolute top-0 left-[40%] w-8 h-full bg-white border-x border-gray-300"></div>
            
            {/* Buildings Simulation */}
            <div className="absolute top-[10%] left-[10%] w-20 h-20 bg-gray-200 rounded-lg shadow-sm"></div>
            <div className="absolute bottom-[20%] right-[10%] w-32 h-24 bg-gray-200 rounded-lg shadow-sm"></div>
            
            {/* Destination Pin */}
            <div className="absolute top-[30%] left-[40%] -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center">
                 <div className="bg-blue-600 text-white text-[10px] font-bold px-2 py-1 rounded-md shadow-md mb-1 whitespace-nowrap">Nhà bạn</div>
                 <div className="w-4 h-4 bg-blue-500 rounded-full ring-4 ring-blue-500/30 animate-pulse"></div>
            </div>

            {/* Moving Driver */}
            <div 
                className="absolute top-[30%] z-20 transition-all duration-300 ease-linear flex flex-col items-center"
                style={{ left: `${progress}%` }}
            >
                <div className="bg-white p-1 rounded-full shadow-lg border border-gray-200 -mb-1 relative z-20">
                     <Truck className="w-5 h-5 text-blue-600" />
                </div>
                <div className="w-2 h-2 bg-black/20 rounded-full blur-[2px]"></div>
            </div>
       </div>

       {/* Top Header Overlay */}
       <div className="relative z-30 p-4 pt-12">
            <div className="bg-white/90 backdrop-blur-md rounded-2xl p-4 shadow-lg border border-white/50">
                 <div className="flex justify-between items-start mb-2">
                     <div>
                         <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Đang đến nơi</p>
                         <h2 className="text-xl font-bold text-gray-800">5 phút nữa</h2>
                     </div>
                     <div className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-bold">
                         #CG88392
                     </div>
                 </div>
                 <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
                 </div>
            </div>
       </div>

       {/* Bottom Driver Card */}
       <div className="mt-auto relative z-30 p-4">
            <div className="bg-white rounded-[32px] p-5 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] border border-gray-50">
                 <div className="flex items-center gap-4 mb-6">
                     <div className="w-14 h-14 relative">
                         <img src="https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?auto=format&fit=crop&q=80&w=100" alt="Driver" className="w-full h-full rounded-full object-cover border-2 border-white shadow-md" />
                         <div className="absolute bottom-0 right-0 bg-green-500 w-4 h-4 rounded-full border-2 border-white"></div>
                     </div>
                     <div className="flex-1">
                         <h3 className="font-bold text-gray-800 text-lg">Giang Văn Chuyên</h3>
                         <p className="text-gray-500 text-sm flex items-center gap-1">
                             <span className="bg-yellow-100 text-yellow-700 px-1.5 rounded text-[10px] font-bold">5.0 ★</span>
                             • Chuyên gia kỹ thuật
                         </p>
                     </div>
                     <div className="flex gap-2">
                         <button className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-200 active:scale-95 transition-all">
                             <Navigation className="w-5 h-5" />
                         </button>
                         <button className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white shadow-lg shadow-green-200 active:scale-95 transition-all">
                             <Phone className="w-5 h-5" />
                         </button>
                     </div>
                 </div>

                 <div className="space-y-4">
                     <div className="flex gap-4 items-start">
                         <div className="flex flex-col items-center gap-1 pt-1">
                             <div className="w-2.5 h-2.5 bg-blue-600 rounded-full ring-2 ring-blue-100"></div>
                             <div className="w-0.5 h-10 bg-gray-200"></div>
                         </div>
                         <div className="flex-1">
                             <p className="text-xs text-gray-400 font-bold uppercase">Điểm xuất phát</p>
                             <p className="text-sm font-medium text-gray-800">Trạm dịch vụ Chuyên Giang - Cầu Giấy</p>
                         </div>
                     </div>
                     <div className="flex gap-4 items-start">
                         <div className="flex flex-col items-center gap-1 pt-1">
                             <div className="w-2.5 h-2.5 bg-red-500 rounded-full ring-2 ring-red-100"></div>
                         </div>
                         <div className="flex-1">
                             <p className="text-xs text-gray-400 font-bold uppercase">Điểm đến</p>
                             <p className="text-sm font-medium text-gray-800">Toà S2.05, Vinhomes Ocean Park</p>
                         </div>
                     </div>
                 </div>
            </div>
       </div>
    </div>
  );
};
