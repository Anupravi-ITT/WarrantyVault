import { apiRequest, getApiBaseUrl } from './client';

export function fetchProductDocuments(productId) {
  return apiRequest(`/api/products/${productId}/documents`);
}

export function uploadProductDocument(productId, formData) {
  return apiRequest(`/api/products/${productId}/documents`, {
    method: 'POST',
    body: formData,
  });
}

export function deleteDocument(documentId) {
  return apiRequest(`/api/documents/${documentId}`, {
    method: 'DELETE',
  });
}

export function getDocumentFileUrl(documentId, download = false) {
  const baseUrl = getApiBaseUrl();
  const suffix = download ? '?download=1' : '';
  return `${baseUrl}/api/documents/${documentId}/file${suffix}`;
}
