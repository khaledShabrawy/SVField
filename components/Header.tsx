// components/Header.tsx
import React from 'react';
import { User } from '../types';

interface HeaderProps {
  currentUser: User | null;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, onLogout }) => {
  return (
    <header className="bg-white shadow p-4 sticky top-0 z-10">
      <div className="container mx-auto flex justify-between items-center text-right flex-row-reverse">
        <div className="flex items-center space-x-2 space-x-reverse">
          <img src="[YOUR_CORONA_LOGO_BASE64_STRING_HERE]" alt="Corona Logo" className="h-10 w-auto" />
          <h1 className="text-xl font-bold text-red-700 mr-2">مدير زيارات كورونا</h1>
        </div>
        {currentUser && (
          <div className="flex items-center space-x-4 space-x-reverse">
            <span className="text-gray-700 text-sm">مرحباً, {currentUser.name}</span>
            <button
              onClick={onLogout}
              className="px-3 py-1 bg-red-100 text-red-700 rounded-md text-sm hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              تسجيل خروج
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;