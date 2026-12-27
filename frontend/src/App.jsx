import { useCallback, useEffect, useState } from 'react';
import { fetchDashboardSummary } from './api/dashboard';
import AppLayout from './components/AppLayout';
import LoadingState from './components/LoadingState';
import { useAuth } from './context/useAuth';
import { AuthProvider } from './context/AuthContext';
import AdminPage from './pages/AdminPage';
import CostAnalysisPage from './pages/CostAnalysisPage';
import DashboardPage from './pages/DashboardPage';
import LoginPage from './pages/LoginPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProductsPage from './pages/ProductsPage';
import RegisterPage from './pages/RegisterPage';
import RemindersPage from './pages/RemindersPage';
import './App.css';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  products: 'Products',
  reminders: 'Reminders',
  'cost-analysis': 'Cost Analysis',
  admin: 'Admin',
};

function AppShell() {
  const { loading, isAuthenticated, isAdmin } = useAuth();
  const [authMode, setAuthMode] = useState('login');
  const [activePage, setActivePage] = useState('dashboard');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [reminderAlertCount, setReminderAlertCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;

    fetchDashboardSummary()
      .then((data) => {
        if (!active) return;
        const count =
          (data?.metrics?.due_this_week_count || 0) + (data?.metrics?.overdue_count || 0);
        setReminderAlertCount(count);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  const handleAlertCountLoaded = useCallback((count) => {
    setReminderAlertCount(count);
  }, []);

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <LoadingState message="Loading WarrantyVault..." />
      </div>
    );
  }

  if (!isAuthenticated) {
    return authMode === 'login' ? (
      <LoginPage onSwitchToRegister={() => setAuthMode('register')} />
    ) : (
      <RegisterPage onSwitchToLogin={() => setAuthMode('login')} />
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
  const pageTitle = PAGE_TITLES[currentPage] || 'Dashboard';
  const breadcrumb = currentPage === 'products' && selectedProductId !== null ? 'Product Details' : '';

  return (
    <AppLayout
      activePage={currentPage}
      pageTitle={pageTitle}
      breadcrumb={breadcrumb}
      reminderAlertCount={reminderAlertCount}
      onNavigate={handleNavigate}
    >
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
          onOpenCostAnalysis={() => handleNavigate('cost-analysis')}
          onSelectProduct={openProductDetail}
          onAlertCountLoaded={handleAlertCountLoaded}
        />
      )}
    </AppLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
