import React, { useState } from 'react';
import { Trip, User } from '../types';
import { useApp } from '../context/AppContext';
import {
  X,
  Star,
  CheckCircle,
  ThumbsUp,
  ShieldCheck,
  Heart
} from 'lucide-react';

interface ReviewModalProps {
  trip: Trip;
  targetUser: User;
  role: 'driver' | 'passenger';
  onClose: () => void;
}

export const ReviewModal: React.FC<ReviewModalProps> = ({
  trip,
  targetUser,
  role,
  onClose,
}) => {
  const { currentUser, addReview } = useApp();

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [selectedTags, setSelectedTags] = useState<string[]>(['Safe driver', 'Punctual']);
  const [comment, setComment] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const availableTags = role === 'driver'
    ? ['Safe driver', 'Punctual', 'Clean car', 'Great playlist', 'Smooth driving', 'Good conversation', 'Highway pro']
    : ['Punctual', 'Respectful', 'Ready at pickup', 'Great conversationalist', 'Split tolls fairly', 'Quiet & peaceful'];

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addReview({
      tripId: trip.id,
      reviewerId: currentUser.id,
      reviewerName: currentUser.fullName,
      targetUserId: targetUser.id,
      role,
      rating,
      feedbackTags: selectedTags,
      comment: comment.trim() || 'Had a wonderful shared ride. Highly recommended!',
    });
    setIsSubmitted(true);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-lg rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-800 bg-neutral-950/80">
          <div>
            <span className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
              Post-Trip Rating & Feedback
            </span>
            <h2 className="text-base font-bold text-white tracking-tight">
              Rate your journey with {targetUser.fullName.split(' ')[0]}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSubmitted ? (
          <div className="p-8 text-center space-y-3">
            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
            <h3 className="text-base font-bold text-white">Review Submitted!</h3>
            <p className="text-xs text-neutral-400">
              Your feedback helps keep the Pillion peer-to-peer travel community safe and transparent.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {/* Target Profile Row */}
            <div className="flex items-center gap-3 p-3 rounded-xl bg-neutral-950 border border-neutral-800">
              <img
                src={targetUser.profilePicUrl}
                alt={targetUser.fullName}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-neutral-700"
              />
              <div>
                <h4 className="text-xs font-bold text-white">{targetUser.fullName}</h4>
                <p className="text-[11px] text-neutral-400 capitalize">
                  {role === 'driver' ? `Driver · ${trip.vehicleModel}` : 'Co-traveler'}
                </p>
              </div>
            </div>

            {/* Star Rating Selector */}
            <div className="text-center py-2">
              <span className="text-xs text-neutral-400 block mb-2">Overall Experience</span>
              <div className="flex justify-center gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(star)}
                    className="p-1 transition-transform hover:scale-125 cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        (hoverRating || rating) >= star
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-neutral-700'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <p className="text-xs font-semibold text-neutral-200 mt-2">
                {rating === 5 && 'Outstanding Road Trip!'}
                {rating === 4 && 'Great Ride & Safe Driver'}
                {rating === 3 && 'Average Experience'}
                {rating === 2 && 'Could Have Been Better'}
                {rating === 1 && 'Poor Experience'}
              </p>
            </div>

            {/* Compliment Tags */}
            <div>
              <span className="text-xs font-medium text-neutral-300 block mb-2">
                Highlight Positive Attributes
              </span>
              <div className="flex flex-wrap gap-1.5">
                {availableTags.map(tag => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                        isSelected
                          ? 'border-amber-400 bg-amber-400 text-neutral-950 font-bold'
                          : 'border-neutral-800 bg-neutral-950 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Review Comment */}
            <div>
              <label className="block text-xs font-medium text-neutral-300 mb-1">
                Written Review
              </label>
              <textarea
                rows={3}
                value={comment}
                onChange={e => setComment(e.target.value)}
                placeholder="Share your experience (punctuality, highway driving comfort, road trip vibes)..."
                className="w-full p-3 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-neutral-400 hover:text-white"
              >
                Skip
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-neutral-950 font-bold text-xs shadow-md transition-colors cursor-pointer"
              >
                Submit Review
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
