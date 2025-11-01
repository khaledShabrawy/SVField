// App.tsx
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import VisitsScreen from './components/VisitsScreen'; // Renamed and refactored
import CustomerList from './components/CustomerList';
import SupervisorRepManagement from './components/SupervisorRepManagement';
import Login from './components/Login'; // New Login component
import VisitDetailsScreen from './components/VisitDetailsScreen'; // New Visit Details component
import LiveMap from './components/LiveMap'; // New Live Map component
import AIChatAssistant from './components/AIChatAssistant'; // New AI Chat Assistant
import { AuthStatus, View, User } from './types';

const App: React.FC = () => {
  const [authStatus, setAuthStatus] = useState<AuthStatus>(AuthStatus.Unauthenticated);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<View>(View.Dashboard);
  const [selectedVisitId, setSelectedVisitId] = useState<string | null>(null);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);


  // Simulate initial auth check (e.g., check for token in localStorage)
  useEffect(() => {
    // For now, we start unauthenticated and let the user log in.
    // In a real app, you might check for a stored token here.
    setAuthStatus(AuthStatus.Unauthenticated);
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setAuthStatus(AuthStatus.Authenticated);
    setActiveView(View.Dashboard); // Redirect to dashboard after login
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAuthStatus(AuthStatus.Unauthenticated);
    setActiveView(View.Login);
  };

  const handleSelectVisit = (visitId: string) => {
    setSelectedVisitId(visitId);
    setActiveView(View.VisitDetails);
  };

  const renderContent = () => {
    if (activeView === View.VisitDetails && selectedVisitId) {
      return <VisitDetailsScreen visitId={selectedVisitId} onBack={() => setActiveView(View.Visits)} />;
    }

    switch (activeView) {
      case View.Dashboard:
        return <Dashboard />;
      case View.Visits:
        return <VisitsScreen onSelectView={setActiveView} onSelectVisit={handleSelectVisit} />;
      case View.Customers:
        return <CustomerList onSelectView={setActiveView} />;
      case View.Supervisors:
        return <SupervisorRepManagement onSelectView={setActiveView} />;
      case View.LiveMap:
        return <LiveMap />;
      default:
        return <Dashboard />;
    }
  };

  if (authStatus === AuthStatus.Unauthenticated) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  // Main application layout
  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-100">
      <Sidebar onSelectView={setActiveView} activeView={activeView} onLogout={handleLogout} currentUser={currentUser} />
      <div className="flex-1 flex flex-col">
        <Header currentUser={currentUser} onLogout={handleLogout} />
        <main className="flex-1 p-4 lg:ml-64 relative"> {/* Adjust margin for sidebar */}
          {renderContent()}
          <button
            onClick={() => setIsAIChatOpen(true)}
            className="fixed bottom-6 right-6 lg:left-6 lg:right-auto bg-red-600 text-white p-4 rounded-full shadow-lg hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 z-50"
            aria-label="افتح مساعد الذكاء الاصطناعي"
            title="مساعد الذكاء الاصطناعي"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H16.5m-1.5-6H5.625c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
            </svg>
          </button>
          {isAIChatOpen && <AIChatAssistant onClose={() => setIsAIChatOpen(false)} />}
        </main>
      </div>
    </div>
  );
};

export default App;