import React, { createContext, useCallback, useContext, useState } from 'react';
import type {
  Announcement,
  AssessmentResult,
  Certificate,
  Course,
  CourseCategory,
  CourseStatus,
  Enrollment,
  FeedbackEntry,
  Lesson,
  Material,
  NotificationItem,
  NotificationType,
  PlatformDataset,
  Quiz,
  SkillEntry,
  TrainerProfile,
  User,
} from '../types';
import { getSkillLevelLabel } from '../services/matchingService';
import { loadDataset, resetDemoDataset, saveDataset } from '../services/storageService';

interface AppDataContextValue {
  dataset: PlatformDataset;
  resetAllDemoData: () => void;
  // Users
  addUserWithRole: (input: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    institution: string;
    department: string;
    qualification: string;
    role: 'trainee' | 'trainer';
  }) => User;
  updateUser: (userId: string, updates: Partial<User>) => void;
  updateTrainerProfile: (userId: string, updates: Partial<TrainerProfile>) => void;
  approveOrRejectTrainer: (trainerId: string, decision: 'approved' | 'rejected') => void;
  // Courses & Lessons
  createCourse: (course: Omit<Course, 'id' | 'createdAt'>, initialLessons?: Omit<Lesson, 'id' | 'courseId'>[]) => Course;
  updateCourse: (courseId: string, updates: Partial<Course>) => void;
  deleteCourse: (courseId: string) => void;
  setCourseStatus: (courseId: string, status: CourseStatus) => void;
  addLessonToCourse: (courseId: string, lesson: Omit<Lesson, 'id' | 'courseId'>) => Lesson;
  // Enrollments
  enrollInCourse: (courseId: string, traineeId: string) => Enrollment;
  toggleLessonComplete: (courseId: string, traineeId: string, lessonId: string) => void;
  // Materials
  addMaterial: (material: Omit<Material, 'id' | 'uploadedAt'>) => Material;
  deleteMaterial: (materialId: string) => void;
  // Skills
  upsertSkill: (input: {
    userId: string;
    name: string;
    category: CourseCategory;
    proficiency: number;
    targetLevel: number;
  }) => SkillEntry;
  deleteSkill: (skillId: string) => void;
  // Quizzes & Results
  createQuiz: (quiz: Omit<Quiz, 'id'>) => Quiz;
  updateQuiz: (quizId: string, updates: Partial<Quiz>) => void;
  submitQuizAttempt: (input: {
    quizId: string;
    traineeId: string;
    selectedAnswers: Record<string, number>;
  }) => AssessmentResult;
  // Certificates
  verifyCertificateById: (certId: string) => Certificate | undefined;
  // Feedback
  submitFeedback: (entry: Omit<FeedbackEntry, 'id' | 'createdAt'>) => FeedbackEntry;
  // Notifications & Announcements
  pushNotification: (input: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    link?: string;
  }) => void;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: (userId: string) => void;
  publishAnnouncement: (input: Omit<Announcement, 'id' | 'createdAt'>) => Announcement;
}

const AppDataContext = createContext<AppDataContextValue | undefined>(undefined);

