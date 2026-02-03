import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { performanceService } from '@/services/performanceService';
import { studentService } from '@/services/studentService';
import { Header } from '@/components/layout/Header';
import { PageLoader } from '@/components/shared/PageLoader';
import { EmptyState } from '@/components/shared/EmptyState';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Performance, Student, EvaluationType, PerformanceMetric } from '@/types';
import { Plus, CheckCircle, XCircle, TrendingUp, Loader2, Trash2 } from 'lucide-react';

const performanceSchema = z.object({
  studentId: z.string().min(1, 'Student is required'),
  evaluationType: z.enum(['SEMESTER', 'ANNUAL', 'PROJECT', 'INTERNSHIP']),
  period: z.string().min(1, 'Period is required'),
  remarks: z.string().optional(),
});

type PerformanceFormData = z.infer<typeof performanceSchema>;

const HRPerformanceManagement = () => {
  const { toast } = useToast();
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [rejectPerf, setRejectPerf] = useState<Performance | null>(null);
  const [rejectRemarks, setRejectRemarks] = useState('');
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([
    { name: 'Academic Performance', score: 0, maxScore: 100 },
    { name: 'Attendance', score: 0, maxScore: 100 },
    { name: 'Project Work', score: 0, maxScore: 100 },
  ]);

  const form = useForm<PerformanceFormData>({
    resolver: zodResolver(performanceSchema),
    defaultValues: {
      studentId: '',
      evaluationType: 'SEMESTER',
      period: '',
      remarks: '',
    },
  });

  const fetchData = async () => {
    setIsLoading(true);
    const [perfRes, studentsRes] = await Promise.all([
      performanceService.getPendingPerformance(),
      studentService.getAllStudents(1, 100),
    ]);
    
    if (perfRes.success) {
      setPerformances(perfRes.data || []);
    }
    if (studentsRes.success && studentsRes.data) {
      // Handle both array and paginated response
      const studentData = Array.isArray(studentsRes.data) 
        ? studentsRes.data 
        : studentsRes.data.data || [];
      setStudents(studentData);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onSubmit = async (data: PerformanceFormData) => {
    setIsSaving(true);
    const response = await performanceService.createPerformance({
      studentId: data.studentId,
      evaluationType: data.evaluationType as EvaluationType,
      period: data.period,
      metrics,
      remarks: data.remarks,
    });
    
    if (response.success) {
      toast({
        title: 'Success',
        description: 'Performance evaluation created',
      });
      setIsCreateOpen(false);
      form.reset();
      setMetrics([
        { name: 'Academic Performance', score: 0, maxScore: 100 },
        { name: 'Attendance', score: 0, maxScore: 100 },
        { name: 'Project Work', score: 0, maxScore: 100 },
      ]);
      fetchData();
    } else {
      toast({
        title: 'Error',
        description: response.message || 'Failed to create evaluation',
        variant: 'destructive',
      });
    }
    setIsSaving(false);
  };

  const handleApprove = async (perf: Performance) => {
    setIsProcessing(perf.id);
    const response = await performanceService.approvePerformance(perf.id);
    
    if (response.success) {
      toast({
        title: 'Success',
        description: 'Performance evaluation approved',
      });
      fetchData();
    } else {
      toast({
        title: 'Error',
        description: response.message || 'Failed to approve',
        variant: 'destructive',
      });
    }
    setIsProcessing(null);
  };

  const handleReject = async () => {
    if (!rejectPerf || !rejectRemarks.trim()) {
      toast({
        title: 'Error',
        description: 'Please provide rejection remarks',
        variant: 'destructive',
      });
      return;
    }

    setIsProcessing(rejectPerf.id);
    const response = await performanceService.rejectPerformance(rejectPerf.id, rejectRemarks);
    
    if (response.success) {
      toast({
        title: 'Success',
        description: 'Performance evaluation rejected',
      });
      setRejectPerf(null);
      setRejectRemarks('');
      fetchData();
    } else {
      toast({
        title: 'Error',
        description: response.message || 'Failed to reject',
        variant: 'destructive',
      });
    }
    setIsProcessing(null);
  };

  const updateMetric = (index: number, field: keyof PerformanceMetric, value: string | number) => {
    const updated = [...metrics];
    updated[index] = { ...updated[index], [field]: value };
    setMetrics(updated);
  };

  const addMetric = () => {
    setMetrics([...metrics, { name: '', score: 0, maxScore: 100 }]);
  };

  const removeMetric = (index: number) => {
    if (metrics.length > 1) {
      setMetrics(metrics.filter((_, i) => i !== index));
    }
  };

  if (isLoading) {
    return (
      <>
        <Header title="Performance Management" />
        <PageLoader />
      </>
    );
  }

  return (
    <>
      <Header title="Performance Management" />
      <div className="p-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold">Performance Evaluations</h2>
            <p className="text-sm text-muted-foreground">
              Create and manage student performance evaluations
            </p>
          </div>
          <Button onClick={() => setIsCreateOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Evaluation
          </Button>
        </div>

        <Tabs defaultValue="pending">
          <TabsList>
            <TabsTrigger value="pending">Pending Review</TabsTrigger>
            <TabsTrigger value="all">All Evaluations</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-4">
            {performances.length === 0 ? (
              <EmptyState
                title="No pending evaluations"
                description="All evaluations have been processed"
                icon={<TrendingUp className="h-8 w-8 text-muted-foreground" />}
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {performances.map((perf) => (
                  <Card key={perf.id}>
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base">
                            {perf.studentName || 'Student'}
                          </CardTitle>
                          <p className="text-sm text-muted-foreground">
                            {perf.evaluationType} - {perf.period}
                          </p>
                        </div>
                        <StatusBadge status={perf.status} />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm text-muted-foreground">Overall Score</span>
                        <div className="text-right">
                          <span className="text-2xl font-bold">{perf.grade}</span>
                          <span className="ml-2 text-muted-foreground">({perf.overallScore}%)</span>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">By: {perf.evaluatedBy}</p>
                    </CardContent>
                    <CardFooter className="gap-2 border-t pt-4">
                      <Button
                        className="flex-1"
                        onClick={() => handleApprove(perf)}
                        disabled={isProcessing === perf.id}
                      >
                        {isProcessing === perf.id ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle className="mr-2 h-4 w-4" />
                        )}
                        Approve
                      </Button>
                      <Button
                        variant="destructive"
                        className="flex-1"
                        onClick={() => setRejectPerf(perf)}
                        disabled={isProcessing === perf.id}
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Reject
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="all" className="mt-4">
            <EmptyState
              title="View all evaluations"
              description="Implement full evaluation history view"
              icon={<TrendingUp className="h-8 w-8 text-muted-foreground" />}
            />
          </TabsContent>
        </Tabs>

        {/* Create Evaluation Modal */}
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Performance Evaluation</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="studentId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Student</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select student" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {students.map((student) => (
                            <SelectItem key={student.id} value={student.id}>
                              {student.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid gap-4 md:grid-cols-2">
                  <FormField
                    control={form.control}
                    name="evaluationType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Evaluation Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="SEMESTER">Semester</SelectItem>
                            <SelectItem value="ANNUAL">Annual</SelectItem>
                            <SelectItem value="PROJECT">Project</SelectItem>
                            <SelectItem value="INTERNSHIP">Internship</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="period"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Period</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Fall 2024" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <FormLabel>Metrics</FormLabel>
                    <Button type="button" variant="outline" size="sm" onClick={addMetric}>
                      <Plus className="mr-1 h-3 w-3" />
                      Add Metric
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {metrics.map((metric, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <Input
                          placeholder="Metric name"
                          value={metric.name}
                          onChange={(e) => updateMetric(index, 'name', e.target.value)}
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          placeholder="Score"
                          value={metric.score}
                          onChange={(e) => updateMetric(index, 'score', Number(e.target.value))}
                          className="w-20"
                          min={0}
                          max={metric.maxScore}
                        />
                        <span className="text-muted-foreground">/</span>
                        <Input
                          type="number"
                          placeholder="Max"
                          value={metric.maxScore}
                          onChange={(e) => updateMetric(index, 'maxScore', Number(e.target.value))}
                          className="w-20"
                          min={1}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => removeMetric(index)}
                          disabled={metrics.length <= 1}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <FormField
                  control={form.control}
                  name="remarks"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Remarks (Optional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Additional comments..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Create Evaluation'
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>

        {/* Reject Modal */}
        <Dialog open={!!rejectPerf} onOpenChange={() => setRejectPerf(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject Evaluation</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Please provide a reason for rejecting this evaluation for {rejectPerf?.studentName}
              </p>
              <Input
                placeholder="Enter rejection remarks..."
                value={rejectRemarks}
                onChange={(e) => setRejectRemarks(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setRejectPerf(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleReject}
                disabled={!rejectRemarks.trim() || isProcessing === rejectPerf?.id}
              >
                {isProcessing === rejectPerf?.id ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  'Reject Evaluation'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
};

export default HRPerformanceManagement;
