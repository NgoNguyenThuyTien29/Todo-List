import React, { useState, useEffect } from 'react';
import { AuthState, User } from './types';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
  const [authState, setAuthState] = useState<AuthState>({
    isAuthenticated: false,
    user: null,
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session in localStorage
    const storedUser = localStorage.getItem('smarttask_current_user');
    if (storedUser) {
      setAuthState({
        isAuthenticated: true,
        user: JSON.parse(storedUser),
      });
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (user: User) => {
    localStorage.setItem('smarttask_current_user', JSON.stringify(user));
    setAuthState({
      isAuthenticated: true,
      user,
    });
  };

  const handleLogout = () => {
    localStorage.removeItem('smarttask_current_user');
    setAuthState({
      isAuthenticated: false,
      user: null,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <>
      {!authState.isAuthenticated || !authState.user ? (
        <Auth onLogin={handleLogin} />
      ) : (
        <Dashboard user={authState.user} onLogout={handleLogout} />
      )}
    </>
  );
};

export default App;