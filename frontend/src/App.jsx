import { useEffect, useState } from 'react';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import WeeklyPurchase from './pages/WeeklyPurchase';
import History from './pages/History';
import Statistics from './pages/Statistics';

function App() {
  const [view, setView] = useState('login');
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('comprafacil_token');

    if (token) {
      setIsAuthenticated(true);
      setView('dashboard');
    }
  }, []);

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
    setView('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('comprafacil_token');
    localStorage.removeItem('comprafacil_user');
    localStorage.removeItem('comprafacil_household');

    setIsAuthenticated(false);
    setView('login');
  };

  if (!isAuthenticated) {
    if (view === 'register') {
      return (
        <Register
          onGoLogin={() => setView('login')}
          onAuthSuccess={handleAuthSuccess}
        />
      );
    }

    return (
      <Login
        onGoRegister={() => setView('register')}
        onAuthSuccess={handleAuthSuccess}
      />
    );
  }

  if (view === 'products') {
  return <Products onGoDashboard={() => setView('dashboard')} />;
}

if (view === 'weekly-purchase') {
  return (
    <WeeklyPurchase
      onGoDashboard={() => setView('dashboard')}
      onGoProducts={() => setView('products')}
    />
  );
}

if (view === 'statistics') {
  return (
    <Statistics
      onGoDashboard={() => setView('dashboard')}
      onGoHistory={() => setView('history')}
      onGoProducts={() => setView('products')}
    />
  );
}
if (view === 'history') {
  return (
    <History
      onGoDashboard={() => setView('dashboard')}
      onGoWeeklyPurchase={() => setView('weekly-purchase')}
    />
  );
}

return (
  <Dashboard
    onLogout={handleLogout}
    onGoProducts={() => setView('products')}
    onGoWeeklyPurchase={() => setView('weekly-purchase')}
    onGoHistory={() => setView('history')}
    onGoStatistics={() => setView('statistics')}
  />
);
}

export default App;