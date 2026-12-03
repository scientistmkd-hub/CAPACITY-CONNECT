import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppDataProvider } from './context/AppDataContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Public Pages
import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { CoursesPage } from './pages/public/CoursesPage';
import { CourseDetailPage } from './pages/public/CourseDetailPage';
import { TrainersPage } from './pages/public/TrainersPage';
import { ContactPage } from './pages/public/ContactPage';
import { VerifyCertificatePage } from './pages/public/VerifyCertificatePage';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage';

// Shared Protected Pages
import { ProfilePage } from './pages/shared/ProfilePage';
import { NotificationsPage } from './pages/shared/NotificationsPage';

// Trainee Pages
import { TraineeDashboardPage } from './pages/trainee/TraineeDashboardPage';
import { TraineeMyCoursesPage } from './pages/trainee/TraineeMyCoursesPage';
import { TraineeSkillsPage } from './pages/trainee/TraineeSkillsPage';
import { SkillGapAnalysisPage } from './pages/trainee/SkillGapAnalysisPage';
import { TraineeTrainerMatchPage } from './pages/trainee/TraineeTrainerMatchPage';
import { TraineeAssessmentsPage } from './pages/trainee/TraineeAssessmentsPage';
import { TraineeCertificatesPage } from './pages/trainee/TraineeCertificatesPage';
import { AiAssistantPage } from './pages/trainee/AiAssistantPage';

// Trainer Pages
import { TrainerDashboardPage } from './pages/trainer/TrainerDashboardPage';
import { TrainerCoursesPage } from './pages/trainer/TrainerCoursesPage';
import { TrainerCreateCoursePage } from './pages/trainer/TrainerCreateCoursePage';
import { TrainerMaterialsPage } from './pages/trainer/TrainerMaterialsPage';
import { TrainerAssessmentsPage } from './pages/trainer/TrainerAssessmentsPage';
import { TrainerStudentsPage } from './pages/trainer/TrainerStudentsPage';
import { TrainerPerformancePage } from './pages/trainer/TrainerPerformancePage';

// Admin Pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminTrainersPage } from './pages/admin/AdminTrainersPage';
import { AdminTraineesPage } from './pages/admin/AdminTraineesPage';
import { AdminCoursesPage } from './pages/admin/AdminCoursesPage';
import {
  AdminAnnouncementsPage,
  AdminAssessmentsPage,
  AdminCertificatesPage,
  AdminEnrollmentsPage,
  AdminFeedbackPage,
  AdminReportsPage,
  AdminSettingsPage,
} from './pages/admin/AdminOperationsPages';

export default function App() {
  return (
    <ToastProvider>
      <AppDataProvider>
        <AuthProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/courses/:id" element={<CourseDetailPage />} />
              <Route path="/trainers" element={<TrainersPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/verify-certificate" element={<VerifyCertificatePage />} />

              {/* Auth Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Trainee Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['trainee']}>
                    <TraineeDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/my-courses"
                element={
                  <ProtectedRoute allowedRoles={['trainee']}>
                    <TraineeMyCoursesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/skills"
                element={
                  <ProtectedRoute allowedRoles={['trainee']}>
                    <TraineeSkillsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/skill-gaps"
                element={
                  <ProtectedRoute allowedRoles={['trainee']}>
                    <SkillGapAnalysisPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/trainer-match"
                element={
                  <ProtectedRoute allowedRoles={['trainee']}>
                    <TraineeTrainerMatchPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/assessments"
                element={
                  <ProtectedRoute allowedRoles={['trainee']}>
                    <TraineeAssessmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/certificates"
                element={
                  <ProtectedRoute allowedRoles={['trainee']}>
                    <TraineeCertificatesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/ai-assistant"
                element={
                  <ProtectedRoute allowedRoles={['trainee']}>
                    <AiAssistantPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/notifications"
                element={
                  <ProtectedRoute allowedRoles={['trainee']}>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard/profile"
                element={
                  <ProtectedRoute allowedRoles={['trainee']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Trainer Routes */}
              <Route
                path="/trainer"
                element={
                  <ProtectedRoute allowedRoles={['trainer']}>
                    <TrainerDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trainer/courses"
                element={
                  <ProtectedRoute allowedRoles={['trainer']}>
                    <TrainerCoursesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trainer/create-course"
                element={
                  <ProtectedRoute allowedRoles={['trainer']}>
                    <TrainerCreateCoursePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trainer/materials"
                element={
                  <ProtectedRoute allowedRoles={['trainer']}>
                    <TrainerMaterialsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trainer/assessments"
                element={
                  <ProtectedRoute allowedRoles={['trainer']}>
                    <TrainerAssessmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trainer/students"
                element={
                  <ProtectedRoute allowedRoles={['trainer']}>
                    <TrainerStudentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trainer/performance"
                element={
                  <ProtectedRoute allowedRoles={['trainer']}>
                    <TrainerPerformancePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trainer/notifications"
                element={
                  <ProtectedRoute allowedRoles={['trainer']}>
                    <NotificationsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/trainer/profile"
                element={
                  <ProtectedRoute allowedRoles={['trainer']}>
                    <ProfilePage />
                  </ProtectedRoute>
                }
              />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminUsersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/trainers"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminTrainersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/trainees"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminTraineesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/courses"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCoursesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/enrollments"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminEnrollmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/assessments"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminAssessmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/certificates"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminCertificatesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/announcements"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminAnnouncementsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/feedback"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminFeedbackPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/reports"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminReportsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/settings"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminSettingsPage />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </AppDataProvider>
    </ToastProvider>
  );
}
