import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  AlertTriangle,
  PhoneCall,
  UserCheck,
  CheckCircle,
  Plus,
  Trash2,
  Lock,
  Heart,
  Radio,
  Clock,
  Star
} from 'lucide-react';

export const SafetyView: React.FC = () => {
  const {
    currentUser,
    updateUserProfile,
    setIsVerificationModalOpen,
    incidentAlerts,
    resolveSos,
    reviews,
  } = useApp();

  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactRel, setContactRel] = useState('Family');

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;

    updateUserProfile({
      emergencyContacts: [
        ...currentUser.emergencyContacts,
        {
          name: contactName.trim(),
          phone: contactPhone.trim(),
          relationship: contactRel,
        },
      ],
    });

    setContactName('');
    setContactPhone('');
  };

  const handleRemoveContact = (index: number) => {
    updateUserProfile({
      emergencyContacts: currentUser.emergencyContacts.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-xs font-semibold text-amber-400 mb-1 uppercase tracking-wider">
          <span>Trust & Safety Architecture</span>
          <span aria-hidden="true" className="text-neutral-600">·</span>
          <span>Community Shield</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight font-display">
          Safety Suite & Trust Verification
        </h1>
        <p className="text-xs text-neutral-400 mt-1 max-w-2xl leading-relaxed">
          Pillion is built ground-up on mutual trust, verified identities, women-only preferences, and rapid emergency location sharing.
        </p>
      </div>

      {/* Grid of Key Safety Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Pillar 1: Verified Identity Status */}
        <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Government ID Verification</h3>
            <p className="text-xs text-neutral-400 mt-1">
              DigiLocker integration validates official Aadhaar, Passport, or PAN identity before hosting long journeys.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-neutral-400">Current Status:</span>
              {currentUser.isVerified ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" /> Verified
                </span>
              ) : (
                <span className="text-amber-400 font-semibold">Pending ID</span>
              )}
            </div>
            {currentUser.verificationDocName && (
              <p className="text-neutral-300 text-[11px] mt-1.5 truncate">
                {currentUser.verificationDocName}
              </p>
            )}
          </div>

          {!currentUser.isVerified && (
            <button
              onClick={() => setIsVerificationModalOpen(true)}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs transition-colors cursor-pointer"
            >
              Verify My ID Now
            </button>
          )}
        </div>

        {/* Pillar 2: Women-Only Safe Travel */}
        <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400">
            <Heart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Women-Only Travel Circle</h3>
            <p className="text-xs text-neutral-400 mt-1">
              Female hosts and solo female travelers can select strict women-only co-traveler filters for complete peace of mind.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-xs text-neutral-300 space-y-1">
            <div className="flex items-center gap-1.5 text-pink-300 font-semibold">
              <span>Pink Shield Protocol Active</span>
            </div>
            <p className="text-[11px] text-neutral-400">
              Only verified female accounts can view exact pickup pins and send seat requests for tagged journeys.
            </p>
          </div>
        </div>

        {/* Pillar 3: Emergency Dispatch SOS */}
        <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
          <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Instant SOS Panic Dispatch</h3>
            <p className="text-xs text-neutral-400 mt-1">
              One tap broadcasts your live GPS coordinates to pre-saved emergency contacts and creates a prioritized incident report.
            </p>
          </div>

          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 text-xs">
            <div className="flex items-center justify-between text-neutral-400">
              <span>National Hotlines:</span>
              <span className="text-white font-mono font-semibold">112 (EMS) · 1033 (NHAI)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Emergency Contacts Manager */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-white">
              Pre-Saved Emergency Contacts ({currentUser.emergencyContacts.length})
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">
              These contacts automatically receive SMS alerts with your live tracking link in case of SOS triggers.
            </p>
          </div>
        </div>

        {/* Contacts list */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {currentUser.emergencyContacts.map((contact, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-between text-xs"
            >
              <div>
                <h4 className="font-bold text-white">{contact.name}</h4>
                <p className="text-neutral-400 text-[11px] mt-0.5">{contact.phone}</p>
                <span className="text-[10px] text-amber-400 font-medium capitalize mt-1 block">
                  {contact.relationship}
                </span>
              </div>
              <button
                onClick={() => handleRemoveContact(idx)}
                className="text-neutral-500 hover:text-rose-400 transition-colors p-1"
                title="Remove Contact"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Add Contact Form */}
        <form onSubmit={handleAddContact} className="pt-4 border-t border-neutral-800 flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-[180px]">
            <label className="block text-[11px] font-medium text-neutral-400 mb-1">
              Contact Name
            </label>
            <input
              type="text"
              required
              value={contactName}
              onChange={e => setContactName(e.target.value)}
              placeholder="e.g. Maya Sharma (Sister)"
              className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="flex-1 min-w-[180px]">
            <label className="block text-[11px] font-medium text-neutral-400 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={contactPhone}
              onChange={e => setContactPhone(e.target.value)}
              placeholder="+91 98451 XXXXX"
              className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="w-36">
            <label className="block text-[11px] font-medium text-neutral-400 mb-1">
              Relationship
            </label>
            <select
              value={contactRel}
              onChange={e => setContactRel(e.target.value)}
              className="w-full h-10 px-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
            >
              <option value="Parent">Parent</option>
              <option value="Sibling">Sibling</option>
              <option value="Spouse">Spouse</option>
              <option value="Friend">Friend</option>
              <option value="Colleague">Colleague</option>
            </select>
          </div>

          <button
            type="submit"
            className="h-10 px-4 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Emergency Contact</span>
          </button>
        </form>
      </div>

      {/* Incident Logs History */}
      {incidentAlerts.length > 0 && (
        <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Incident Log & SOS Alert History ({incidentAlerts.length})</span>
          </h3>

          <div className="space-y-3">
            {incidentAlerts.map(alert => (
              <div
                key={alert.id}
                className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      alert.status === 'ACTIVE'
                        ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    }`}>
                      {alert.status}
                    </span>
                    <span className="text-neutral-400">{new Date(alert.timestamp).toLocaleString()}</span>
                  </div>
                  <p className="text-neutral-200 mt-1 font-mono">{alert.location.address}</p>
                </div>

                {alert.status === 'ACTIVE' && (
                  <button
                    onClick={() => resolveSos(alert.id)}
                    className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold self-start sm:self-auto"
                  >
                    Mark as Resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Community Reviews & Trust Ledger */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-white">
            Community Feedback & Reviews Ledger
          </h3>
          <span className="text-xs text-neutral-400">100% Verified Trips Only</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {reviews.map(rev => (
            <div
              key={rev.id}
              className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 text-xs space-y-2 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-white">{rev.reviewerName}</span>
                  <div className="flex items-center text-amber-400">
                    {'★'.repeat(rev.rating)}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-2">
                  {rev.feedbackTags.map(tag => (
                    <span
                      key={tag}
                      className="px-1.5 py-0.5 rounded bg-neutral-900 text-[10px] text-neutral-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <p className="text-neutral-300 italic leading-relaxed">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-2 border-t border-neutral-800 text-[11px] text-neutral-500">
                Verified {rev.role} review · {new Date(rev.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
