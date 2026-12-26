import { useState } from 'react';
import Navbar from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminPage from './pages/AdminPage';
import CostAnalysisPage from './pages/CostAnalysisPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProductsPage from './pages/ProductsPage';
import RegisterPage from './pages/RegisterPage';
import RemindersPage from './pages/RemindersPage';
import './App.css';

function AppShell() {
  const { loading, isAuthenticated, isAdmin } = useAuth();
  const [authMode, setAuthMode] = useState('login');
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedProductId, setSelectedProductId] = useState(null);

  if (loading) {
    return (
      <div className="center-screen">
        <p className="muted">Loading WarrantyVault...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="center-screen">
        {authMode === 'login' ? (
          <LoginPage onSwitchToRegister={() => setAuthMode('register')} />
        ) : (
          <RegisterPage onSwitchToLogin={() => setAuthMode('login')} />
        )}
      </div>
    );
  }

  function handleNavigate(pageId) {
    setActivePage(pageId);
    if (pageId !== 'products') {
      setSelectedProductId(null);
    }
  }

  function openProductDetail(productId) {
    setActivePage('products');
    setSelectedProductId(productId);
  }

  const currentPage = activePage === 'admin' && isAdmin ? 'admin' : activePage;

  return (
    <div className="app-shell">
      <Navbar activePage={currentPage} onNavigate={handleNavigate} />

      <main className="main-content">
        {currentPage === 'admin' ? (
          <AdminPage />
        ) : currentPage === 'products' ? (
          selectedProductId !== null ? (
            <ProductDetailPage
              productId={selectedProductId}
              onBack={() => setSelectedProductId(null)}
            />
          ) : (
            <ProductsPage onSelectProduct={openProductDetail} />
          )
        ) : currentPage === 'reminders' ? (
          <RemindersPage onSelectProduct={openProductDetail} />
        ) : currentPage === 'cost-analysis' ? (
          <CostAnalysisPage onSelectProduct={openProductDetail} />
        ) : (
          <DashboardPage
            onOpenProducts={() => handleNavigate('products')}
            onOpenReminders={() => handleNavigate('reminders')}
            onSelectProduct={openProductDetail}
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
