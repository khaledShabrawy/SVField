// components/Sidebar.tsx
import React from 'react';
import { View, User } from '../types';

interface SidebarProps {
  onSelectView: (view: View, supervisorId?: string) => void;
  activeView: View;
  onLogout: () => void;
  currentUser: User | null;
}

const Sidebar: React.FC<SidebarProps> = ({ onSelectView, activeView, onLogout, currentUser }) => {
  const navItems = [
    { name: 'لوحة المتابعة', view: View.Dashboard, icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125l7.246-7.246a.375.375 0 01.53 0l7.246 7.246m-10.5 6h.008v.008h-.008v-.008zm.375 0h.008v.008h-.008v-.008zm.375 0h.008v.008h-.008v-.008zm2.625 0h.008v.008h-.008v-.008zm.375 0h.008v.008h-.008v-.008zm.375 0h.008v.008h-.008v-.008zM10.125 7.5v9h-3m3-9h5.25c.621 0 1.125.504 1.125 1.125v9a.75.75 0 01-.75.75H10.125a.75.75 0 01-.75-.75v-9c0-.621.504-1.125 1.125-1.125z" />
      </svg>
    )},
    { name: 'الزيارات', view: View.Visits, icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5m15 7.5v-7.5m-6-1.5h.008v.008H12v-.008zM12 9h.008v.008H12V9z" />
      </svg>
    )},
    { name: 'العملاء', view: View.Customers, icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
      </svg>
    )},
    { name: 'المشرفون والمندوبون', view: View.Supervisors, icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a4.5 4.5 0 002.343-1.332l1.35-1.35a.75.75 0 000-1.062l-3.154-3.154a3.375 3.375 0 00-4.009-.542l-2.082-.372a.75.75 0 00-.45.025 16.516 16.516 0 00-1.844 1.115.75.75 0 00-.197.308l-.797 1.917a.75.75 0 00.867.918 16.516 16.516 0 004.653 1.106.75.75 0 00.316-.034l.65-.162a4.5 4.5 0 005.15-2.981z" /><path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a4.5 4.5 0 002.343-1.332l1.35-1.35a.75.75 0 000-1.062l-3.154-3.154a3.375 3.375 0 00-4.009-.542l-2.082-.372a.75.75 0 00-.45.025 16.516 16.516 0 00-1.844 1.115.75.75 0 00-.197.308l-.797 1.917a.75.75 0 00.867.918 16.516 16.516 0 004.653 1.106.75.75 0 00.316-.034l.65-.162a4.5 4.5 0 005.15-2.981zM16.5 7.5a.75.75 0 00-1.5 0v.75m0 3.75v-.75m0-3A.75.75 0 0015 9h.75a.75.75 0 00.75-.75V7.5a.75.75 0 00-.75-.75H15Z" />
      </svg>
    )},
    { name: 'الخريطة المباشرة', view: View.LiveMap, icon: (
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006L9.75 5.625M9 6.75l-4.125 2.529m0 0l-1.125 0m11.25 0l-4.125 2.529m-6.375-1.104A11.954 11.954 0 0112 2.25c2.981 0 5.841.92 8.25 2.625M9 6.75L3 9.375M9 15v.75m5.25 0v-.75M12 15h.008v.008H12v-.008z" />
      </svg>
    )},
  ];

  const handleNavigation = (view: View, supervisorId?: string) => {
    // For Dashboard link, supervisors go to their own dashboard, admins to global
    if (view === View.Dashboard) {
      if (currentUser?.role === 'supervisor' && currentUser.supervisorId) {
        onSelectView(View.SupervisorDashboard, currentUser.supervisorId);
      } else if (currentUser?.role === 'admin') {
        onSelectView(View.Dashboard); // Global admin dashboard
      }
    } else {
      onSelectView(view, supervisorId);
    }
  };

  return (
    <aside className="w-64 bg-red-800 text-white min-h-screen p-4 shadow-lg fixed lg:sticky top-0 left-0 z-20">
      <div className="text-center mb-8">
        <img src="[YOUR_CORONA_LOGO_BASE64_STRING_HERE]" alt="Corona Logo" className="h-16 w-auto mx-auto mb-4 invert" />
        <p className="text-lg font-bold">Corona FieldVision</p>
        {currentUser && (
          <p className="text-sm text-red-200 mt-2">{currentUser.name}</p>
        )}
      </div>
      <nav className="mt-8">
        <ul>
          {navItems.map((item) => (
            <li key={item.view} className="mb-2">
              <button
                onClick={() => handleNavigation(item.view)}
                className={`flex items-center w-full p-3 rounded-lg text-right transition-colors duration-200
                  ${activeView === item.view || (item.view === View.Dashboard && activeView === View.SupervisorDashboard && currentUser?.role === 'supervisor') ? 'bg-red-600 font-semibold shadow-md' : 'hover:bg-red-700'}
                `}
              >
                <span className="ml-3">{item.icon}</span>
                <span className="flex-grow text-right">{item.name}</span>
              </button>
            </li>
          ))}
          {currentUser?.role === 'admin' && (
            <li className="mb-2">
              <button
                onClick={() => onSelectView(View.AdminPanel)}
                className={`flex items-center w-full p-3 rounded-lg text-right transition-colors duration-200
                  ${activeView === View.AdminPanel ? 'bg-red-600 font-semibold shadow-md' : 'hover:bg-red-700'}
                `}
              >
                <span className="ml-3">
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0M3.75 18H7.5m3-6h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0M3.75 12H7.5" />
                  </svg>
                </span>
                <span className="flex-grow text-right">لوحة تحكم المدير</span>
              </button>
            </li>
          )}
          <li className="mt-8">
            <button
              onClick={onLogout}
              className="flex items-center w-full p-3 rounded-lg text-right transition-colors duration-200 bg-red-700 hover:bg-red-600 font-semibold shadow-md"
            >
              <span className="ml-3">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                </svg>
              </span>
              <span className="flex-grow text-right">تسجيل خروج</span>
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;