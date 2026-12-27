import { apiRequest } from './client';

export function fetchProductServiceRecords(productId) {
  return apiRequest(`/api/products/${productId}/service-records`);
}

export function createServiceRecord(productId, payload) {
  return apiRequest(`/api/products/${productId}/service-records`, {
    method: 'POST',
    body: payload,
  });
}

export function updateServiceRecord(recordId, payload) {
  return apiRequest(`/api/service-records/${recordId}`, {
    method: 'PUT',
    body: payload,
  });
}

export function deleteServiceRecord(recordId) {
  return apiRequest(`/api/service-records/${recordId}`, {
    method: 'DELETE',
  });
}
