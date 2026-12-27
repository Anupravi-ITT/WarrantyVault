import { apiRequest } from './client';

export function fetchActiveCategories() {
  return apiRequest('/api/categories');
}

export function fetchAdminCategories() {
  return apiRequest('/api/admin/categories');
}

export function createCategory(payload) {
  return apiRequest('/api/admin/categories', {
    method: 'POST',
    body: payload,
  });
}

export function updateCategory(categoryId, payload) {
  return apiRequest(`/api/admin/categories/${categoryId}`, {
    method: 'PUT',
    body: payload,
  });
}

export function toggleCategoryStatus(categoryId, isActive) {
  return apiRequest(`/api/admin/categories/${categoryId}/status`, {
    method: 'PATCH',
    body: { is_active: isActive },
  });
}
