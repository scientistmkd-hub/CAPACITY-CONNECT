import React, { useState } from 'react';
import { DashboardShell } from '../../components/common/DashboardShell';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';

export const ProfilePage: React.FC = () => {
  const { currentUser, updateProfile } = useAuth();
  const { dataset, updateTrainerProfile } = useAppData();
  const { showToast } = useToast();

  if (!currentUser) return null;

  const trainerProfile = dataset.trainers.find((t) => t.userId === currentUser.id);

  const [fullName, setFullName] = useState(currentUser.fullName);
  const [phone, setPhone] = useState(currentUser.phone);
  const [institution, setInstitution] = useState(currentUser.institution);
  const [department, setDepartment] = useState(currentUser.department);
  const [qualification, setQualification] = useState(currentUser.qualification);
  const [bio, setBio] = useState(currentUser.bio || '');

  // Trainer-specific editable profile fields
  const [headline, setHeadline] = useState(trainerProfile?.headline || '');
  const [expertiseText, setExpertiseText] = useState(
    trainerProfile?.expertise.join(', ') || ''
  );
  const [experienceYears, setExperienceYears] = useState(
    trainerProfile?.experienceYears || 1
  );
  const [availability, setAvailability] = useState(trainerProfile?.availability || '');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 2) {
      showToast('Validation Error', 'Full name cannot be empty.', 'error');
      return;
    }

    updateProfile({
      fullName: fullName.trim(),
      phone: phone.trim(),
      institution: institution.trim(),
      department: department.trim(),
      qualification: qualification.trim(),
      bio: bio.trim(),
    });

    if (currentUser.role === 'trainer' && trainerProfile) {
      updateTrainerProfile(currentUser.id, {
        headline: headline.trim(),
        expertise: expertiseText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        experienceYears: Number(experienceYears) || 1,
        availability: availability.trim(),
      });
    }

    showToast('Profile Saved', 'Your profile information has been updated.');
  };

  return (
    <DashboardShell title="My Profile" subtitle="Manage your personal details and institutional info">
      <div className="max-w-3xl bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200">
          <div>
            <h2 className="font-display text-xl font-bold text-[#14213D]">{currentUser.fullName}</h2>
            <p className="text-sm text-slate-600">
              {currentUser.email} · <span className="capitalize">{currentUser.role}</span> Account
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            Joined {currentUser.createdAt}
          </span>
        </div>

        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Institution / Organization
              </label>
              <input
                type="text"
                required
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
              <input
                type="text"
                required
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Qualification</label>
            <input
              type="text"
              required
              value={qualification}
              onChange={(e) => setQualification(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Bio / Summary</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          {currentUser.role === 'trainer' && trainerProfile && (
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <h3 className="font-display text-base font-bold text-[#14213D]">
                Trainer Matching Profile
              </h3>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Headline</label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Expertise Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={expertiseText}
                    onChange={(e) => setExpertiseText(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mentoring Availability
                </label>
                <input
                  type="text"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer"
          >
            Save Profile Changes
          </button>
        </form>
      </div>
    </DashboardShell>
  );
};