export const AppDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [dataset, setDataset] = useState<PlatformDataset>(() => loadDataset());

  const commit = useCallback((updater: (prev: PlatformDataset) => PlatformDataset) => {
    setDataset((prev) => {
      const next = updater(prev);
      saveDataset(next);
      return next;
    });
  }, []);

  const resetAllDemoData = useCallback(() => {
    const fresh = resetDemoDataset();
    setDataset(fresh);
  }, []);

  const addUserWithRole: AppDataContextValue['addUserWithRole'] = useCallback(
    (input) => {
      const id = `usr-${input.role}-${Date.now().toString().slice(-6)}`;
      const today = new Date().toISOString().slice(0, 10);
      const newUser: User = {
        id,
        fullName: input.fullName.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
        phone: input.phone.trim(),
        institution: input.institution.trim(),
        department: input.department.trim(),
        qualification: input.qualification.trim(),
        role: input.role,
        status: input.role === 'trainer' ? 'pending' : 'active',
        createdAt: today,
      };

      commit((prev) => {
        const nextTrainees =
          input.role === 'trainee'
            ? [
                ...prev.trainees,
                {
                  userId: id,
                  careerGoal: 'Full-Stack Competency Development',
                  preferredCategories: ['Web Development', 'Programming'] as CourseCategory[],
                  targetRole: 'Software Engineer',
                },
              ]
            : prev.trainees;

        const nextTrainers =
          input.role === 'trainer'
            ? [
                ...prev.trainers,
                {
                  userId: id,
                  expertise: [input.department || 'Software Engineering'],
                  specializations: ['Programming', 'Professional Development'] as CourseCategory[],
                  experienceYears: 3,
                  headline: `${input.qualification} Instructor at ${input.institution}`,
                  approvalStatus: 'pending' as const,
                  rating: 4.5,
                  availability: 'Flexible · By Appointment',
                },
              ]
            : prev.trainers;

        const adminNotification: NotificationItem = {
          id: `not-${Date.now()}`,
          userId: 'usr-admin-1',
          type: input.role === 'trainer' ? 'Trainer Approval' : 'New Course Available',
          title:
            input.role === 'trainer'
              ? `Trainer Application: ${newUser.fullName}`
              : `New Trainee Joined: ${newUser.fullName}`,
          message:
            input.role === 'trainer'
              ? `${newUser.fullName} (${newUser.institution}) registered as a Trainer and awaits approval.`
              : `${newUser.fullName} from ${newUser.institution} joined Skilora.`,
          read: false,
          createdAt: today,
          link: input.role === 'trainer' ? '/admin/trainers' : '/admin/trainees',
        };

        return {
          ...prev,
          users: [...prev.users, newUser],
          trainees: nextTrainees,
          trainers: nextTrainers,
          notifications: [adminNotification, ...prev.notifications],
        };
      });

      return newUser;
    },
    [commit]
  );

  const updateUser = useCallback(
    (userId: string, updates: Partial<User>) => {
      commit((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === userId ? { ...u, ...updates } : u)),
      }));
    },
    [commit]
  );

  const updateTrainerProfile = useCallback(
    (userId: string, updates: Partial<TrainerProfile>) => {
      commit((prev) => ({
        ...prev,
        trainers: prev.trainers.map((t) => (t.userId === userId ? { ...t, ...updates } : t)),
      }));
    },
    [commit]
  );

  const approveOrRejectTrainer = useCallback(
    (trainerId: string, decision: 'approved' | 'rejected') => {
      const today = new Date().toISOString().slice(0, 10);
      commit((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === trainerId
            ? { ...u, status: decision === 'approved' ? 'active' : 'rejected' }
            : u
        ),
        trainers: prev.trainers.map((t) =>
          t.userId === trainerId ? { ...t, approvalStatus: decision } : t
        ),
        notifications: [
          {
            id: `not-${Date.now()}`,
            userId: trainerId,
            type: 'Trainer Approval',
            title:
              decision === 'approved'
                ? 'Trainer Application Approved'
                : 'Trainer Application Update',
            message:
              decision === 'approved'
                ? 'Your trainer profile has been approved by the administrator. You can now create courses and quizzes.'
                : 'Your trainer application was not approved at this time.',
            read: false,
            createdAt: today,
          },
          ...prev.notifications,
        ],
      }));
    },
    [commit]
  );

  const createCourse: AppDataContextValue['createCourse'] = useCallback(
    (courseInput, initialLessons = []) => {
      const id = `crs-${Date.now().toString().slice(-6)}`;
      const today = new Date().toISOString().slice(0, 10);
      const newCourse: Course = {
        ...courseInput,
        id,
        createdAt: today,
      };
      const lessonsToAdd: Lesson[] = initialLessons.map((l, idx) => ({
        ...l,
        id: `les-${id}-${idx + 1}`,
        courseId: id,
      }));

      commit((prev) => ({
        ...prev,
        courses: [newCourse, ...prev.courses],
        lessons: [...prev.lessons, ...lessonsToAdd],
        notifications: [
          {
            id: `not-${Date.now()}`,
            userId: 'all',
            type: 'New Course Available',
            title: `New Course: ${newCourse.title}`,
            message: `${newCourse.trainerName} published a ${newCourse.difficulty} course in ${newCourse.category}.`,
            read: false,
            createdAt: today,
            link: `/courses/${id}`,
          },
          ...prev.notifications,
        ],
      }));

      return newCourse;
    },
    [commit]
  );

  const updateCourse = useCallback(
    (courseId: string, updates: Partial<Course>) => {
      commit((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => (c.id === courseId ? { ...c, ...updates } : c)),
      }));
    },
    [commit]
  );

  const deleteCourse = useCallback(
    (courseId: string) => {
      commit((prev) => ({
        ...prev,
        courses: prev.courses.filter((c) => c.id !== courseId),
        lessons: prev.lessons.filter((l) => l.courseId !== courseId),
        enrollments: prev.enrollments.filter((e) => e.courseId !== courseId),
        materials: prev.materials.filter((m) => m.courseId !== courseId),
      }));
    },
    [commit]
  );

  const setCourseStatus = useCallback(
    (courseId: string, status: CourseStatus) => {
      commit((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => (c.id === courseId ? { ...c, status } : c)),
      }));
    },
    [commit]
  );

  const addLessonToCourse: AppDataContextValue['addLessonToCourse'] = useCallback(
    (courseId, lesson) => {
      const newLesson: Lesson = {
        ...lesson,
        id: `les-${Date.now().toString().slice(-6)}`,
        courseId,
      };
      commit((prev) => ({
        ...prev,
        lessons: [...prev.lessons, newLesson],
      }));
      return newLesson;
    },
    [commit]
  );

  const maybeIssueCertificate = (
    state: PlatformDataset,
    courseId: string,
    traineeId: string
  ): PlatformDataset => {
    const enrollment = state.enrollments.find(
      (e) => e.courseId === courseId && e.traineeId === traineeId
    );
    if (!enrollment || enrollment.progressPercent < 100) return state;

    const existingCert = state.certificates.find(
      (c) => c.courseId === courseId && c.traineeId === traineeId
    );
    if (existingCert) return state;

    const course = state.courses.find((c) => c.id === courseId);
    const trainee = state.users.find((u) => u.id === traineeId);
    if (!course || !trainee) return state;

    const courseQuizzes = state.quizzes.filter((q) => q.courseId === courseId);
    let scorePercent = 100;
    if (courseQuizzes.length > 0) {
      const passingResult = state.results
        .filter((r) => r.courseId === courseId && r.traineeId === traineeId && r.passed)
        .sort((a, b) => b.scorePercent - a.scorePercent)[0];
      if (!passingResult) {
        return state; // Must pass course quiz before certificate is issued
      }
      scorePercent = passingResult.scorePercent;
    }

    const today = new Date().toISOString().slice(0, 10);
    const codePrefix = course.category.slice(0, 2).toUpperCase();
    const certId = `SK-2026-${codePrefix}-${Math.floor(1000 + Math.random() * 8999)}`;

    const cert: Certificate = {
      id: certId,
      traineeId,
      traineeName: trainee.fullName,
      courseId,
      courseTitle: course.title,
      trainerName: course.trainerName,
      completionDate: today,
      scorePercent,
      platformName: 'SKILORA',
    };

    return {
      ...state,
      certificates: [cert, ...state.certificates],
      notifications: [
        {
          id: `not-cert-${Date.now()}`,
          userId: traineeId,
          type: 'Certificate Generated',
          title: `Certificate Generated: ${course.title}`,
          message: `Certificate ${certId} has been issued and is ready for PDF download.`,
          read: false,
          createdAt: today,
          link: '/dashboard/certificates',
        },
        ...state.notifications,
      ],
    };
  };

  const enrollInCourse: AppDataContextValue['enrollInCourse'] = useCallback(
    (courseId, traineeId) => {
      const existing = dataset.enrollments.find(
        (e) => e.courseId === courseId && e.traineeId === traineeId
      );
      if (existing) return existing;

      const today = new Date().toISOString().slice(0, 10);
      const newEnrollment: Enrollment = {
        id: `enr-${Date.now().toString().slice(-6)}`,
        courseId,
        traineeId,
        enrolledAt: today,
        completedLessonIds: [],
        progressPercent: 0,
        status: 'ongoing',
      };

      const course = dataset.courses.find((c) => c.id === courseId);

      commit((prev) => ({
        ...prev,
        enrollments: [newEnrollment, ...prev.enrollments],
        notifications: [
          {
            id: `not-${Date.now()}`,
            userId: traineeId,
            type: 'Course Enrollment Successful',
            title: `Enrolled in ${course?.title || 'Course'}`,
            message: 'Start your first lesson and track your competency progress.',
            read: false,
            createdAt: today,
            link: `/courses/${courseId}`,
          },
          ...prev.notifications,
        ],
      }));

      return newEnrollment;
    },
    [commit, dataset.courses, dataset.enrollments]
  );

  const toggleLessonComplete = useCallback(
    (courseId: string, traineeId: string, lessonId: string) => {
      const today = new Date().toISOString().slice(0, 10);
      commit((prev) => {
        const courseLessons = prev.lessons.filter((l) => l.courseId === courseId);
        const total = Math.max(1, courseLessons.length);
        const nextEnrollments = prev.enrollments.map((enr) => {
          if (enr.courseId !== courseId || enr.traineeId !== traineeId) return enr;
          const alreadyDone = enr.completedLessonIds.includes(lessonId);
          const completedLessonIds = alreadyDone
            ? enr.completedLessonIds.filter((id) => id !== lessonId)
            : [...enr.completedLessonIds, lessonId];
          const progressPercent = Math.min(
            100,
            Math.round((completedLessonIds.length / total) * 100)
          );
          const completed = progressPercent >= 100;
          return {
            ...enr,
            completedLessonIds,
            progressPercent,
            status: completed ? ('completed' as const) : ('ongoing' as const),
            completedAt: completed ? today : undefined,
          };
        });

        const updatedState = { ...prev, enrollments: nextEnrollments };
        return maybeIssueCertificate(updatedState, courseId, traineeId);
      });
    },
    [commit]
  );

  const addMaterial: AppDataContextValue['addMaterial'] = useCallback(
    (materialInput) => {
      const today = new Date().toISOString().slice(0, 10);
      const newMat: Material = {
        ...materialInput,
        id: `mat-${Date.now().toString().slice(-6)}`,
        uploadedAt: today,
      };
      commit((prev) => {
        const enrolledUsers = prev.enrollments
          .filter((e) => e.courseId === materialInput.courseId)
          .map((e) => e.traineeId);
        const course = prev.courses.find((c) => c.id === materialInput.courseId);
        const newNotifications: NotificationItem[] = enrolledUsers.map((uid, i) => ({
          id: `not-mat-${Date.now()}-${i}`,
          userId: uid,
          type: 'New Learning Material',
          title: `New ${materialInput.type} in ${course?.title || 'Course'}`,
          message: `${materialInput.uploadedBy} added "${materialInput.title}".`,
          read: false,
          createdAt: today,
          link: `/courses/${materialInput.courseId}`,
        }));
        return {
          ...prev,
          materials: [newMat, ...prev.materials],
          notifications: [...newNotifications, ...prev.notifications],
        };
      });
      return newMat;
    },
    [commit]
  );

  const deleteMaterial = useCallback(
    (materialId: string) => {
      commit((prev) => ({
        ...prev,
        materials: prev.materials.filter((m) => m.id !== materialId),
      }));
    },
    [commit]
  );

  const upsertSkill: AppDataContextValue['upsertSkill'] = useCallback(
    (input) => {
      const today = new Date().toISOString().slice(0, 10);
      const monthLabel = new Date().toLocaleDateString('en-US', { month: 'short' });
      let savedEntry: SkillEntry | null = null;

      commit((prev) => {
        const existing = prev.skills.find(
          (s) =>
            s.userId === input.userId &&
            s.name.toLowerCase() === input.name.trim().toLowerCase()
        );

        if (existing) {
          savedEntry = {
            ...existing,
            category: input.category,
            proficiency: input.proficiency,
            targetLevel: input.targetLevel,
            levelLabel: getSkillLevelLabel(input.proficiency),
            lastUpdated: today,
            history: [...existing.history.slice(-5), { date: monthLabel, score: input.proficiency }],
          };
          return {
            ...prev,
            skills: prev.skills.map((s) => (s.id === existing.id ? savedEntry! : s)),
          };
        }

        savedEntry = {
          id: `sk-${Date.now().toString().slice(-6)}`,
          userId: input.userId,
          name: input.name.trim(),
          category: input.category,
          proficiency: input.proficiency,
          targetLevel: input.targetLevel,
          levelLabel: getSkillLevelLabel(input.proficiency),
          lastUpdated: today,
          history: [{ date: monthLabel, score: input.proficiency }],
        };
        return {
          ...prev,
          skills: [savedEntry, ...prev.skills],
        };
      });

      return savedEntry!;
    },
    [commit]
  );

  const deleteSkill = useCallback(
    (skillId: string) => {
      commit((prev) => ({
        ...prev,
        skills: prev.skills.filter((s) => s.id !== skillId),
      }));
    },
    [commit]
  );

  const createQuiz: AppDataContextValue['createQuiz'] = useCallback(
    (quizInput) => {
      const newQuiz: Quiz = {
        ...quizInput,
        id: `quiz-${Date.now().toString().slice(-6)}`,
      };
      const today = new Date().toISOString().slice(0, 10);
      commit((prev) => {
        const course = prev.courses.find((c) => c.id === quizInput.courseId);
        const enrolledUsers = prev.enrollments
          .filter((e) => e.courseId === quizInput.courseId)
          .map((e) => e.traineeId);
        const notifs: NotificationItem[] = enrolledUsers.map((uid, idx) => ({
          id: `not-qz-${Date.now()}-${idx}`,
          userId: uid,
          type: 'Upcoming Assessment',
          title: `New Assessment: ${quizInput.title}`,
          message: `Due ${quizInput.dueDate} for ${course?.title || 'your course'}.`,
          read: false,
          createdAt: today,
          link: '/dashboard/assessments',
        }));

        return {
          ...prev,
          quizzes: [newQuiz, ...prev.quizzes],
          notifications: [...notifs, ...prev.notifications],
        };
      });
      return newQuiz;
    },
    [commit]
  );

  const updateQuiz = useCallback(
    (quizId: string, updates: Partial<Quiz>) => {
      commit((prev) => ({
        ...prev,
        quizzes: prev.quizzes.map((q) => (q.id === quizId ? { ...q, ...updates } : q)),
      }));
    },
    [commit]
  );

  const submitQuizAttempt: AppDataContextValue['submitQuizAttempt'] = useCallback(
    ({ quizId, traineeId, selectedAnswers }) => {
      const quiz = dataset.quizzes.find((q) => q.id === quizId);
      if (!quiz) {
        throw new Error('Quiz not found');
      }

      const totalQuestions = quiz.questions.length;
      let correctAnswers = 0;
      quiz.questions.forEach((q) => {
        if (selectedAnswers[q.id] === q.correctIndex) {
          correctAnswers += 1;
        }
      });
      const incorrectAnswers = totalQuestions - correctAnswers;
      const scorePercent =
        totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0;
      const passed = scorePercent >= quiz.passingScore;
      const today = new Date().toISOString().slice(0, 10);

      const result: AssessmentResult = {
        id: `res-${Date.now().toString().slice(-6)}`,
        quizId,
        courseId: quiz.courseId,
        traineeId,
        totalQuestions,
        correctAnswers,
        incorrectAnswers,
        scorePercent,
        passed,
        selectedAnswers,
        submittedAt: today,
      };

      commit((prev) => {
        const nextState: PlatformDataset = {
          ...prev,
          results: [result, ...prev.results],
          notifications: [
            {
              id: `not-res-${Date.now()}`,
              userId: traineeId,
              type: 'Assessment Result',
              title: `${quiz.title}: ${scorePercent}% (${passed ? 'Passed' : 'Retry Needed'})`,
              message: `You answered ${correctAnswers} of ${totalQuestions} questions correctly.`,
              read: false,
              createdAt: today,
              link: '/dashboard/assessments',
            },
            ...prev.notifications,
          ],
        };
        return maybeIssueCertificate(nextState, quiz.courseId, traineeId);
      });

      return result;
    },
    [commit, dataset.quizzes]
  );

  const verifyCertificateById = useCallback(
    (certId: string) => {
      const clean = certId.trim().toLowerCase();
      return dataset.certificates.find((c) => c.id.toLowerCase() === clean);
    },
    [dataset.certificates]
  );

  const submitFeedback: AppDataContextValue['submitFeedback'] = useCallback(
    (entry) => {
      const today = new Date().toISOString().slice(0, 10);
      const newFeedback: FeedbackEntry = {
        ...entry,
        id: `fb-${Date.now().toString().slice(-6)}`,
        createdAt: today,
      };
      commit((prev) => ({
        ...prev,
        feedback: [newFeedback, ...prev.feedback],
      }));
      return newFeedback;
    },
    [commit]
  );

  const pushNotification: AppDataContextValue['pushNotification'] = useCallback(
    (input) => {
      const today = new Date().toISOString().slice(0, 10);
      const item: NotificationItem = {
        ...input,
        id: `not-${Date.now().toString().slice(-6)}`,
        read: false,
        createdAt: today,
      };
      commit((prev) => ({
        ...prev,
        notifications: [item, ...prev.notifications],
      }));
    },
    [commit]
  );

  const markNotificationRead = useCallback(
    (notificationId: string) => {
      commit((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.id === notificationId ? { ...n, read: true } : n
        ),
      }));
    },
    [commit]
  );

  const markAllNotificationsRead = useCallback(
    (userId: string) => {
      commit((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) =>
          n.userId === userId || n.userId === 'all' ? { ...n, read: true } : n
        ),
      }));
    },
    [commit]
  );

  const publishAnnouncement: AppDataContextValue['publishAnnouncement'] = useCallback(
    (input) => {
      const today = new Date().toISOString().slice(0, 10);
      const ann: Announcement = {
        ...input,
        id: `ann-${Date.now().toString().slice(-6)}`,
        createdAt: today,
      };
      commit((prev) => {
        const targetUsers = prev.users.filter(
          (u) => input.targetRole === 'all' || u.role === input.targetRole
        );
        const notifs: NotificationItem[] = targetUsers.map((u, idx) => ({
          id: `not-ann-${Date.now()}-${idx}`,
          userId: u.id,
          type: 'Admin Announcement',
          title: input.title,
          message: input.message,
          read: false,
          createdAt: today,
        }));
        return {
          ...prev,
          announcements: [ann, ...prev.announcements],
          notifications: [...notifs, ...prev.notifications],
        };
      });
      return ann;
    },
    [commit]
  );

  return (
    <AppDataContext.Provider
      value={{
        dataset,
        resetAllDemoData,
        addUserWithRole,
        updateUser,
        updateTrainerProfile,
        approveOrRejectTrainer,
        createCourse,
        updateCourse,
        deleteCourse,
        setCourseStatus,
        addLessonToCourse,
        enrollInCourse,
        toggleLessonComplete,
        addMaterial,
        deleteMaterial,
        upsertSkill,
        deleteSkill,
        createQuiz,
        updateQuiz,
        submitQuizAttempt,
        verifyCertificateById,
        submitFeedback,
        pushNotification,
        markNotificationRead,
        markAllNotificationsRead,
        publishAnnouncement,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
};

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
