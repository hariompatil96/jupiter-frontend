import { api } from './api';
import { HRDashboardStats } from '@/types';

export const hrService = {
  async ping() {
    return api.get<string>('/hr/ping');
  },

  async status() {
    return api.get<{ status: string }>('/hr/status');
  },

  async getDashboardStats() {
    return api.get<HRDashboardStats>('/hr/dashboard/stats');
  },
};
