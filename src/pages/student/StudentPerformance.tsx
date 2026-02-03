import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { performanceService } from '@/services/performanceService';
import { Header } from '@/components/layout/Header';
import { PageLoader } from '@/components/shared/PageLoader';
import { EmptyState } from '@/components/shared/EmptyState';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Performance } from '@/types';
import { TrendingUp, Calendar, Award, User } from 'lucide-react';

// Helper function to map performance status to StatusBadge status type
const mapPerformanceStatus = (status: string) => {
  const statusMap: Record<string, 'PENDING' | 'APPROVED' | 'REJECTED' | 'ACTIVE'> = {
    DRAFT: 'PENDING',
    PENDING: 'PENDING',
    APPROVED: 'APPROVED',
    REJECTED: 'REJECTED',
    SUBMITTED: 'PENDING',
    UNDER_REVIEW: 'PENDING',
  };
  return statusMap[status] || 'PENDING';
};

const StudentPerformance = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPerformance = async () => {
      if (!user?.studentId && !user?.id) return;

      setIsLoading(true);
      const studentId = user.studentId || user.id;
      const response = await performanceService.getStudentPerformance(studentId);
      
      if (response.success) {
        setPerformances(response.data || []);
      } else {
        toast({
          title: 'Error',
          description: response.message || 'Failed to load performance data',
          variant: 'destructive',
        });
      }
      setIsLoading(false);
    };

    fetchPerformance();
  }, [user?.id, user?.studentId, toast]);

  const getEvaluationTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      ACADEMIC: 'Academic Evaluation',
      SEMESTER: 'Semester Evaluation',
      ANNUAL: 'Annual Review',
      PROJECT: 'Project Evaluation',
      INTERNSHIP: 'Internship Review',
      QUARTERLY: 'Quarterly Review',
      PROBATION: 'Probation Review',
      SKILL_ASSESSMENT: 'Skill Assessment',
    };
    return labels[type] || type;
  };

  const getGradeLabel = (grade: string) => {
    const labels: Record<string, string> = {
      A_PLUS: 'A+',
      A: 'A',
      B_PLUS: 'B+',
      B: 'B',
      C_PLUS: 'C+',
      C: 'C',
      D: 'D',
      F: 'F',
    };
    return labels[grade] || grade;
  };

  if (isLoading) {
    return (
      <>
        <Header title="Performance" />
        <PageLoader />
      </>
    );
  }

  return (
    <>
      <Header title="Performance" />
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Performance History</h2>
          <p className="text-sm text-muted-foreground">
            View your evaluation scores and grades
          </p>
        </div>

        {performances.length === 0 ? (
          <EmptyState
            title="No evaluations yet"
            description="Your performance evaluations will appear here once they are completed"
            icon={<TrendingUp className="h-8 w-8 text-muted-foreground" />}
          />
        ) : (
          <div className="space-y-4">
            {performances.map((perf) => (
              <Card key={perf.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        {getEvaluationTypeLabel(perf.evaluationType)}
                      </CardTitle>
                      <div className="mt-1 flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {perf.evaluationPeriod}
                        </span>
                        <span className="flex items-center gap-1">
                          <User className="h-4 w-4" />
                          By: {perf.evaluatorName}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          <Award className="h-5 w-5 text-primary" />
                          <span className="text-2xl font-bold">{getGradeLabel(perf.grade)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Score: {perf.overallScore}%
                        </p>
                      </div>
                      <StatusBadge status={mapPerformanceStatus(perf.status)} />
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <h4 className="mb-3 text-sm font-medium">Performance Metrics</h4>
                  <div className="space-y-3">
                    {perf.metrics.map((metric, index) => (
                      <div key={index}>
                        <div className="mb-1 flex items-center justify-between text-sm">
                          <span className="font-medium">{metric.metricName}</span>
                          <span className="text-muted-foreground">
                            {metric.score}/{metric.maxScore} ({metric.weightage}%)
                          </span>
                        </div>
                        <Progress
                          value={(metric.score / metric.maxScore) * 100}
                          className="h-2"
                        />
                        {metric.comments && (
                          <p className="mt-1 text-xs text-muted-foreground">{metric.comments}</p>
                        )}
                      </div>
                    ))}
                  </div>

                  {perf.feedback && (
                    <div className="mt-4 rounded-lg bg-muted p-3">
                      <p className="text-sm font-medium">Feedback</p>
                      <p className="mt-1 text-sm text-muted-foreground">{perf.feedback}</p>
                    </div>
                  )}

                  {perf.strengths && (
                    <div className="mt-3 rounded-lg border border-green-200 bg-green-50 p-3">
                      <p className="text-sm font-medium text-green-800">Strengths</p>
                      <p className="mt-1 text-sm text-green-700">{perf.strengths}</p>
                    </div>
                  )}

                  {perf.areasOfImprovement && (
                    <div className="mt-3 rounded-lg border border-orange-200 bg-orange-50 p-3">
                      <p className="text-sm font-medium text-orange-800">Areas of Improvement</p>
                      <p className="mt-1 text-sm text-orange-700">{perf.areasOfImprovement}</p>
                    </div>
                  )}

                  {perf.status === 'REJECTED' && perf.rejectionReason && (
                    <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3">
                      <p className="text-sm font-medium text-red-800">Rejection Reason</p>
                      <p className="mt-1 text-sm text-red-700">{perf.rejectionReason}</p>
                    </div>
                  )}

                  {perf.approvedAt && (
                    <p className="mt-3 text-xs text-muted-foreground">
                      Approved on: {new Date(perf.approvedAt).toLocaleDateString()}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

export default StudentPerformance;