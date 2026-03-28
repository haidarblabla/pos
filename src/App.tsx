import { useEffect } from 'react';
import { useStore } from './store';
import { useAuthStore } from './store/authStore';
import { Layout } from './components/Layout';
import Login from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { POS } from './pages/POS';
import { Stock } from './pages/Stock';
import { Products } from './pages/Products';
import { Packages } from './pages/Packages';
import { Transactions } from './pages/Transactions';
import { Expenses } from './pages/Expenses';
import { Reports } from './pages/Reports';
import { Closing } from './pages/Closing';
import { Users } from './pages/Users';
import { Settings } from './pages/Settings';

export default function App() {
  const { currentPage } = useStore();
  const { currentUser, currentBusiness, refreshSession } = useAuthStore();

  // On mount and periodically, ensure session is valid.
  useEffect(() => {
    refreshSession();

    // Check every minute
    const interval = setInterval(() => {
      refreshSession();
    }, 60000);

    return () => clearInterval(interval);
  }, [refreshSession]);

  // Show login if no user or no business
  if (!currentUser || !currentBusiness) {
    return <Login />;
  }

  // Render current page
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'pos':
        return <POS />;
      case 'stock':
        return <Stock />;
      case 'products':
        return <Products />;
      case 'packages':
        return <Packages />;
      case 'transactions':
        return <Transactions />;
      case 'expenses':
        return <Expenses />;
      case 'reports':
        return <Reports />;
      case 'closing':
        return <Closing />;
      case 'users':
        return <Users />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return <Layout>{renderPage()}</Layout>;
}
