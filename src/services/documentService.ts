import { api } from './api';
import { Document } from '@/types';

export interface DocumentStats {
  total: number;
  pending: number;
  verified: number;
  rejected: number;
  expiringSoon: number;
  byType: Record<string, number>;
}

export const documentService = {
  async uploadDocument(formData: FormData) {
    return api.post<Document>('/hr/document', formData);
  },

  async getDocument(id: string) {
    return api.get<Document>(`/hr/document/${id}`);
  },

  async getStudentDocuments(studentId: string) {
    return api.get<Document[]>(`/hr/document/student/${studentId}`);
  },

  async getPendingDocuments() {
    return api.get<Document[]>('/hr/document/pending');
  },

  async getExpiringDocuments(days: number = 30) {
    return api.get<Document[]>(`/hr/document/expiring?days=${days}`);
  },

  async getDocumentStats() {
    return api.get<DocumentStats>('/hr/document/stats');
  },

  async verifyDocument(id: string, data?: {
    hrId?: string;
    hrName?: string;
    remarks?: string;
  }) {
    return api.put<Document>(`/hr/document/${id}/verify`, data || {});
  },

  async rejectDocument(id: string, data: {
    hrId: string;
    hrName: string;
    remarks: string;
  }) {
    return api.put<Document>(`/hr/document/${id}/reject`, data);
  },

  async updateDocument(id: string, data: {
    documentName?: string;
    confidential?: boolean;
    expiryDate?: string;
  }) {
    return api.put<Document>(`/hr/document/${id}`, data);
  },

  async deleteDocument(id: string) {
    return api.delete<void>(`/hr/document/${id}`);
  },
};