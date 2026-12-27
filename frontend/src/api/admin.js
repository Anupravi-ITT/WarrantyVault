import { apiRequest } from './client';

export function fetchAdminSummary() {
  return apiRequest('/api/admin/summary');
}

export function fetchAdminUsers() {
  return apiRequest('/api/admin/users');
}

export function toggleUserStatus(userId, isActive) {
  return apiRequest(`/api/admin/users/${userId}/status`, {
    method: 'PATCH',
    body: { is_active: isActive },
  });
}
