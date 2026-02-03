import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

// Pages
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import AccessDenied from "./pages/AccessDenied";
import Settings from "./pages/Settings";

// Student Pages
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentProfile from "./pages/student/StudentProfile";
import StudentSkills from "./pages/student/StudentSkills";
import StudentDocuments from "./pages/student/StudentDocuments";
import StudentPerformance from "./pages/student/StudentPerformance";

// HR Pages
import HRDashboard from "./pages/hr/HRDashboard";
import HRStudents from "./pages/hr/HRStudents";
import HRStudentDetail from "./pages/hr/HRStudentDetail";
import HRSkillVerification from "./pages/hr/HRSkillVerification";
import HRDocumentVerification from "./pages/hr/HRDocumentVerification";
import HRPerformanceManagement from "./pages/hr/HRPerformanceManagement";

// Admin Pages
import AdminDashboard from "./pages/admin/AdminDashboard";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            
            {/* Redirect root to login */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Student Routes */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['STUDENT']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<StudentDashboard />} />
              <Route path="profile" element={<StudentProfile />} />
              <Route path="skills" element={<StudentSkills />} />
              <Route path="documents" element={<StudentDocuments />} />
              <Route path="performance" element={<StudentPerformance />} />
            </Route>

            {/* HR Routes - Also accessible by ADMIN */}
            <Route
              path="/hr"
              element={
                <ProtectedRoute allowedRoles={['HR', 'ADMIN']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<HRDashboard />} />
              <Route path="students" element={<HRStudents />} />
              <Route path="students/:id" element={<HRStudentDetail />} />
              <Route path="skills" element={<HRSkillVerification />} />
              <Route path="documents" element={<HRDocumentVerification />} />
              <Route path="performance" element={<HRPerformanceManagement />} />
            </Route>

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<AdminDashboard />} />
            </Route>

            {/* Settings Route - All authenticated users */}
            <Route
              path="/settings"
              element={
                <ProtectedRoute allowedRoles={['STUDENT', 'HR', 'ADMIN']}>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Settings />} />
            </Route>

            {/* Error Pages */}
            <Route path="/access-denied" element={<AccessDenied />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
