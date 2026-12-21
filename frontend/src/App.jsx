import { useEffect, useState } from 'react';
import { fetchActiveCategories } from './api/categories';
import Navbar from './components/Navbar';
import { AuthProvider, useAuth } from './context/AuthContext';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import ProductDetailPage from './pages/ProductDetailPage';
import ProductsPage from './pages/ProductsPage';
import RegisterPage from './pages/RegisterPage';
import './App.css';

function OverviewHome({ onOpenProducts, onOpenAdmin }) {
  const { user, isAdmin } = useAuth();
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    fetchActiveCategories()
      .then((data) => setCategories(data.categories || []))
      .catch(() => setCategories([]));
  }, []);

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Welcome back, {user.name}</h1>
          <p className="muted">
            Signed in as <strong>{user.email}</strong>
          </p>
        </div>
        <div className="actions-cell">
          <button type="button" className="btn-primary" onClick={onOpenProducts}>
            Manage My Products
          </button>
          {isAdmin && (
            <button type="button" className="btn-secondary" onClick={onOpenAdmin}>
              Open Admin Panel
            </button>
          )}
        </div>
      </div>

      <section className="card">
        <div className="section-header">
          <div>
            <h2>Available Product Categories</h2>
            <p className="muted">
              Active categories ready for organizing your purchased products.
            </p>
          </div>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <div key={category.id} className="category-tile">
              <h3>{category.name}</h3>
              <p className="muted">{category.description || 'No description provided.'}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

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
        ) : (
          <OverviewHome
            onOpenProducts={() => handleNavigate('products')}
            onOpenAdmin={() => handleNavigate('admin')}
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
