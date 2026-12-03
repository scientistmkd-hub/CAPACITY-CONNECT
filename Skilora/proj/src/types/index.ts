export type UserRole = 'trainee' | 'trainer' | 'admin';

export type AccountStatus = 'active' | 'inactive' | 'pending' | 'rejected';

export type CourseCategory =
  | 'Programming'
  | 'Web Development'
  | 'Artificial Intelligence'
  | 'Data Science'
  | 'Cybersecurity'
  | 'Communication Skills'
  | 'Digital Skills'
  | 'Leadership'
  | 'Professional Development';

export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type CourseStatus = 'approved' | 'pending' | 'rejected' | 'draft';

export type SkillLevelLabel = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';

export type MaterialType = 'PDF' | 'PPT' | 'Video' | 'Text' | 'External';

export type NotificationType =
  | 'New Course Available'
  | 'Course Enrollment Successful'
  | 'New Learning Material'
  | 'Upcoming Assessment'
  | 'Assessment Result'
  | 'Course Completion'
  | 'Certificate Generated'
  | 'Trainer Approval'
  | 'Admin Announcement';

export interface User {
  id: string;
  fullName: string;
  email: string;
  password?: string; // Stored only in local mode; never synced to Firestore
  phone: string;
  institution: string;
  department: string;
  qualification: string;
  role: UserRole;
  status: AccountStatus;
  avatarUrl?: string;
  bio?: string;
  interests?: CourseCategory[];
  createdAt: string;
}

export interface TraineeProfile {
  userId: string;
  careerGoal: string;
  preferredCategories: CourseCategory[];
  targetRole: string;
}

export interface TrainerProfile {
  userId: string;
  expertise: string[];
  specializations: CourseCategory[];
  experienceYears: number;
  headline: string;
  approvalStatus: 'approved' | 'pending' | 'rejected';
  rating: number;
  availability: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  durationMinutes: number;
  summary: string;
  order: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: CourseCategory;
  difficulty: DifficultyLevel;
  trainerId: string;
  trainerName: string;
  durationHours: number;
  learningObjectives: string[];
  prerequisites: string[];
  targetSkills: { name: string; targetLevel: number }[];
  thumbnailUrl?: string;
  accentColor: string;
  status: CourseStatus;
  createdAt: string;
}

export interface Enrollment {
  id: string;
  courseId: string;
  traineeId: string;
  enrolledAt: string;
  completedLessonIds: string[];
  progressPercent: number;
  status: 'ongoing' | 'completed';
  completedAt?: string;
}

export interface Material {
  id: string;
  courseId: string;
  title: string;
  type: MaterialType;
  urlOrPath: string;
  description: string;
  uploadedBy: string;
  uploadedAt: string;
  fileSize?: string;
}

export interface SkillEntry {
  id: string;
  userId: string;
  name: string;
  category: CourseCategory;
  proficiency: number; // 0-100
  targetLevel: number; // 0-100
  levelLabel: SkillLevelLabel;
  lastUpdated: string;
  history: { date: string; score: number }[];
}

export interface QuizQuestion {
  id: string;
  quizId: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  title: string;
  description: string;
  durationMinutes: number;
  passingScore: number; // percentage e.g. 60
  dueDate: string;
  createdBy: string;
  questions: QuizQuestion[];
}

export interface AssessmentResult {
  id: string;
  quizId: string;
  courseId: string;
  traineeId: string;
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  scorePercent: number;
  passed: boolean;
  selectedAnswers: Record<string, number>;
  submittedAt: string;
}

export interface Certificate {
  id: string; // e.g. SK-2026-WD-1042
  traineeId: string;
  traineeName: string;
  courseId: string;
  courseTitle: string;
  trainerName: string;
  completionDate: string;
  scorePercent: number;
  platformName: string;
}

export interface FeedbackEntry {
  id: string;
  courseId: string;
  traineeId: string;
  traineeName: string;
  courseRating: number; // 1-5
  trainerRating: number; // 1-5
  courseQuality: number; // 1-5
  learningExperience: number; // 1-5
  suggestions: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string; // specific userId or 'all'
  type: NotificationType;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  link?: string;
}

export interface Announcement {
  id: string;
  title: string;
  message: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  courseId?: string;
  targetRole: 'all' | 'trainee' | 'trainer';
  createdAt: string;
}

export interface SkillGapItem {
  skillName: string;
  category: CourseCategory;
  currentLevel: number;
  requiredLevel: number;
  gap: number;
  priority: 'High' | 'Medium' | 'On Track';
  recommendedCourses: Course[];
}

export interface TrainerMatchResult {
  trainer: User;
  profile: TrainerProfile;
  matchScore: number; // 0-100
  matchedSkills: string[];
  matchedCategories: CourseCategory[];
  rationale: string;
}

export interface PlatformDataset {
  users: User[];
  trainees: TraineeProfile[];
  trainers: TrainerProfile[];
  courses: Course[];
  lessons: Lesson[];
  enrollments: Enrollment[];
  materials: Material[];
  skills: SkillEntry[];
  quizzes: Quiz[];
  results: AssessmentResult[];
  certificates: Certificate[];
  feedback: FeedbackEntry[];
  notifications: NotificationItem[];
  announcements: Announcement[];
}
