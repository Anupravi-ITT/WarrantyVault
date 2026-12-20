import { useEffect, useState } from 'react';
import {
  fetchAdminSummary,
  fetchAdminUsers,
  toggleUserStatus,
} from '../api/admin';
import {
  createCategory,
  fetchAdminCategories,
  toggleCategoryStatus,
  updateCategory,
} from '../api/categories';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatters';

export default function AdminPage() {
  const { user: currentUser } = useAuth();
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [categoryFieldError, setCategoryFieldError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [submittingCategory, setSubmittingCategory] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchInitialData() {
      try {
        const [summaryRes, categoriesRes, usersRes] = await Promise.all([
          fetchAdminSummary(),
          fetchAdminCategories(),
          fetchAdminUsers(),
        ]);
        if (!active) return;
        setSummary(summaryRes.summary);
        setCategories(categoriesRes.categories);
        setUsers(usersRes.users);
      } catch (err) {
        if (active) {
          setError(err.message || 'Failed to load admin data.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchInitialData();
    return () => {
      active = false;
    };
  }, []);

  async function handleCreateCategory(event) {
    event.preventDefault();
    setError('');
    setFeedback('');
    setCategoryFieldError('');
    setSubmittingCategory(true);

    try {
      const data = await createCategory({
        name: newName,
        description: newDescription,
      });
      setCategories((prev) => [...prev, data.category].sort((a, b) => a.name.localeCompare(b.name)));
      setNewName('');
      setNewDescription('');
      setFeedback(`Category "${data.category.name}" created.`);
    } catch (err) {
      const fieldMsg = err.errors?.name || err.message || 'Could not create category.';
      setCategoryFieldError(fieldMsg);
    } finally {
      setSubmittingCategory(false);
    }
  }

  function startEditCategory(category) {
    setEditingId(category.id);
    setEditName(category.name);
    setEditDescription(category.description || '');
  }

  async function handleSaveCategory(categoryId) {
    setError('');
    setFeedback('');
    try {
      const data = await updateCategory(categoryId, {
        name: editName,
        description: editDescription,
      });
      setCategories((prev) =>
        prev.map((item) => (item.id === categoryId ? data.category : item))
      );
      setEditingId(null);
      setFeedback(`Category "${data.category.name}" updated.`);
    } catch (err) {
      setError(err.message || 'Could not update category.');
    }
  }

  async function handleToggleCategory(category) {
    setError('');
    setFeedback('');
    try {
      const data = await toggleCategoryStatus(category.id, !category.is_active);
      setCategories((prev) =>
        prev.map((item) => (item.id === category.id ? data.category : item))
      );
      setFeedback(
        `Category "${data.category.name}" ${data.category.is_active ? 'activated' : 'deactivated'}.`
      );
    } catch (err) {
      setError(err.message || 'Could not change category status.');
    }
  }

  async function handleToggleUser(targetUser) {
    setError('');
    setFeedback('');
    try {
      const data = await toggleUserStatus(targetUser.id, !targetUser.is_active);
      setUsers((prev) =>
        prev.map((item) => (item.id === targetUser.id ? data.user : item))
      );
      setFeedback(
        `Account "${data.user.email}" ${data.user.is_active ? 'activated' : 'deactivated'}.`
      );
    } catch (err) {
      setError(err.message || 'Could not update user status.');
    }
  }

  if (loading) {
    return (
      <div className="card">
        <p className="muted">Loading administrator console...</p>
      </div>
    );
  }

  const summaryCards = summary
    ? [
        { label: 'Total Users', value: summary.total_users },
        { label: 'Active Users', value: summary.active_users },
        { label: 'Active Categories', value: `${summary.active_categories} / ${summary.total_categories}` },
        { label: 'Products Tracked', value: summary.total_products },
        { label: 'Warranties', value: summary.total_warranties },
        { label: 'Service Records', value: summary.total_service_records },
      ]
    : [];

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h1>Administrator Console</h1>
          <p className="muted">
            Manage product categories, user activation, and view anonymized application usage metrics.
          </p>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {feedback && <div className="alert-success">{feedback}</div>}

      <section className="kpi-grid">
        {summaryCards.map((card) => (
          <div key={card.label} className="kpi-card">
            <span className="kpi-label">{card.label}</span>
            <strong className="kpi-value">{card.value}</strong>
          </div>
        ))}
      </section>

      <section className="card">
        <div className="section-header">
          <div>
            <h2>Product Categories</h2>
            <p className="muted">Maintain categories available to all registered users.</p>
          </div>
        </div>

        <form onSubmit={handleCreateCategory} className="inline-form">
          <div className="field">
            <input
              type="text"
              className={categoryFieldError ? 'input-error' : ''}
              placeholder="Category name (e.g. Cameras)"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (categoryFieldError) setCategoryFieldError('');
              }}
              required
            />
            {categoryFieldError && (
              <span className="field-error" role="alert">
                {categoryFieldError}
              </span>
            )}
          </div>
          <div className="field">
            <input
              type="text"
              placeholder="Short description (optional)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary inline-form-btn" disabled={submittingCategory}>
            {submittingCategory ? 'Adding...' : 'Add Category'}
          </button>
        </form>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Description</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category.id}>
                  <td>
                    {editingId === category.id ? (
                      <input
                        type="text"
                        className="table-input"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    ) : (
                      <strong>{category.name}</strong>
                    )}
                  </td>
                  <td>
                    {editingId === category.id ? (
                      <input
                        type="text"
                        className="table-input"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                      />
                    ) : (
                      <span className="muted">{category.description || '—'}</span>
                    )}
                  </td>
                  <td>
                    <StatusBadge
                      variant={category.is_active ? 'active' : 'inactive'}
                      label={category.is_active ? 'Active' : 'Inactive'}
                    />
                  </td>
                  <td className="text-right actions-cell">
                    {editingId === category.id ? (
                      <>
                        <button
                          type="button"
                          className="btn-primary btn-sm"
                          onClick={() => handleSaveCategory(category.id)}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => startEditCategory(category)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => handleToggleCategory(category)}
                        >
                          {category.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <div className="section-header">
          <div>
            <h2>User Accounts</h2>
            <p className="muted">
              Activate or deactivate registered accounts. Private invoices and documents remain inaccessible to admins.
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((account) => {
                const isSelf = account.id === currentUser.id;
                return (
                  <tr key={account.id}>
                    <td><strong>{account.name}</strong></td>
                    <td>{account.email}</td>
                    <td>
                      <StatusBadge
                        variant={account.role === 'admin' ? 'admin' : 'user'}
                        label={account.role}
                      />
                    </td>
                    <td>{formatDate(account.created_at)}</td>
                    <td>
                      <StatusBadge
                        variant={account.is_active ? 'active' : 'inactive'}
                        label={account.is_active ? 'Active' : 'Deactivated'}
                      />
                    </td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        disabled={isSelf}
                        title={isSelf ? 'You cannot deactivate your own account' : ''}
                        onClick={() => handleToggleUser(account)}
                      >
                        {account.is_active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
