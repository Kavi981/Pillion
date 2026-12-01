import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ALL_VIBE_TAGS } from '../data/mockData';
import {
  X,
  ShieldCheck,
  Upload,
  CheckCircle,
  FileText,
  Mail,
  GraduationCap,
  Sparkles,
  UserCheck
} from 'lucide-react';

interface VerificationModalProps {
  onClose: () => void;
}

export const VerificationModal: React.FC<VerificationModalProps> = ({ onClose }) => {
  const { currentUser, verifyUser, updateUserProfile } = useApp();

  const [activeTab, setActiveTab] = useState<'govt' | 'work' | 'profile'>('govt');
  const [docType, setDocType] = useState<'Aadhaar' | 'Passport' | 'PAN'>('Aadhaar');
  const [docId, setDocId] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Profile fields
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [bio, setBio] = useState(currentUser.bio);
  const [age, setAge] = useState(currentUser.age);
  const [gender, setGender] = useState(currentUser.gender);
  const [selectedVibeTags, setSelectedVibeTags] = useState<string[]>(currentUser.vibeTags);

  const handleGovtVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setTimeout(() => {
      verifyUser('govt_id', `${docType} Card Verified (${docId || 'XXXX-XXXX-8921'})`);
      setIsVerifying(false);
      setSuccessMessage(`Verified badge awarded via official ${docType} ID!`);
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
      }, 1500);
    }, 1200);
  };

  const handleWorkVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setIsVerifying(true);
    setTimeout(() => {
      verifyUser('work_email', `Verified Corporate Account (${workEmail})`);
      setIsVerifying(false);
      setSuccessMessage('Corporate email verified. Trust score updated to 4.98!');
      setTimeout(() => {
        setSuccessMessage(null);
        onClose();
      }, 1500);
    }, 1200);
  };

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      fullName,
      bio,
      age: Number(age),
      gender,
      vibeTags: selectedVibeTags,
    });
    setSuccessMessage('Profile and vibe tags updated!');
    setTimeout(() => {
      setSuccessMessage(null);
      onClose();
    }, 1200);
  };

  const toggleVibe = (tagId: string) => {
    setSelectedVibeTags(prev =>
      prev.includes(tagId) ? prev.filter(t => t !== tagId) : [...prev, tagId]
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/80">
          <div>
            <span className="text-xs text-emerald-400 font-semibold uppercase tracking-wider flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Trust & Identity Verification
            </span>
            <h2 className="text-base font-bold text-white tracking-tight">
              Community Badge & Profile Setup
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-neutral-800 bg-neutral-950 text-xs">
          <button
            onClick={() => setActiveTab('govt')}
            className={`flex-1 py-3 text-center font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'govt'
                ? 'border-amber-400 text-white font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Govt ID Verification
          </button>
          <button
            onClick={() => setActiveTab('work')}
            className={`flex-1 py-3 text-center font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'work'
                ? 'border-amber-400 text-white font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Work / College Email
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-3 text-center font-medium border-b-2 transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'border-amber-400 text-white font-semibold'
                : 'border-transparent text-neutral-400 hover:text-neutral-200'
            }`}
          >
            Edit Profile & Vibes
          </button>
        </div>

        <div className="p-6">
          {successMessage && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {activeTab === 'govt' && (
            <form onSubmit={handleGovtVerify} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 space-y-1">
                <p className="font-semibold text-white">Why verify with Government ID?</p>
                <p className="text-neutral-400 leading-relaxed">
                  Verified members get a green badge on their card, 3x higher booking acceptance rate, and access to women-only & instant booking rides.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1.5">
                  Select Document Type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Aadhaar', 'Passport', 'PAN'] as const).map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setDocType(type)}
                      className={`py-2 text-center rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                        docType === type
                          ? 'border-amber-400 bg-amber-400 text-neutral-950 font-bold'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  {docType} Number / Digilocker Reference
                </label>
                <input
                  type="text"
                  required
                  value={docId}
                  onChange={e => setDocId(e.target.value)}
                  placeholder={docType === 'Aadhaar' ? 'e.g. 5891 2290 8921' : 'e.g. Z9821034'}
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Upload Drop Zone Simulation */}
              <div className="p-5 border-2 border-dashed border-neutral-800 rounded-xl bg-neutral-950 text-center hover:border-amber-400/50 transition-colors cursor-pointer">
                <Upload className="w-6 h-6 text-neutral-500 mx-auto mb-1.5" />
                <p className="text-xs font-medium text-neutral-300">
                  Upload front photo or PDF
                </p>
                <p className="text-[11px] text-neutral-500 mt-0.5">
                  Encrypted & securely validated via DigiLocker. Never shared publicly.
                </p>
              </div>

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-neutral-950 font-bold text-xs transition-colors cursor-pointer"
              >
                {isVerifying ? 'Authenticating with DigiLocker...' : 'Verify Government ID'}
              </button>
            </form>
          )}

          {activeTab === 'work' && (
            <form onSubmit={handleWorkVerify} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 space-y-1">
                <p className="font-semibold text-white">Workplace / University Trust Tier</p>
                <p className="text-neutral-400 leading-relaxed">
                  Validate with your official organization email (e.g. Google, Microsoft, IIT, Infosys) for corporate carpooling networks.
                </p>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Official Work / College Email
                </label>
                <input
                  type="email"
                  required
                  value={workEmail}
                  onChange={e => setWorkEmail(e.target.value)}
                  placeholder="name@company.com or name@iitb.ac.in"
                  className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-50 text-neutral-950 font-bold text-xs transition-colors cursor-pointer"
              >
                {isVerifying ? 'Verifying domain credentials...' : 'Verify Work Email'}
              </button>
            </form>
          )}

          {activeTab === 'profile' && (
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={e => setFullName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-neutral-300 mb-1">
                    Age & Gender
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      required
                      value={age}
                      onChange={e => setAge(Number(e.target.value))}
                      className="w-20 h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400 tabular-nums"
                    />
                    <select
                      value={gender}
                      onChange={e => setGender(e.target.value as any)}
                      className="flex-1 h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="non-binary">Non-binary</option>
                      <option value="prefer_not_to_say">Prefer not to say</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-1">
                  Bio / Travel Style
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Share a bit about your travel style, favorite music, or hobbies..."
                  className="w-full p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-neutral-300 mb-2">
                  Select Your Vibe Tags
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_VIBE_TAGS.map(tag => {
                    const isSelected = selectedVibeTags.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleVibe(tag.id)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                          isSelected
                            ? 'border-amber-400 bg-amber-400 text-neutral-950 font-bold'
                            : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-white'
                        }`}
                      >
                        {tag.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs transition-colors cursor-pointer"
              >
                Save Profile & Preferences
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
