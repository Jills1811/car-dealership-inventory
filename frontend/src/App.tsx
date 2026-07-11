import { useState } from 'react';
import { AuthForm } from './components/AuthForm';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Dashboard } from './pages/Dashboard';
import './App.css';

function AppContent() {
  const { token } = useAuth();
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  if (!token) {
    return (
      <div className="auth-page">
        <AuthForm mode={authMode} onToggle={() => setAuthMode((m) => (m === 'login' ? 'register' : 'login'))} />
      </div>
    );
  }

  return <Dashboard />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
