// User & Auth Types
export type UserRole = 'STUDENT' | 'HR' | 'ADMIN';

export interface User {
  id: string;          // userId
  studentId?: string; // ONLY for STUDENT
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

// API Response Types
export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
}

// Student Types
export type StudentStatus = 'ACTIVE' | 'INACTIVE' | 'GRADUATED' | 'SUSPENDED' | 'ON_LEAVE';

export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

// Pagination Response
export interface ApiPaginatedResponse<T> {
  items: T[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Student
export interface Student {
  id: string;
  studentCode: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  phone: string;
  dateOfBirth: string;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  address: Address;
  department: string;
  course?: string;
  semester: number;
  enrollmentYear?: number;
  cgpa: number;
  status: StudentStatus;
  profileImage?: string;
  userId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentStats {
  totalSkills: number;
  verifiedSkills: number;
  documentsUploaded: number;
  performanceEvaluations: number;
}

// Skill Types
export type SkillCategory = 'TECHNICAL' | 'PROGRAMMING' | 'DATABASE' | 'FRAMEWORK' | 'SOFT_SKILL' | 'LANGUAGE' | 'MANAGEMENT' | 'DESIGN' | 'OTHER';
export type SkillLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';

export interface Skill {
  id: string;
  studentId: string | {
    id: string;
    studentCode: string;
    firstName: string;
    lastName: string;
  };
  skillName: string;
  category: SkillCategory | string;
  proficiencyLevel: SkillLevel;
  yearsOfExperience?: number;
  certified?: boolean;
  certificationName?: string;
  description?: string;
  verifiedByHr: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

// Document Types
export type DocumentStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type DocumentType = 'RESUME' | 'TRANSCRIPT' | 'CERTIFICATE' | 'ID_PROOF' | 'ADDRESS_PROOF' | 'PHOTO' | 'OFFER_LETTER' | 'EXPERIENCE_LETTER' | 'SALARY_SLIP' | 'BANK_STATEMENT' | 'PAN_CARD' | 'AADHAR_CARD' | 'PASSPORT' | 'OTHER';

export interface Document {
  id: string;
  studentId: string | {
    id: string;
    studentCode: string;
    firstName: string;
    lastName: string;
  };
  documentName: string;
  documentType: DocumentType;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  status: DocumentStatus;
  verified: boolean;
  verifiedBy?: string;
  verifiedByName?: string;
  verifiedAt?: string;
  confidential: boolean;
  expiryDate?: string;
  remarks?: string;
  createdAt: string;
  updatedAt?: string;
}

// Performance Types
export type PerformanceStatus = 'DRAFT' | 'PENDING' | 'APPROVED' | 'REJECTED';
export type EvaluationType = 'ACADEMIC' | 'INTERNSHIP' | 'PROJECT' | 'QUARTERLY' | 'ANNUAL' | 'PROBATION' | 'SKILL_ASSESSMENT';
export type GradeType = 'A_PLUS' | 'A' | 'B_PLUS' | 'B' | 'C_PLUS' | 'C' | 'D' | 'F';

export interface PerformanceMetric {
  metricName: string;
  score: number;
  maxScore: number;
  weightage: number;
  comments?: string;
}

export interface Performance {
  id: string;
  studentId: string | {
    id: string;
    studentCode: string;
    firstName: string;
    lastName: string;
  };
  evaluatorId: string;
  evaluatorName: string;
  evaluationType: EvaluationType;
  evaluationPeriod: string;
  overallScore: number;
  grade: GradeType;
  status: PerformanceStatus;
  metrics: PerformanceMetric[];
  feedback?: string;
  strengths?: string;
  areasOfImprovement?: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt?: string;
}

// Dashboard Stats
export interface HRDashboardStats {
  students: {
    total: number;
    active: number;
    inactive: number;
    graduated: number;
    suspended: number;
    onLeave: number;
    byDepartment: Record<string, number>;
  };
  skills: {
    total: number;
    unverified: number;
    verified: number;
    topCategories: Record<string, number>;
  };
  performances: {
    total: number;
    draft: number;
    pending: number;
    approved: number;
    rejected: number;
    byEvaluationType: Record<string, number>;
  };
  documents: {
    total: number;
    pending: number;
    verified: number;
    rejected: number;
    expiringSoon: number;
    byType: Record<string, number>;
  };
  recentActivity: {
    newStudents: number;
    newSkills: number;
    newPerformances: number;
    newDocuments: number;
    period: string;
  };
  pendingActions: {
    skillsToVerify: number;
    performancesToReview: number;
    documentsToVerify: number;
    expiringDocuments: number;
    total: number;
  };
}

export interface AdminDashboardStats extends HRDashboardStats {}

// Form Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface SkillFormData {
  skillName: string;
  category: string;
  proficiencyLevel: SkillLevel;
  yearsOfExperience?: number;
  certified?: boolean;
  certificationName?: string;
  description?: string;
}

export interface DocumentFormData {
  documentName: string;
  documentType: DocumentType;
  file: File;
  expiryDate?: string;
  confidential?: boolean;
}

export interface PerformanceFormData {
  studentId: string;
  evaluatorId: string;
  evaluatorName: string;
  evaluationType: EvaluationType;
  evaluationPeriod: string;
  overallScore: number;
  grade: GradeType;
  status: PerformanceStatus;
  metrics: PerformanceMetric[];
  feedback?: string;
  strengths?: string;
  areasOfImprovement?: string;
}