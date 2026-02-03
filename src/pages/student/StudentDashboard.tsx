import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { studentService } from "@/services/studentService";
import { skillService } from "@/services/skillService";
import { documentService } from "@/services/documentService";
import { performanceService } from "@/services/performanceService";
import { Header } from "@/components/layout/Header";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PageLoader } from "@/components/shared/PageLoader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Student, StudentStats } from "@/types";
import { mapStudentStatus } from "@/utils/statusMappers";
import {
  Award,
  FileText,
  TrendingUp,
  CheckCircle2,
  GraduationCap,
  BookOpen,
  Calendar,
} from "lucide-react";

const StudentDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [student, setStudent] = useState<Student | null>(null);
  const [stats, setStats] = useState<StudentStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.id) return;

      setIsLoading(true);
      try {
        const [studentRes, skillsRes, docsRes, perfRes] = await Promise.all([
          studentService.getStudent(user.studentId || user.id),
          skillService.getStudentSkills(user.studentId || user.id),
          documentService.getStudentDocuments(user.studentId || user.id),
          performanceService.getStudentPerformance(user.studentId || user.id),
        ]);

        if (studentRes.success && studentRes.data) {
          setStudent(studentRes.data);
        }

        // Calculate stats from responses
        const skills = skillsRes.success ? skillsRes.data || [] : [];
        const docs = docsRes.success ? docsRes.data || [] : [];
        const perf = perfRes.success ? perfRes.data || [] : [];

        setStats({
          totalSkills: skills.length,
          verifiedSkills: skills.filter((s) => s.verifiedByHr === true).length,
          documentsUploaded: docs.length,
          performanceEvaluations: perf.filter((p) => p.status === "APPROVED")
            .length,
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to load dashboard data",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user?.id, toast]);

  if (isLoading) {
    return (
      <>
        <Header title="Dashboard" />
        <PageLoader />
      </>
    );
  }

  return (
    <>
      <Header title="Dashboard" />
      <div className="p-6">
        {/* Profile Summary Card */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-start gap-6">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-bold text-primary-foreground">
                {student?.firstName?.charAt(0).toUpperCase() || "S"}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-bold">
                    {student?.firstName} {student?.lastName || ""}
                  </h2>
                  {student?.status && (
                    <StatusBadge status={mapStudentStatus(student.status)} />
                  )}
                </div>
                <p className="text-muted-foreground">{student?.email}</p>
                <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {student?.department || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{student?.course || "N/A"}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      Semester {student?.semester || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm font-medium">
                      CGPA: {student?.cgpa?.toFixed(2) || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Skills"
            value={stats?.totalSkills || 0}
            icon={<Award className="h-6 w-6 text-primary" />}
          />
          <StatCard
            title="Verified Skills"
            value={stats?.verifiedSkills || 0}
            icon={<CheckCircle2 className="h-6 w-6 text-primary" />}
          />
          <StatCard
            title="Documents Uploaded"
            value={stats?.documentsUploaded || 0}
            icon={<FileText className="h-6 w-6 text-primary" />}
          />
          <StatCard
            title="Performance Evaluations"
            value={stats?.performanceEvaluations || 0}
            icon={<TrendingUp className="h-6 w-6 text-primary" />}
          />
        </div>

        {/* Quick Actions / Recent Activity */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Academic Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Enrollment Year</span>
                <span className="font-medium">
                  {student?.enrollmentYear || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Current Semester</span>
                <span className="font-medium">
                  {student?.semester || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">CGPA</span>
                <span className="font-medium">
                  {student?.cgpa?.toFixed(2) || "N/A"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                {student?.status && (
                  <StatusBadge status={mapStudentStatus(student.status)} />
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Verification Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  Skills Pending Verification
                </span>
                <span className="font-medium">
                  {(stats?.totalSkills || 0) - (stats?.verifiedSkills || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Skills Verified</span>
                <span className="font-medium">
                  {stats?.verifiedSkills || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  Documents Uploaded
                </span>
                <span className="font-medium">
                  {stats?.documentsUploaded || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">
                  Evaluations Completed
                </span>
                <span className="font-medium">
                  {stats?.performanceEvaluations || 0}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
};

export default StudentDashboard;