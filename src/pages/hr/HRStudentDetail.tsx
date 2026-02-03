import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { studentService } from '@/services/studentService';
import { skillService } from '@/services/skillService';
import { documentService } from '@/services/documentService';
import { performanceService } from '@/services/performanceService';
import { Header } from '@/components/layout/Header';
import { PageLoader } from '@/components/shared/PageLoader';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Student, Skill, Document, Performance } from '@/types';
import { ArrowLeft, Mail, Phone, MapPin, Calendar, GraduationCap } from 'lucide-react';

const HRStudentDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [student, setStudent] = useState<Student | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;

      setIsLoading(true);
      try {
        const [studentRes, skillsRes, docsRes, perfRes] = await Promise.all([
          studentService.getStudent(id),
          skillService.getStudentSkills(id),
          documentService.getStudentDocuments(id),
          performanceService.getStudentPerformance(id),
        ]);

        if (studentRes.success && studentRes.data) {
          setStudent(studentRes.data);
        }
        if (skillsRes.success) setSkills(skillsRes.data || []);
        if (docsRes.success) setDocuments(docsRes.data || []);
        if (perfRes.success) setPerformances(perfRes.data || []);
      } catch {
        toast({
          title: 'Error',
          description: 'Failed to load student data',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [id, toast]);

  if (isLoading) {
    return (
      <>
        <Header title="Student Details" />
        <PageLoader />
      </>
    );
  }

  if (!student) {
    return (
      <>
        <Header title="Student Details" />
        <div className="p-6">
          <p>Student not found</p>
        </div>
      </>
    );
  }

  return (
    <>
      <Header title="Student Details" />
      <div className="p-6">
        <Button variant="ghost" className="mb-4" onClick={() => navigate('/hr/students')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Students
        </Button>

        {/* Profile Card */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-start gap-6">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary text-3xl font-bold text-primary-foreground">
                {student.name?.charAt(0).toUpperCase() || 'S'}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h2 className="text-2xl font-bold">{student.name}</h2>
                  <StatusBadge status={student.status} />
                </div>
                <div className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2 lg:grid-cols-4">
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    {student.email}
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    {student.phone || 'N/A'}
                  </div>
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    {student.department} - {student.course}
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    Semester {student.semester}
                  </div>
                </div>
                {student.address && (
                  <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {[student.address.city, student.address.state, student.address.country]
                      .filter(Boolean)
                      .join(', ')}
                  </div>
                )}
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">CGPA</p>
                <p className="text-3xl font-bold">{student.cgpa?.toFixed(2) || 'N/A'}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="skills">
          <TabsList>
            <TabsTrigger value="skills">Skills ({skills.length})</TabsTrigger>
            <TabsTrigger value="documents">Documents ({documents.length})</TabsTrigger>
            <TabsTrigger value="performance">Performance ({performances.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="skills" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Skills</CardTitle>
              </CardHeader>
              <CardContent>
                {skills.length === 0 ? (
                  <p className="text-muted-foreground">No skills added</p>
                ) : (
                  <div className="space-y-3">
                    {skills.map((skill) => (
                      <div key={skill.id} className="flex items-center justify-between rounded-lg border p-3">
                        <div>
                          <p className="font-medium">{skill.skillName}</p>
                          <p className="text-sm text-muted-foreground">{skill.category}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <StatusBadge status={skill.level} />
                          <StatusBadge status={skill.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documents" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Documents</CardTitle>
              </CardHeader>
              <CardContent>
                {documents.length === 0 ? (
                  <p className="text-muted-foreground">No documents uploaded</p>
                ) : (
                  <div className="space-y-3">
                    {documents.map((doc) => (
                      <div key={doc.id} className="flex items-center justify-between rounded-lg border p-3">
                        <div>
                          <p className="font-medium">{doc.documentName}</p>
                          <p className="text-sm text-muted-foreground">{doc.documentType}</p>
                        </div>
                        <StatusBadge status={doc.status} />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle>Performance Evaluations</CardTitle>
              </CardHeader>
              <CardContent>
                {performances.length === 0 ? (
                  <p className="text-muted-foreground">No performance evaluations</p>
                ) : (
                  <div className="space-y-3">
                    {performances.map((perf) => (
                      <div key={perf.id} className="flex items-center justify-between rounded-lg border p-3">
                        <div>
                          <p className="font-medium">{perf.evaluationType} - {perf.period}</p>
                          <p className="text-sm text-muted-foreground">By: {perf.evaluatedBy}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <p className="text-lg font-bold">{perf.grade}</p>
                            <p className="text-sm text-muted-foreground">{perf.overallScore}%</p>
                          </div>
                          <StatusBadge status={perf.status} />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default HRStudentDetail;
