// components/Login.tsx
import React, { useState } from 'react';
import { dataService } from '../services/dataService';
import { User } from '../types';
import Spinner from './Spinner';

interface LoginProps {
  onLoginSuccess: (user: User) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const user = await dataService.login(username, password);
      if (user) {
        onLoginSuccess(user);
      } else {
        setError('اسم المستخدم أو كلمة المرور غير صحيحة.');
      }
    } catch (err) {
      console.error('Login failed:', err);
      setError('حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة مرة أخرى.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4" style={{ fontFamily: 'Cairo, sans-serif' }}>
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-xl text-center">
        <img
          src="[YOUR_CORONA_LOGO_BASE64_STRING_HERE]"
          alt="Corona Logo"
          className="mx-auto h-20 w-auto mb-6"
        />
        <h2 className="text-3xl font-bold text-red-700 mb-8">FieldVision</h2>

        <form onSubmit={handleSubmit} className="space-y-6 text-right">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">اسم المستخدم:</label>
            <input
              type="text"
              id="username"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-gray-900 text-right"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder="أدخل اسم المستخدم"
              aria-label="اسم المستخدم"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">كلمة المرور:</label>
            <input
              type="password"
              id="password"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-red-500 focus:border-red-500 text-gray-900 text-right"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="أدخل كلمة المرور"
              aria-label="كلمة المرور"
            />
          </div>

          {error && (
            <p className="text-red-600 text-sm mt-4 text-center" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-lg font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
            disabled={loading}
            aria-live="polite"
          >
            {loading ? (
              <Spinner />
            ) : (
              'تسجيل الدخول'
            )}
          </button>
        </form>

        <p className="mt-6 text-sm text-gray-600">
          <a href="#" className="font-medium text-red-600 hover:text-red-500">نسيت كلمة المرور؟</a>
        </p>
      </div>
    </div>
  );
};

export default Login;