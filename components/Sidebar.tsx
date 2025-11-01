// components/Sidebar.tsx
import React from 'react';
import { View, User } from '../types';

interface SidebarProps {
  onSelectView: (view: View) => void;
  activeView: View;
  onLogout: () => void;
  currentUser: User | null;
}

const Sidebar: React.FC<SidebarProps> = ({ onSelectView, activeView, onLogout, currentUser }) => {
  const navItems = [
    { name: 'لوحة المتابعة', view: View.Dashboard },
    { name: 'الزيارات', view: View.Visits },
    { name: 'العملاء', view: View.Customers },
    { name: 'المشرفون والمندوبون', view: View.Supervisors },
    { name: 'الخريطة المباشرة', view: View.LiveMap }, // New Live Map view
  ];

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
                onClick={() => onSelectView(item.view)}
                className={`flex items-center w-full p-3 rounded-lg text-right transition-colors duration-200
                  ${activeView === item.view ? 'bg-red-600 font-semibold shadow-md' : 'hover:bg-red-700'}
                `}
              >
                {/* Icon Placeholder, can add real icons here */}
                <span className="ml-3"></span>
                <span className="flex-grow text-right">{item.name}</span>
              </button>
            </li>
          ))}
          <li className="mt-8">
            <button
              onClick={onLogout}
              className="flex items-center w-full p-3 rounded-lg text-right transition-colors duration-200 bg-red-700 hover:bg-red-600 font-semibold shadow-md"
            >
              <span className="ml-3"></span>
              <span className="flex-grow text-right">تسجيل خروج</span>
            </button>
          </li>
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;