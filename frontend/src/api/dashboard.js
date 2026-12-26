import { apiRequest } from './client';

export function fetchDashboardSummary() {
  return apiRequest('/api/dashboard');
}

export function fetchReminders() {
  return apiRequest('/api/reminders');
}
