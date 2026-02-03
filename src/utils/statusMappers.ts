import { StatusType } from '@/types';

/**
 * Maps Student status values to valid StatusBadge StatusType values
 */
export const mapStudentStatus = (status: string): StatusType => {
  const statusMap: Record<string, StatusType> = {
    ACTIVE: 'ACTIVE',
    INACTIVE: 'PENDING', // or could be a new status if you add it to StatusType
    GRADUATED: 'APPROVED',
    SUSPENDED: 'REJECTED',
    ALUMNI: 'APPROVED',
    PENDING: 'PENDING',
    ENROLLED: 'ACTIVE',
  };

  return statusMap[status] || 'PENDING';
};

/**
 * Maps Performance status values to valid StatusBadge StatusType values
 */
export const mapPerformanceStatus = (status: string): StatusType => {
  const statusMap: Record<string, StatusType> = {
    DRAFT: 'PENDING',
    PENDING: 'PENDING',
    APPROVED: 'APPROVED',
    REJECTED: 'REJECTED',
    SUBMITTED: 'PENDING',
    UNDER_REVIEW: 'PENDING',
  };

  return statusMap[status] || 'PENDING';
};