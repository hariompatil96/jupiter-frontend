import { api } from './api';
import { AdminDashboardStats } from '@/types';

export const adminService = {
  async getDashboardStats() {
    return api.get<AdminDashboardStats>('/hr/dashboard/stats');
  },
};
