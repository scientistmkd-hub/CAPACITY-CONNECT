import type {
  Course,
  CourseCategory,
  SkillEntry,
  SkillGapItem,
  SkillLevelLabel,
  TrainerMatchResult,
  TrainerProfile,
  User,
} from '../types';

export function getSkillLevelLabel(score: number): SkillLevelLabel {
  if (score >= 85) return 'Expert';
  if (score >= 65) return 'Advanced';
  if (score >= 40) return 'Intermediate';
  return 'Beginner';
}

export function analyzeSkillGaps(
  userSkills: SkillEntry[],
  approvedCourses: Course[],
  customRequirements?: Array<{ name: string; requiredLevel: number; category: CourseCategory }>
): SkillGapItem[] {
  const requirements = customRequirements ?? userSkills.map((s) => ({
    name: s.name,
    requiredLevel: s.targetLevel,
    category: s.category,
  }));

  return requirements
    .map((req) => {
      const existing = userSkills.find(
        (s) => s.name.toLowerCase() === req.name.toLowerCase()
      );
      const currentLevel = existing ? existing.proficiency : 0;
      const gap = Math.max(0, req.requiredLevel - currentLevel);
      const priority: SkillGapItem['priority'] =
        gap >= 30 ? 'High' : gap >= 15 ? 'Medium' : 'On Track';

      const recommendedCourses = approvedCourses
        .filter((course) => {
          const matchesSkill = course.targetSkills.some(
            (ts) =>
              ts.name.toLowerCase().includes(req.name.toLowerCase()) ||
              req.name.toLowerCase().includes(ts.name.toLowerCase())
          );
          const matchesCategory = course.category === req.category;
          const matchesText =
            course.title.toLowerCase().includes(req.name.toLowerCase()) ||
            course.description.toLowerCase().includes(req.name.toLowerCase());
          return matchesSkill || matchesCategory || matchesText;
        })
        .slice(0, 3);

      return {
        skillName: req.name,
        category: req.category,
        currentLevel,
        requiredLevel: req.requiredLevel,
        gap,
        priority,
        recommendedCourses,
      };
    })
    .sort((a, b) => b.gap - a.gap);
}

/**
 * Transparent rule-based Smart Trainer Matching algorithm.
 * Weighted breakdown:
 * - Skill Expertise Overlap (45 pts)
 * - Category Alignment (25 pts)
 * - Experience Depth (15 pts)
 * - Trainer Rating & Active Readiness (15 pts)
 */
export function matchTrainersToRequirements(
  users: User[],
  trainerProfiles: TrainerProfile[],
  desiredSkills: string[],
  desiredCategories: CourseCategory[]
): TrainerMatchResult[] {
  const normalizedSkills = desiredSkills
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  return trainerProfiles
    .filter((tp) => tp.approvalStatus === 'approved')
    .map((profile) => {
      const trainer = users.find((u) => u.id === profile.userId);
      if (!trainer || trainer.status !== 'active') return null;

      const matchedSkills = profile.expertise.filter((exp) =>
        normalizedSkills.some(
          (req) =>
            exp.toLowerCase().includes(req) || req.includes(exp.toLowerCase())
        )
      );

      const matchedCategories = profile.specializations.filter((cat) =>
        desiredCategories.includes(cat)
      );

      const skillScore =
        normalizedSkills.length > 0
          ? Math.min(45, Math.round((matchedSkills.length / Math.max(1, normalizedSkills.length)) * 45))
          : 25;

      const categoryScore =
        desiredCategories.length > 0
          ? Math.min(25, Math.round((matchedCategories.length / desiredCategories.length) * 25))
          : 15;

      const experienceScore = Math.min(15, Math.round((profile.experienceYears / 12) * 15));
      const ratingScore = Math.min(15, Math.round((profile.rating / 5) * 15));

      const matchScore = Math.min(99, Math.max(35, skillScore + categoryScore + experienceScore + ratingScore));

      const rationaleParts: string[] = [];
      if (matchedSkills.length > 0) {
        rationaleParts.push(`Matches ${matchedSkills.join(', ')}`);
      }
      if (matchedCategories.length > 0) {
        rationaleParts.push(`specializes in ${matchedCategories.join(' & ')}`);
      }
      rationaleParts.push(`${profile.experienceYears} yrs experience`);

      return {
        trainer,
        profile,
        matchScore,
        matchedSkills,
        matchedCategories,
        rationale: rationaleParts.join(' · '),
      };
    })
    .filter((item): item is TrainerMatchResult => item !== null)
    .sort((a, b) => b.matchScore - a.matchScore);
}
