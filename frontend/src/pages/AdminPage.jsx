import {
  AlertCircle,
  CheckCircle2,
  FolderTree,
  Package,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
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
import DataTable from '../components/DataTable';
import FormField from '../components/FormField';
import LoadingState from '../components/LoadingState';
import PageHeader from '../components/PageHeader';
import PrimaryButton from '../components/PrimaryButton';
import SecondaryButton from '../components/SecondaryButton';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/useAuth';
import { formatDate } from '../utils/formatters';

const CATEGORY_COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'description', label: 'Description' },
  { key: 'status', label: 'Status' },
  { key: 'actions', label: 'Actions', align: 'right' },
];

const USER_COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'email', label: 'Email' },
  { key: 'role', label: 'Role' },
  { key: 'joined', label: 'Joined' },
  { key: 'status', label: 'Status' },
  { key: 'action', label: 'Action', align: 'right' },
];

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
      setCategories((prev) =>
        [...prev, data.category].sort((a, b) => a.name.localeCompare(b.name))
      );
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
    return <LoadingState message="Loading administrator console..." />;
  }

  return (
    <div className="page-stack">
      <PageHeader
        title="Administrator Console"
        subtitle="Manage product categories, user activation, and view anonymized application usage metrics."
      />

      {error && (
        <div className="alert-error" role="alert">
          <AlertCircle size={16} />
          <span>{error}</span>
        </div>
      )}
      {feedback && (
        <div className="alert-success" role="status">
          <CheckCircle2 size={16} />
          <span>{feedback}</span>
        </div>
      )}

      {summary && (
        <section className="kpi-grid">
          <StatCard icon={<Users size={19} />} label="Total Users" value={summary.total_users} tone="indigo" />
          <StatCard icon={<UserCheck size={19} />} label="Active Users" value={summary.active_users} tone="success" />
          <StatCard
            icon={<FolderTree size={19} />}
            label="Active Categories"
            value={`${summary.active_categories} / ${summary.total_categories}`}
            tone="indigo"
          />
          <StatCard icon={<Package size={19} />} label="Products Tracked" value={summary.total_products} tone="indigo" />
          <StatCard icon={<ShieldCheck size={19} />} label="Warranties" value={summary.total_warranties} tone="success" />
          <StatCard icon={<Wrench size={19} />} label="Service Records" value={summary.total_service_records} tone="warning" />
        </section>
      )}

      <section className="card">
        <div className="section-header">
          <div>
            <h2 className="section-heading">Product Categories</h2>
            <p className="muted">Maintain categories available to all registered users.</p>
          </div>
        </div>

        <form onSubmit={handleCreateCategory} className="inline-form">
          <FormField error={categoryFieldError}>
            <input
              type="text"
              className={`form-control ${categoryFieldError ? 'input-error' : ''}`}
              placeholder="Category name (e.g. Cameras)"
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (categoryFieldError) setCategoryFieldError('');
              }}
              required
            />
          </FormField>

          <FormField>
            <input
              type="text"
              className="form-control"
              placeholder="Short description (optional)"
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
            />
          </FormField>

          <PrimaryButton type="submit" disabled={submittingCategory} style={{ height: '40px' }}>
            <Plus size={15} />
            {submittingCategory ? 'Adding...' : 'Add Category'}
          </PrimaryButton>
        </form>

        <DataTable columns={CATEGORY_COLUMNS}>
          {categories.map((category) => (
            <tr key={category.id}>
              <td>
                {editingId === category.id ? (
                  <input
                    type="text"
                    className="form-control"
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
                    className="form-control"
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
              <td className="text-right">
                <div className="actions-cell">
                  {editingId === category.id ? (
                    <>
                      <PrimaryButton size="sm" onClick={() => handleSaveCategory(category.id)}>
                        Save
                      </PrimaryButton>
                      <SecondaryButton size="sm" onClick={() => setEditingId(null)}>
                        Cancel
                      </SecondaryButton>
                    </>
                  ) : (
                    <>
                      <SecondaryButton size="sm" onClick={() => startEditCategory(category)}>
                        Edit
                      </SecondaryButton>
                      <SecondaryButton size="sm" onClick={() => handleToggleCategory(category)}>
                        {category.is_active ? 'Deactivate' : 'Activate'}
                      </SecondaryButton>
                    </>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </DataTable>
      </section>

      <section className="card">
        <div className="section-header">
          <div>
            <h2 className="section-heading">User Accounts</h2>
            <p className="muted">
              Activate or deactivate registered accounts. Private invoices and documents remain inaccessible to admins.
            </p>
          </div>
        </div>

        <DataTable columns={USER_COLUMNS}>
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
                  <SecondaryButton
                    size="sm"
                    disabled={isSelf}
                    title={isSelf ? 'You cannot deactivate your own account' : ''}
                    onClick={() => handleToggleUser(account)}
                  >
                    {account.is_active ? 'Deactivate' : 'Activate'}
                  </SecondaryButton>
                </td>
              </tr>
            );
          })}
        </DataTable>
      </section>
    </div>
  );
}
