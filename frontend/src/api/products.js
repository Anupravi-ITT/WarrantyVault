import { apiRequest } from './client';

export function fetchProducts(filters = {}) {
  const params = new URLSearchParams();

  if (filters.q) params.set('q', filters.q);
  if (filters.category_id) params.set('category_id', filters.category_id);
  if (filters.warranty_status) params.set('warranty_status', filters.warranty_status);
  if (filters.archived) params.set('archived', filters.archived);

  const queryString = params.toString();
  return apiRequest(`/api/products${queryString ? `?${queryString}` : ''}`);
}

export function fetchProduct(productId) {
  return apiRequest(`/api/products/${productId}`);
}

export function createProduct(payload) {
  return apiRequest('/api/products', {
    method: 'POST',
    body: payload,
  });
}

export function updateProduct(productId, payload) {
  return apiRequest(`/api/products/${productId}`, {
    method: 'PUT',
    body: payload,
  });
}

export function archiveProduct(productId, isArchived) {
  return apiRequest(`/api/products/${productId}/archive`, {
    method: 'PATCH',
    body: { is_archived: isArchived },
  });
}
