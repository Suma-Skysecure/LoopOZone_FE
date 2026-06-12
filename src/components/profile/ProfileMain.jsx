'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  ChevronRight,
  Globe,
  HelpCircle,
  Headphones,
  LogOut,
  MapPin,
  Settings,
  Shield,
  Wallet,
} from 'lucide-react';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { logoutUser } from '@/services/auth.service';
import {
  clearAuthSession,
  getStoredRefreshToken,
  setAuthSession,
} from '@/services/client.service';
import {
  getUserDashboard,
  getUserProfile,
  switchUserRole,
} from '@/services/user.service';

import { ProfileLeft } from './ProfileLeft';
import { ProfileRight } from './ProfileRight';
import { ProfileHeaderActions } from './ProfileHeaderActions';
import { EditProfileModal } from './EditProfileModal';
import { NotificationPreferencesModal } from './NotificationPreferencesModal';
import { WalletFundsModal } from './WalletFundsModal';

const SESSION_USER_KEY = 'loopozone_auth_user';
const SIGNUP_DRAFT_KEY = 'loopozone_signup_draft';

export function ProfileMain() {
  const [profile, setProfile] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isSwitchingRole, setIsSwitchingRole] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false);
  const [walletActiveTab, setWalletActiveTab] = useState('deposit');

  useEffect(() => {
    let active = true;
    const localProfile = normalizeUserProfile(getLocalProfile());

    if (localProfile) {
      setProfile(localProfile);
    }

    async function loadProfile() {
      const [profileResult, dashboardResult] = await Promise.allSettled([
        getUserProfile(),
        getUserDashboard(),
      ]);

      if (!active) {
        return;
      }

      if (profileResult.status === 'fulfilled') {
        setProfile((prev) => ({
          ...(localProfile || {}),
          ...(prev || {}),
          ...normalizeUserProfile(profileResult.value),
        }));
      }

      if (dashboardResult.status === 'fulfilled') {
        const val = dashboardResult.value;
        setDashboardData((prev) => ({
          ...(prev || {}),
          ...val,
        }));
        if (val?.user) {
          setProfile((prev) => ({
            ...(prev || {}),
            ...normalizeUserProfile(val.user),
          }));
        }
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  const handleSwitchRole = async () => {
    setIsSwitchingRole(true);
    try {
      const res = await switchUserRole();
      if (res.success) {
        const updatedUser = {
          ...(profile || {}),
          sellerType: res.role || (profile?.sellerType === 'buyer' ? 'seller' : 'buyer'),
        };
        setAuthSession({ user: updatedUser });
        setProfile(updatedUser);
      }
    } catch (err) {
      alert(err?.message || 'Failed to switch user role.');
    } finally {
      setIsSwitchingRole(false);
    }
  };

  const displayName = getDisplayName(profile);
  const phoneNumber = getPhoneNumber(profile) || 'Phone not available';
  const initials = useMemo(() => getInitials(displayName), [displayName]);
  const ordersValue = dashboardData?.orders ?? profile?.orders ?? 0;
  const walletValue = dashboardData?.walletBalance
    ? `Rs.${Number(dashboardData.walletBalance).toLocaleString('en-IN')}`
    : profile?.walletBalance
      ? `Rs.${Number(profile.walletBalance).toLocaleString('en-IN')}`
      : 'Rs.0';

  return (
    <>
      <MarketingHeader active="" brandHref="/" actions={<ProfileHeaderActions initials={initials} displayName={displayName} />} />
      <main className="min-h-screen bg-[#f5f8fc] pt-[86px] font-sans text-[#10233f]">
        <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-6 lg:px-8">
          <section className="space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h1 className="text-[28px] font-semibold leading-tight text-[#10233f]">Your Profile</h1>
                <p className="mt-1 text-[14px] text-[#64748b]">Manage account details, role, preferences, and support.</p>
              </div>
              <button
                type="button"
                aria-label="Profile settings"
                onClick={() => setIsEditProfileOpen(true)}
                className="flex size-11 items-center justify-center rounded-full border border-[#d8e3f0] bg-white text-[#31566a] shadow-[0_8px_24px_rgba(15,23,42,0.05)] hover:bg-slate-50 transition"
              >
                <Settings className="size-5" />
              </button>
            </div>

            <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
              <ProfileLeft
                profile={profile}
                displayName={displayName}
                phoneNumber={phoneNumber}
                initials={initials}
                ordersValue={ordersValue}
                walletValue={walletValue}
                onOpenEditProfile={() => setIsEditProfileOpen(true)}
                onOpenAddFunds={() => {
                  setWalletActiveTab('deposit');
                  setIsWalletModalOpen(true);
                }}
              />
              <ProfileRight
                sellerType={profile?.sellerType}
                onSwitchRole={handleSwitchRole}
                isSwitching={isSwitchingRole}
              />
            </div>

            {profile?.isKycVerified && dashboardData?.metrics && (
              <section className="space-y-4">
                <h2 className="px-1 text-[21px] font-semibold text-[#31566a]">Dashboard Metrics</h2>
                <div className="grid gap-5 sm:grid-cols-3">
                  <div className="rounded-[18px] border border-[#dbe5f1] bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
                    <span className="block text-[13px] font-semibold text-[#737373]">Investment Balance</span>
                    <span className="block mt-2 text-[26px] font-bold text-[#31566a]">{dashboardData.metrics.investmentBalance || '₹0'}</span>
                  </div>
                  <div className="rounded-[18px] border border-[#dbe5f1] bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
                    <span className="block text-[13px] font-semibold text-[#737373]">Portfolio Yield</span>
                    <span className="block mt-2 text-[26px] font-bold text-[#2d8f67]">{dashboardData.metrics.portfolioYield || '0%'}</span>
                  </div>
                  <div className="rounded-[18px] border border-[#dbe5f1] bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
                    <span className="block text-[13px] font-semibold text-[#737373]">Active Assets</span>
                    <span className="block mt-2 text-[26px] font-bold text-[#31566a]">{dashboardData.metrics.activeAssets ?? 0}</span>
                  </div>
                </div>
              </section>
            )}

            <div className="grid gap-5 xl:grid-cols-2">
              <ProfileSection title="Account Settings">
                <ProfileMenuItem Icon={MapPin} label="Saved Addresses" onClick={() => setIsEditProfileOpen(true)} />
                <ProfileMenuItem Icon={Globe} label="Language" value={profile?.languagePreference || "English"} onClick={() => setIsEditProfileOpen(true)} />
                <ProfileMenuItem Icon={Bell} label="Notification Preferences" onClick={() => setIsNotificationsOpen(true)} />
                <ProfileMenuItem Icon={Wallet} label="Add Wallet Funds" onClick={() => {
                  setWalletActiveTab('deposit');
                  setIsWalletModalOpen(true);
                }} />
                <ProfileMenuItem Icon={Wallet} label="Withdraw Wallet Funds" onClick={() => {
                  setWalletActiveTab('withdraw');
                  setIsWalletModalOpen(true);
                }} />
                <ProfileMenuItem Icon={Shield} label="Security & Password" />
              </ProfileSection>

              <ProfileSection title="Support">
                <ProfileMenuItem Icon={HelpCircle} label="Help Center & FAQs" />
                <ProfileMenuItem Icon={Headphones} label="Contact Support" />
                <button
                  type="button"
                  className="flex min-h-[70px] w-full items-center gap-5 text-left text-[#dc2626] hover:bg-rose-50/40 rounded-xl px-2 transition"
                  onClick={handleLogout}
                >
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#fff1f2]">
                    <LogOut className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1 text-[17px] font-semibold">Log Out</span>
                  <ChevronRight className="size-5 shrink-0 text-[#fca5a5]" />
                </button>
              </ProfileSection>
            </div>
          </section>
        </div>
      </main>
      <EditProfileModal
        profile={profile}
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        onUpdateProfile={setProfile}
      />
      <NotificationPreferencesModal
        profile={profile}
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        onUpdateProfile={setProfile}
      />
      <WalletFundsModal
        profile={profile}
        isOpen={isWalletModalOpen}
        activeTab={walletActiveTab}
        setActiveTab={setWalletActiveTab}
        onClose={() => setIsWalletModalOpen(false)}
        onUpdateProfile={setProfile}
        setDashboardData={setDashboardData}
      />
    </>
  );
}

function ProfileSection({ title, children }) {
  return (
    <section>
      <h2 className="px-1 text-[21px] font-semibold text-[#31566a]">{title}</h2>
      <div className="mt-4 overflow-hidden rounded-[18px] border border-[#dbe5f1] bg-white px-5 py-2 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
        {children}
      </div>
    </section>
  );
}

function ProfileMenuItem({ Icon, label, value, onClick }) {
  return (
    <button type="button" onClick={onClick} className="flex min-h-[70px] w-full items-center gap-5 border-b border-[#edf2ef] text-left last:border-b-0 group">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#f8faf9] text-[#31566a] group-hover:bg-[#edf5ef] transition">
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1 text-[17px] font-medium text-[#31566a]">{label}</span>
      {value && <span className="text-[14px] font-medium text-[#8a8f98] mr-2">{value}</span>}
      <ChevronRight className="size-5 shrink-0 text-[#c4c4c4] group-hover:translate-x-0.5 transition-transform" />
    </button>
  );
}

async function handleLogout() {
  try {
    await logoutUser(getStoredRefreshToken());
  } finally {
    clearAuthSession();
    window.location.href = '/';
  }
}

function getInitials(name) {
  return String(name || 'User')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'U';
}

function getLocalProfile() {
  if (typeof window === 'undefined') {
    return null;
  }

  return readStoredObject(SESSION_USER_KEY) || readStoredObject(SIGNUP_DRAFT_KEY);
}

function normalizeUserProfile(response) {
  const user = response?.user || response?.data?.user || response?.data?.profile || response?.profile || response?.data || response;

  if (!user || typeof user !== 'object') {
    return {};
  }

  return user;
}

function getDisplayName(user) {
  const name = user?.name || user?.fullName || user?.displayName || user?.firstName || user?.userName;

  if (user?.firstName && user?.lastName) {
    return `${user.firstName} ${user.lastName}`.trim();
  }

  return String(name || 'User').trim() || 'User';
}

function getPhoneNumber(user) {
  return user?.phone || user?.mobile || user?.mobileNumber || user?.phoneNumber || user?.contactNumber || '';
}

function readStoredObject(key) {
  try {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}
