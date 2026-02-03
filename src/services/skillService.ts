import { api } from './api';
import { Skill, SkillFormData } from '@/types';

export const skillService = {
  // =========================
  // HR APIs
  // =========================
  async getSkill(id: string) {
    return api.get<Skill>(`/hr/skill/${id}`);
  },

  async getStudentSkills(studentId: string) {
    return api.get<Skill[]>(`/hr/skill/student/${studentId}`);
  },

  async getUnverifiedSkills() {
    return api.get<Skill[]>('/hr/skill/unverified');
  },

  async verifySkill(id: string, hrId: string) {
    return api.put<Skill>(`/hr/skill/${id}/verify?hrId=${hrId}`);
  },

  // =========================
  // STUDENT APIs ✅
  // =========================
  async getMySkills() {
    return api.get<Skill[]>('/student/skills');
  },

  async addMySkill(data: SkillFormData) {
    return api.post<Skill>('/student/skills', data);
  },

  async deleteMySkill(skillId: string) {
    return api.delete<void>(`/student/skills/${skillId}`);
  },
};
