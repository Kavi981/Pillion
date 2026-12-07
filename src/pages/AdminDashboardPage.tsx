import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowRight, KeyRound, ShieldCheck } from 'lucide-react';
import { api, getApiErrorMessage } from '../lib/api';
import type { AdminDashboardDTO, ApiResponse, UserDTO } from '../shared/types';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import { AppLayout } from '../components/layout/AppLayout';
import { StatusText } from '../components/ui/StatusText';

export function AdminDashboardPage() {
  const queryClient = useQueryClient();
  const { user, setUser } = useAuthStore();
  const pushToast = useToastStore((s) => s.push);
  const [passcode, setPasscode] = useState('');
  const [claimError, setClaimError] = useState<string | null>(null);

  const isAdmin = user?.role === 'ADMIN';

  const { data: claimStatus } = useQuery({
    queryKey: ['admin-claim-status'],
    enabled: !isAdmin,
    queryFn: async () => {
      const res = await api.get<
        ApiResponse<{ isAdmin: boolean; envPasscodeConfigured: boolean; adminClaimed: boolean }>
      >('/admin/claim-status');
      return res.data.data;
    },
  });

  const claimMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post<ApiResponse<{ user: UserDTO }>>('/admin/claim', { passcode });
      return res.data.data.user;
    },
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      setPasscode('');
      setClaimError(null);
      pushToast('success', 'Administrator access enabled');
      queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
    },
    onError: (err) => setClaimError(getApiErrorMessage(err, 'Unable to verify passcode.')),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    enabled: isAdmin,
    queryFn: async () => {
      const res = await api.get<ApiResponse<AdminDashboardDTO>>('/admin/dashboard');
      return res.data.data;
    },
  });

  const handleClaimSubmit = (e: FormEvent) => {
    e.preventDefault();
    setClaimError(null);
    claimMutation.mutate();
  };

  if (!isAdmin) {
    const isFirstRunSetup = claimStatus && !claimStatus.adminClaimed;
    return (
      <AppLayout
        title="Admin Portal"
        subtitle="Platform moderation and oversight requires administrator privileges."
      >
        <div className="max-w-md mx-auto mt-8 rounded-2xl bg-white dark:bg-[#112231] border border-slate-200 dark:border-[#1E3548] p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-[#102B3F] dark:text-white mb-3">
            <ShieldCheck className="h-5 w-5 text-[#18A999]" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold">
              {isFirstRunSetup ? 'Set Initial Administrator Passcode' : 'Verify Administrator Passcode'}
            </h2>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-5">
            {isFirstRunSetup
              ? 'No administrator passcode has been configured yet. Create a secure passcode (at least 8 characters) to claim initial admin privileges for this PILLION instance.'
              : 'Enter the platform administrator passcode to elevate your account for moderation access.'}
          </p>

          {claimError && (
            <div
              role="alert"
              className="mb-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
            >
              {claimError}
            </div>
          )}

          <form onSubmit={handleClaimSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                Administrator passcode
              </label>
              <div className="relative">
                <KeyRound className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
                <input
                  id="admin-passcode"
                  type="password"
                  minLength={8}
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#F5F7FA] dark:bg-[#0B1620] border border-slate-200 dark:border-[#1E3548] text-sm text-[#102B3F] dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={claimMutation.isPending}
              className="w-full py-2.5 px-4 rounded-xl bg-[#102B3F] hover:bg-[#1A3E59] dark:bg-[#18A999] dark:text-[#0B1620] text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {claimMutation.isPending
                ? 'Verifying...'
                : isFirstRunSetup
                  ? 'Claim Admin Access'
                  : 'Unlock Admin Dashboard'}
            </button>
          </form>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Admin Dashboard"
      subtitle="Platform health, registered accounts, live routes, and booking oversight."
      primaryAction={{ label: 'Manage Users', to: '/admin/users' }}
    >
      {isLoading || !data ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 rounded-2xl bg-white dark:bg-[#112231] border border-slate-200 dark:border-[#1E3548] animate-pulse"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* Platform Statistics */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl bg-white dark:bg-[#112231] border border-slate-200 dark:border-[#1E3548] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Registered Users</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-[#102B3F] dark:text-white mt-2">
                {data.stats.totalUsers}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {data.stats.totalDrivers} drivers · {data.stats.suspendedUsers} suspended
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#112231] border border-slate-200 dark:border-[#1E3548] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Published Rides</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-[#102B3F] dark:text-white mt-2">
                {data.stats.totalRides}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {data.stats.activeRides} active · {data.stats.completedRides} completed
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#112231] border border-slate-200 dark:border-[#1E3548] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Bookings</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-[#102B3F] dark:text-white mt-2">
                {data.stats.totalBookings}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                {data.stats.acceptedBookings} confirmed · {data.stats.pendingBookings} pending
              </p>
            </div>

            <div className="rounded-2xl bg-white dark:bg-[#112231] border border-slate-200 dark:border-[#1E3548] p-5">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Average Seat Fare</p>
              <p className="font-mono tabular-nums text-2xl font-bold text-[#102B3F] dark:text-white mt-2">
                ${data.stats.averageFare}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Across all published routes
              </p>
            </div>
          </section>

          {/* Moderation links */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              to="/admin/users"
              className="rounded-2xl bg-white dark:bg-[#112231] border border-slate-200 dark:border-[#1E3548] p-5 hover:border-[#18A999] transition-colors flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-bold text-[#102B3F] dark:text-white">User Management</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Review accounts and suspend policy violators
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#18A999]" aria-hidden="true" />
            </Link>

            <Link
              to="/admin/rides"
              className="rounded-2xl bg-white dark:bg-[#112231] border border-slate-200 dark:border-[#1E3548] p-5 hover:border-[#18A999] transition-colors flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-bold text-[#102B3F] dark:text-white">Ride Management</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Inspect published corridors and remove inappropriate listings
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#18A999]" aria-hidden="true" />
            </Link>

            <Link
              to="/admin/bookings"
              className="rounded-2xl bg-white dark:bg-[#112231] border border-slate-200 dark:border-[#1E3548] p-5 hover:border-[#18A999] transition-colors flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-bold text-[#102B3F] dark:text-white">Booking Management</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Audit seat reservations across all routes
                </p>
              </div>
              <ArrowRight className="h-4 w-4 text-[#18A999]" aria-hidden="true" />
            </Link>
          </div>

          {/* Recent Rides Overview Table */}
          <section className="rounded-2xl bg-white dark:bg-[#112231] border border-slate-200 dark:border-[#1E3548] overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 dark:border-[#1E3548] flex items-center justify-between">
              <h2 className="font-display text-base font-bold text-[#102B3F] dark:text-white">
                Recent Published Rides
              </h2>
              <Link to="/admin/rides" className="text-xs font-semibold text-[#18A999]">
                View all
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F5F7FA] dark:bg-[#0D1C28] text-xs text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-6 py-3 font-semibold">Route</th>
                    <th className="px-6 py-3 font-semibold">Driver</th>
                    <th className="px-6 py-3 font-semibold">Departure</th>
                    <th className="px-6 py-3 font-semibold text-right">Fare</th>
                    <th className="px-6 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#1E3548]">
                  {data.recentRides.map((r) => (
                    <tr key={r.id}>
                      <td className="px-6 py-3.5 font-medium text-[#102B3F] dark:text-white whitespace-nowrap">
                        {r.origin} → {r.destination}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {r.driver.fullName}
                      </td>
                      <td className="px-6 py-3.5 font-mono tabular-nums text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {r.departureDate} {r.departureTime}
                      </td>
                      <td className="px-6 py-3.5 font-mono tabular-nums font-semibold text-right text-[#102B3F] dark:text-white">
                        ${r.pricePerSeat}
                      </td>
                      <td className="px-6 py-3.5">
                        <StatusText status={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </AppLayout>
  );
}
