import React, { useState } from 'react';
import { BookOpen, Code2, Cpu, Database, Shield, MessageSquare, Monitor, Users, Briefcase } from 'lucide-react';
import type { CourseCategory } from '../../types';

interface CourseCoverProps {
  title: string;
  category: CourseCategory;
  thumbnailUrl?: string;
  accentColor?: string;
  className?: string;
}

const CATEGORY_ICONS: Record<CourseCategory, React.FC<{ className?: string }>> = {
  'Programming': Code2,
  'Web Development': Monitor,
  'Artificial Intelligence': Cpu,
  'Data Science': Database,
  'Cybersecurity': Shield,
  'Communication Skills': MessageSquare,
  'Digital Skills': BookOpen,
  'Leadership': Users,
  'Professional Development': Briefcase,
};

export const CourseCover: React.FC<CourseCoverProps> = ({
  title,
  category,
  thumbnailUrl,
  accentColor = '#14213D',
  className = 'h-44 w-full',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const Icon = CATEGORY_ICONS[category] || BookOpen;

  if (thumbnailUrl && !imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-slate-100 ${className}`}>
        <img
          src={thumbnailUrl}
          alt={title}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden flex flex-col justify-between p-5 text-white ${className}`}
      style={{
        background: `linear-gradient(135deg, #14213D 0%, ${accentColor} 100%)`,
      }}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium tracking-wide text-sky-200">{category}</span>
        <Icon className="w-5 h-5 text-sky-300" />
      </div>
      <div className="pt-4">
        <p className="text-sm font-semibold leading-snug line-clamp-2 text-white">{title}</p>
      </div>
    </div>
  );
};
