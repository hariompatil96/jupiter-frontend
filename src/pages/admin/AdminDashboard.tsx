import { useEffect, useState } from 'react';
import { adminService } from '@/services/adminService';
import { Header } from '@/components/layout/Header';
import { StatCard } from '@/components/shared/StatCard';
import { PageLoader } from '@/components/shared/PageLoader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Users, UserCog, FileText, Award, Activity } from 'lucide-react';

// Define the actual API response structure
interface ApiStatsResponse {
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

const AdminDashboard = () => {
  const { toast } = useToast();
  const [stats, setStats] = useState<ApiStatsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      const response = await adminService.getDashboardStats();
      
      if (response.success && response.data) {
        setStats(response.data as ApiStatsResponse);
      } else {
        toast({
          title: 'Error',
          description: response.message || 'Failed to load dashboard stats',
          variant: 'destructive',
        });
      }
      setIsLoading(false);
    };

    fetchStats();
  }, [toast]);

  if (isLoading) {
    return (
      <>
        <Header title="Admin Dashboard" />
        <PageLoader />
      </>
    );
  }

  // Calculate system health based on pending actions
  const getSystemHealth = (): 'HEALTHY' | 'WARNING' | 'CRITICAL' => {
    if (!stats) return 'HEALTHY';
    const pendingTotal = stats.pendingActions.total;
    if (pendingTotal === 0) return 'HEALTHY';
    if (pendingTotal < 10) return 'WARNING';
    return 'CRITICAL';
  };

  const systemHealth = getSystemHealth();

  const getHealthColor = (health: string) => {
    switch (health) {
      case 'HEALTHY':
        return 'text-green-600';
      case 'WARNING':
        return 'text-yellow-600';
      case 'CRITICAL':
        return 'text-red-600';
      default:
        return 'text-muted-foreground';
    }
  };

  return (
    <>
      <Header title="Admin Dashboard" />
      <div className="p-6">
        {/* System Status */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5" />
              System Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className={`h-3 w-3 rounded-full ${systemHealth === 'HEALTHY' ? 'bg-green-500' : systemHealth === 'WARNING' ? 'bg-yellow-500' : 'bg-red-500'}`} />
              <span className={`font-medium ${getHealthColor(systemHealth)}`}>
                {systemHealth}
              </span>
              {stats?.pendingActions.total ? (
                <span className="text-sm text-muted-foreground ml-2">
                  ({stats.pendingActions.total} pending action{stats.pendingActions.total !== 1 ? 's' : ''})
                </span>
              ) : null}
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Students"
            value={stats?.students.total || 0}
            icon={<Users className="h-6 w-6 text-primary" />}
          />
          <StatCard
            title="Total HR Staff"
            value={0}
            icon={<UserCog className="h-6 w-6 text-primary" />}
          />
          <StatCard
            title="Total Documents"
            value={stats?.documents.total || 0}
            icon={<FileText className="h-6 w-6 text-primary" />}
          />
          <StatCard
            title="Total Skills"
            value={stats?.skills.total || 0}
            icon={<Award className="h-6 w-6 text-primary" />}
          />
        </div>

        {/* Admin Overview Cards */}
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Student Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Students</span>
                <span className="font-medium">{stats?.students.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Active</span>
                <span className="font-medium text-green-600">{stats?.students.active || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Graduated</span>
                <span className="font-medium">{stats?.students.graduated || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Suspended</span>
                <span className="font-medium text-red-600">{stats?.students.suspended || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pending Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Skills to Verify</span>
                <span className="font-medium">{stats?.pendingActions.skillsToVerify || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Documents to Verify</span>
                <span className="font-medium">{stats?.pendingActions.documentsToVerify || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Performance Reviews</span>
                <span className="font-medium">{stats?.pendingActions.performancesToReview || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expiring Documents</span>
                <span className="font-medium text-orange-600">{stats?.pendingActions.expiringDocuments || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <p className="text-sm text-muted-foreground">Last {stats?.recentActivity.period || '7 days'}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">New Students</span>
                <span className="font-medium">{stats?.recentActivity.newStudents || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">New Skills</span>
                <span className="font-medium">{stats?.recentActivity.newSkills || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">New Documents</span>
                <span className="font-medium">{stats?.recentActivity.newDocuments || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">New Performances</span>
                <span className="font-medium">{stats?.recentActivity.newPerformances || 0}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default AdminDashboard;  