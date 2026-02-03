import { api } from './api';
import { Student, StudentStats, PaginatedResponse } from '@/types';

export const studentService = {
  // Health check
  async ping() {
    return api.get<string>('/students/ping');
  },

  async status() {
    return api.get<{ status: string }>('/students/status');
  },

  // CRUD operations
  async createStudent(data: Partial<Student>) {
    return api.post<Student>('/students', data);
  },

  async getAllStudents(page = 1, limit = 10) {
    return api.get<PaginatedResponse<Student>>(`/students?page=${page}&limit=${limit}`);
  },

  async getStudent(id: string) {
    return api.get<Student>(`/students/${id}`);
  },

  async getStudentByCode(studentCode: string) {
    return api.get<Student>(`/students/code/${studentCode}`);
  },

  async searchStudents(name: string) {
    return api.get<Student[]>(`/students/search?name=${encodeURIComponent(name)}`);
  },

  async getStudentsByDepartment(department: string) {
    return api.get<Student[]>(`/students/department/${encodeURIComponent(department)}`);
  },

  async getStudentsByStatus(status: string) {
    return api.get<Student[]>(`/students/status/${status}`);
  },

  async updateStudent(id: string, data: Partial<Student>) {
    return api.put<Student>(`/students/${id}`, data);
  },

  async updateStudentStatus(id: string, status: string) {
    return api.patch<Student>(`/students/${id}/status?status=${status}`);
  },

  async deleteStudent(id: string) {
    return api.delete<void>(`/students/${id}`);
  },

  async getStats() {
    return api.get<StudentStats>('/students/stats');
  },
};
