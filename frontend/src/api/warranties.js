import { apiRequest } from './client';

export function fetchProductWarranties(productId) {
  return apiRequest(`/api/products/${productId}/warranties`);
}

export function createWarranty(productId, payload) {
  return apiRequest(`/api/products/${productId}/warranties`, {
    method: 'POST',
    body: payload,
  });
}

export function updateWarranty(warrantyId, payload) {
  return apiRequest(`/api/warranties/${warrantyId}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deleteWarranty(warrantyId) {
  return apiRequest(`/api/warranties/${warrantyId}`, {
    method: 'DELETE',
  });
}
