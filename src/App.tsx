import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { AuthProvider, useAuth } from '@/lib/auth';
import { PublicLayout, AppLayout } from '@/components/layouts';
import LandingPage from '@/pages/LandingPage';
import VerifyPage from '@/pages/VerifyPage';
import { LoginPage } from '@/pages/LoginPage';
import PrivacyPage from '@/pages/PrivacyPage';
import TermsPage from '@/pages/TermsPage';
import ContactPage from '@/pages/ContactPage';
import EnrollmentPage from '@/pages/student/EnrollmentPage';
import DashboardPage from '@/pages/student/DashboardPage';
import ProgramPage from '@/pages/student/ProgramPage';
import WeekPage from '@/pages/student/WeekPage';
import QuizPage from '@/pages/student/QuizPage';
import IdeasPage from '@/pages/student/IdeasPage';
import SubmitProjectPage from '@/pages/student/SubmitProjectPage';
import ReviewReportPage from '@/pages/student/ReviewReportPage';
import DocumentsPage from '@/pages/student/DocumentsPage';
import SettingsPage from '@/pages/student/SettingsPage';
import AdminOverviewPage from '@/pages/admin/AdminOverviewPage';
import AdminStudentsPage from '@/pages/admin/AdminStudentsPage';
import AdminReviewQueuePage from '@/pages/admin/AdminReviewQueuePage';
import AdminContentPage from '@/pages/admin/AdminContentPage';
import AdminCertificatesPage from '@/pages/admin/AdminCertificatesPage';

function Protected({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">Loading…</div>
    );
  }
  if (!session) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return <>{children}</>;
}

function AdminOnly({ children }: { children: ReactNode }) {
  const { profile, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400">Loading…</div>
    );
  }
  if (profile?.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/verify/:certificateId" element={<VerifyPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/contact" element={<ContactPage />} />
          </Route>
          <Route
            element={
              <Protected>
                <AppLayout />
              </Protected>
            }
          >
            <Route path="/enroll" element={<EnrollmentPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/program" element={<ProgramPage />} />
            <Route path="/program/week/:weekNumber" element={<WeekPage />} />
            <Route path="/program/quiz/:weekNumber" element={<QuizPage />} />
            <Route path="/program/ideas" element={<IdeasPage />} />
            <Route path="/submit" element={<SubmitProjectPage />} />
            <Route path="/review/:submissionId" element={<ReviewReportPage />} />
            <Route path="/documents" element={<DocumentsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
          <Route
            path="/admin"
            element={
              <AdminOnly>
                <AppLayout />
              </AdminOnly>
            }
          >
            <Route index element={<AdminOverviewPage />} />
            <Route path="students" element={<AdminStudentsPage />} />
            <Route path="reviews" element={<AdminReviewQueuePage />} />
            <Route path="content" element={<AdminContentPage />} />
            <Route path="certificates" element={<AdminCertificatesPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
