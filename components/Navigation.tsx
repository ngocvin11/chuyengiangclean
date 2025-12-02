
import React from 'react';
import { Home, MessageSquareText, CalendarCheck, User, Truck } from 'lucide-react';
import { ViewState } from '../types';

interface NavigationProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
}

export const BottomNavigation: React.FC<NavigationProps> = ({ currentView, setView }) => {
  const navItems = [
    { view: ViewState.HOME, icon: Home, label: 'Trang chủ' },
    { view: ViewState.TRACKING, icon: Truck, label: 'Theo dõi' },
    { view: ViewState.CHAT, icon: MessageSquareText, label: 'Trợ lý AI', isSpecial: true },
    { view: ViewState.BOOKING, icon: CalendarCheck, label: 'Đặt lịch' },
    { view: ViewState.PROFILE, icon: User, label: 'Tài khoản' },
  ];

  const handleNavClick = (view: ViewState) => {
    // Haptic Feedback
    if (navigator.vibrate) {
        navigator.vibrate(10); // Light vibration
    }
    setView(view);
  };

  return (
    <div className="fixed bottom-0 w-full max-w-md bg-white/90 backdrop-blur-xl border-t border-blue-50/50 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)] pb-safe pt-3 px-6 flex justify-between items-end z-50 transition-all duration-300 pb-6 md:pb-6">
      {navItems.map((item) => {
        const isActive = currentView === item.view;
        const Icon = item.icon;
        
        if (item.isSpecial) {
           return (
            <button
              key={item.view}
              onClick={() => handleNavClick(item.view)}
              className="relative -top-6 group"
            >
              <div className={`p-4 rounded-full shadow-lg shadow-blue-500/30 transition-all duration-300 ${isActive ? 'bg-gradient-to-br from-blue-600 to-blue-700 scale-110' : 'bg-gradient-to-br from-blue-500 to-blue-600 hover:scale-105'}`}>
                 <Icon className="w-7 h-7 text-white" />
              </div>
              <span className="text-[10px] font-bold text-blue-600 absolute -bottom-4 left-1/2 -translate-x-1/2 w-20 text-center opacity-80">
                {item.label}
              </span>
            </button>
           )
        }

        return (
          <button
            key={item.view}
            onClick={() => handleNavClick(item.view)}
            className={`flex flex-col items-center gap-1.5 transition-all duration-300 group active:scale-95 ${
              isActive ? 'text-blue-600 -translate-y-1' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <Icon className={`w-6 h-6 ${isActive ? 'fill-blue-100 stroke-[2.5px]' : 'stroke-2'}`} />
            <span className={`text-[10px] font-medium ${isActive ? 'text-blue-700' : 'text-gray-400'}`}>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
