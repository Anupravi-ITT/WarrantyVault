import { apiRequest, getApiBaseUrl } from './client';

export function fetchCostAnalysis() {
  return apiRequest('/api/reports/cost-analysis');
}

export function getClaimPackPdfUrl(productId) {
  return `${getApiBaseUrl()}/api/products/${productId}/claim-pack`;
}
