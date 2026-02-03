import { useEffect, useState } from 'react';
import { hrService } from '@/services/hrService';
import { Header } from '@/components/layout/Header';
import { StatCard } from '@/components/shared/StatCard';
import { PageLoader } from '@/components/shared/PageLoader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { HRDashboardStats } from '@/types';
import { Users, CheckCircle, FileText, Clock, AlertTriangle, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const HRDashboard = () => {
  const { toast } = useToast();
  const [stats, setStats] = useState<HRDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      setIsLoading(true);
      const response = await hrService.getDashboardStats();
      
      if (response.success && response.data) {
        setStats(response.data);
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
        <Header title="HR Dashboard" />
        <PageLoader />
      </>
    );
  }

  return (
    <>
      <Header title="HR Dashboard" />
      <div className="p-6">
        {/* Stats Grid */}
        <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Pending Skill Verifications"
            value={stats?.pendingActions.skillsToVerify || 0}
            icon={<CheckCircle className="h-6 w-6 text-primary" />}
          />
          <StatCard
            title="Pending Documents"
            value={stats?.pendingActions.documentsToVerify || 0}
            icon={<FileText className="h-6 w-6 text-primary" />}
          />
          <StatCard
            title="Expiring Documents"
            value={stats?.pendingActions.expiringDocuments || 0}
            icon={<AlertTriangle className="h-6 w-6 text-primary" />}
          />
          <StatCard
            title="Pending Reviews"
            value={stats?.pendingActions.performancesToReview || 0}
            icon={<Clock className="h-6 w-6 text-primary" />}
          />
        </div>

        {/* Quick Stats */}
        <div className="mb-6 grid gap-4 md:grid-cols-2">
          <StatCard
            title="Total Students"
            value={stats?.students.total || 0}
            icon={<Users className="h-6 w-6 text-primary" />}
          />
          <StatCard
            title="Active Students"
            value={stats?.students.active || 0}
            icon={<TrendingUp className="h-6 w-6 text-primary" />}
          />
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Skill Verification</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-sm text-muted-foreground">
                {stats?.pendingActions.skillsToVerify || 0} skills awaiting verification
              </p>
              <Link to="/hr/skills">
                <Button variant="outline" className="w-full">
                  Verify Skills
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Document Verification</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-sm text-muted-foreground">
                {stats?.pendingActions.documentsToVerify || 0} documents pending review
              </p>
              <Link to="/hr/documents">
                <Button variant="outline" className="w-full">
                  Review Documents
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Performance Reviews</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-sm text-muted-foreground">
                {stats?.pendingActions.performancesToReview || 0} evaluations pending
              </p>
              <Link to="/hr/performance">
                <Button variant="outline" className="w-full">
                  Manage Reviews
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Student Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-sm text-muted-foreground">
                Manage all {stats?.students.total || 0} students
              </p>
              <Link to="/hr/students">
                <Button variant="outline" className="w-full">
                  View Students
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Additional Stats Cards */}
        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Student Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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
              <div className="flex justify-between">
                <span className="text-muted-foreground">On Leave</span>
                <span className="font-medium text-orange-600">{stats?.students.onLeave || 0}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Document Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Documents</span>
                <span className="font-medium">{stats?.documents.total || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Verified</span>
                <span className="font-medium text-green-600">{stats?.documents.verified || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Pending</span>
                <span className="font-medium text-yellow-600">{stats?.documents.pending || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Rejected</span>
                <span className="font-medium text-red-600">{stats?.documents.rejected || 0}</span>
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

export default HRDashboard;