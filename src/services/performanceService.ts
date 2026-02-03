import { api } from './api';
import { Performance, PerformanceFormData } from '@/types';

export const performanceService = {
  async createPerformance(data: PerformanceFormData) {
    return api.post<Performance>('/hr/performance', data);
  },

  async getPerformance(id: string) {
    return api.get<Performance>(`/hr/performance/${id}`);
  },

  async getStudentPerformance(studentId: string) {
    return api.get<Performance[]>(`/hr/performance/student/${studentId}`);
  },

  async getPendingPerformance() {
    return api.get<Performance[]>('/hr/performance/pending');
  },

  async approvePerformance(id: string) {
    return api.put<Performance>(`/hr/performance/${id}/approve`);
  },

  async rejectPerformance(id: string, rejectionReason: string) {
    return api.put<Performance>(`/hr/performance/${id}/reject`, { rejectionReason });
  },
};