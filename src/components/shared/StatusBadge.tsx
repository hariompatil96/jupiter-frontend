import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type StatusType = 
  | 'ACTIVE' | 'GRADUATED' | 'SUSPENDED' | 'ALUMNI'
  | 'PENDING' | 'VERIFIED' | 'REJECTED' | 'APPROVED'
  | 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT'
  | 'STUDENT' | 'HR' | 'ADMIN';

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

const statusConfig: Record<StatusType, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  ACTIVE: { label: 'Active', variant: 'default' },
  GRADUATED: { label: 'Graduated', variant: 'secondary' },
  SUSPENDED: { label: 'Suspended', variant: 'destructive' },
  ALUMNI: { label: 'Alumni', variant: 'outline' },
  PENDING: { label: 'Pending', variant: 'secondary' },
  VERIFIED: { label: 'Verified', variant: 'default' },
  APPROVED: { label: 'Approved', variant: 'default' },
  REJECTED: { label: 'Rejected', variant: 'destructive' },
  BEGINNER: { label: 'Beginner', variant: 'outline' },
  INTERMEDIATE: { label: 'Intermediate', variant: 'secondary' },
  ADVANCED: { label: 'Advanced', variant: 'default' },
  EXPERT: { label: 'Expert', variant: 'default' },
  STUDENT: { label: 'Student', variant: 'secondary' },
  HR: { label: 'HR', variant: 'default' },
  ADMIN: { label: 'Admin', variant: 'default' },
};

export const StatusBadge = ({ status, className }: StatusBadgeProps) => {
  const config = statusConfig[status] || { label: status, variant: 'outline' as const };
  
  return (
    <Badge variant={config.variant} className={cn(className)}>
      {config.label}
    </Badge>
  );
};
