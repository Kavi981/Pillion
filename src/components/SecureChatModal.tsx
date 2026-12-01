import React, { useState, useEffect, useRef } from 'react';
import { Trip, ChatMessage, User } from '../types';
import { useApp } from '../context/AppContext';
import {
  X,
  Send,
  MapPin,
  ShieldAlert,
  Clock,
  Navigation,
  CheckCheck
} from 'lucide-react';

interface SecureChatModalProps {
  trip: Trip;
  onClose: () => void;
}

export const SecureChatModal: React.FC<SecureChatModalProps> = ({ trip, onClose }) => {
  const { currentUser, messages, sendMessage, allUsers } = useApp();
  const [inputText, setInputText] = useState('');
  const chatBottomRef = useRef<HTMLDivElement>(null);

  const tripMessages = messages[trip.id] || [];
  const driver = allUsers.find(u => u.id === trip.driverId);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [tripMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    sendMessage(trip.id, inputText.trim());
    setInputText('');
  };

  const handleShareCoordinates = () => {
    sendMessage(
      trip.id,
      `Shared meetup coordinates near ${trip.originLandmark || trip.origin}`,
      true,
      {
        lat: 12.9784,
        lng: 77.6408,
        name: trip.originLandmark || 'Expressway Service Road Junction',
      }
    );
  };

  const quickReplies = [
    'I have arrived at the pickup point',
    'Running ~5 mins behind schedule',
    'Wearing a yellow jacket by the metro entrance',
    'Carrying 1 backpack, ready to roll!',
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl flex flex-col h-[600px] overflow-hidden my-4">
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-neutral-800 bg-neutral-950 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-full overflow-hidden bg-neutral-800 border border-neutral-700 shrink-0">
              <img
                src={driver?.profilePicUrl}
                alt={driver?.fullName}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <span>{trip.origin.split(',')[0]} → {trip.destination.split(',')[0]}</span>
              </h3>
              <p className="text-[11px] text-neutral-400">
                Host: {driver?.fullName} · {trip.vehicleModel}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Pinned Safety Warning Banner */}
        <div className="px-4 py-2 bg-amber-500/10 border-b border-amber-500/20 flex items-center gap-2 text-xs text-amber-300 shrink-0">
          <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
          <span className="truncate">
            Safety Tip: Never transfer cash or bank OTPs outside Pillion. Use in-app meetup coordination.
          </span>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {tripMessages.length === 0 ? (
            <div className="text-center py-12 text-xs text-neutral-500">
              No messages yet. Say hello and confirm your pickup coordinates!
            </div>
          ) : (
            tripMessages.map(msg => {
              const isMine = msg.senderId === currentUser.id;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <span className="text-[10px] text-neutral-500 mb-0.5 px-1">
                    {isMine ? 'You' : msg.senderName}
                  </span>

                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs ${
                      isMine
                        ? 'bg-amber-400 text-neutral-950 font-medium rounded-br-none'
                        : 'bg-neutral-800 text-neutral-100 rounded-bl-none border border-neutral-700/60'
                    }`}
                  >
                    {msg.isCoordinateShare && msg.coordinates ? (
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-1.5 font-bold">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>Meetup Pin Dropped</span>
                        </div>
                        <p className="text-[11px] opacity-90">{msg.coordinates.name}</p>
                        <div className="text-[10px] font-mono opacity-80">
                          {msg.coordinates.lat.toFixed(4)}, {msg.coordinates.lng.toFixed(4)}
                        </div>
                      </div>
                    ) : (
                      <p>{msg.text}</p>
                    )}
                  </div>

                  <span className="text-[9px] text-neutral-500 mt-0.5 px-1">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              );
            })
          )}
          <div ref={chatBottomRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-3 py-1.5 border-t border-neutral-800 bg-neutral-950/80 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0 text-xs">
          <button
            onClick={handleShareCoordinates}
            className="px-2.5 py-1 rounded-md bg-neutral-900 border border-neutral-800 hover:border-amber-400/60 text-amber-400 text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap cursor-pointer shrink-0"
          >
            <MapPin className="w-3 h-3" />
            <span>Drop Pickup Pin</span>
          </button>

          {quickReplies.map((reply, i) => (
            <button
              key={i}
              onClick={() => sendMessage(trip.id, reply)}
              className="px-2.5 py-1 rounded-md bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-300 text-[11px] whitespace-nowrap cursor-pointer shrink-0"
            >
              {reply}
            </button>
          ))}
        </div>

        {/* Chat Input */}
        <form
          onSubmit={handleSend}
          className="p-3 border-t border-neutral-800 bg-neutral-950 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            placeholder="Type coordination message..."
            className="flex-1 h-10 px-3.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="w-10 h-10 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 disabled:hover:bg-amber-400 text-neutral-950 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
