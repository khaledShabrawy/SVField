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
import SupervisorDashboard from './components/SupervisorDashboard'; // New Supervisor Dashboard
import AdminPanel from './components/AdminPanel'; // New Admin Panel
import { AuthStatus, View, User } from './types';
import { dataService } from './services/dataService';

const App: React.FC = () => {
  const [authStatus, setAuthStatus] = useState<AuthStatus>(AuthStatus.Unauthenticated);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<View>(View.Login); // Default to login screen
  const [selectedVisitId, setSelectedVisitId] = useState<string | null>(null);
  const [isAIChatOpen, setIsAIChatOpen] = useState(false);
  const [selectedSupervisorIdForDashboard, setSelectedSupervisorIdForDashboard] = useState<string | null>(null);


  // Simulate initial auth check (e.g., check for token in localStorage)
  useEffect(() => {
    // For now, we start unauthenticated and let the user log in.
    // In a real app, you might check for a stored token here.
    setAuthStatus(AuthStatus.Unauthenticated);
  }, []);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setAuthStatus(AuthStatus.Authenticated);
    if (user.role === 'admin') {
      setActiveView(View.Dashboard);
    } else if (user.role === 'supervisor') {
      setActiveView(View.SupervisorDashboard);
      setSelectedSupervisorIdForDashboard(user.supervisorId || user.id); // Assuming supervisorId is their own ID
    } else {
      setActiveView(View.Visits); // Sales reps go to visits
    }
  };

  const handleLogout = async () => {
    try {
      await dataService.logout();
      setCurrentUser(null);
      setAuthStatus(AuthStatus.Unauthenticated);
      setActiveView(View.Login);
      setSelectedSupervisorIdForDashboard(null); // Clear selected supervisor on logout
    } catch (error) {
      console.error('Error during logout:', error);
      // Even if logout fails on backend, clear client-side session for UX
      setCurrentUser(null);
      setAuthStatus(AuthStatus.Unauthenticated);
      setActiveView(View.Login);
      setSelectedSupervisorIdForDashboard(null);
    }
  };

  const handleSelectView = (view: View, supervisorId?: string) => {
    setActiveView(view);
    if (view === View.SupervisorDashboard && supervisorId) {
      setSelectedSupervisorIdForDashboard(supervisorId);
    } else if (view !== View.SupervisorDashboard) {
      setSelectedSupervisorIdForDashboard(null);
    }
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
        return <VisitsScreen onSelectView={handleSelectView} onSelectVisit={handleSelectVisit} />;
      case View.Customers:
        return <CustomerList onSelectView={handleSelectView} />;
      case View.Supervisors: // This is the read-only list for all users
        return <SupervisorRepManagement onSelectView={handleSelectView} />;
      case View.LiveMap:
        return <LiveMap />;
      case View.SupervisorDashboard:
        if (selectedSupervisorIdForDashboard) {
          return <SupervisorDashboard supervisorId={selectedSupervisorIdForDashboard} onBack={() => handleSelectView(View.Dashboard)} />;
        }
        return <div className="text-center text-red-500 p-4">لم يتم تحديد مشرف لعرض لوحة المتابعة.</div>;
      case View.AdminPanel: // New Admin Panel view
        return <AdminPanel />;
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
      <Sidebar onSelectView={handleSelectView} activeView={activeView} onLogout={handleLogout} currentUser={currentUser} />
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