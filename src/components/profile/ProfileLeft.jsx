'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { reuploadKyc } from '@/services/kyc.service';

export function ProfileLeft({
  profile,
  displayName,
  phoneNumber,
  initials,
  ordersValue,
  walletValue,
  onOpenEditProfile,
  onOpenAddFunds,
}) {
  const router = useRouter();
  const [isReuploading, setIsReuploading] = useState(false);

  const isKycRejected = useMemo(() => {
    if (!profile) return false;
    return (
      profile.rejected === true ||
      profile.status === 'rejected' ||
      profile.kycStatus === 'rejected' ||
      profile.kyc_status === 'rejected'
    );
  }, [profile]);

  const handleKycReupload = async () => {
    setIsReuploading(true);
    try {
      await reuploadKyc();
      router.push('/sign_in/verification-payout');
    } catch (err) {
      alert(err?.message || 'Failed to start KYC re-upload. Please try again.');
    } finally {
      setIsReuploading(false);
    }
  };

  return (
    <section className="rounded-[18px] border border-[#dbe5f1] bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
      <div className="rounded-[16px] bg-[#31566a] px-5 py-6 text-white relative">
        <button
          type="button"
          onClick={onOpenEditProfile}
          className="absolute top-4 right-4 rounded-[10px] bg-white text-[#31566a] hover:bg-white/90 px-5 py-2 text-[13px] font-bold shadow-sm transition active:scale-[0.95]"
        >
          Update
        </button>
        <div className="absolute top-16 right-4 flex flex-col items-end gap-1">
          {profile?.isKycVerified ? (
            <span className="inline-flex items-center gap-1 rounded-[8px] bg-[#2f9364]/20 border border-[#2f9364]/30 px-2.5 py-1 text-[11px] font-bold text-[#e6f4ed] shadow-sm">
              <span className="size-1.5 rounded-full bg-[#2f9364] animate-pulse" />
              KYC Verified
            </span>
          ) : isKycRejected ? (
            <div className="flex flex-col items-end gap-1">
              <span className="inline-flex items-center gap-1 rounded-[8px] bg-rose-500/20 border border-rose-500/30 px-2.5 py-1 text-[11px] font-bold text-rose-200 shadow-sm">
                <span className="size-1.5 rounded-full bg-rose-400" />
                KYC Rejected
              </span>
              <button
                type="button"
                disabled={isReuploading}
                onClick={handleKycReupload}
                className="text-[11px] font-bold text-rose-300 hover:text-rose-100 hover:underline transition font-semibold"
              >
                {isReuploading ? 'Processing...' : 'Re-upload KYC →'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-end gap-1">
              <span className="inline-flex items-center gap-1 rounded-[8px] bg-amber-500/20 border border-amber-500/30 px-2.5 py-1 text-[11px] font-bold text-amber-200 shadow-sm">
                <span className="size-1.5 rounded-full bg-amber-400" />
                KYC Pending
              </span>
              <Link
                href="/sign_in/verification-payout"
                className="text-[11px] font-bold text-amber-300 hover:text-amber-100 hover:underline transition"
              >
                Verify Now →
              </Link>
            </div>
          )}
        </div>
        <div className="flex items-center gap-4">
          <span className="flex size-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#10233f] to-[#2f9364] text-[24px] font-semibold shadow-[0_16px_34px_rgba(0,0,0,0.18)]">
            {initials}
          </span>
          <div className="min-w-0 flex-1 pr-24">
            <h2 className="truncate text-[22px] font-semibold leading-tight">{displayName}</h2>
            <p className="mt-1.5 text-[14px] font-medium text-[#c4e0d0]">{phoneNumber}</p>
            <p className="mt-0.5 truncate text-[13px] text-[#a4cdb7]">{profile?.email || 'Email not available'}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 text-center">
        <ProfileStat label="Orders" value={ordersValue} />
        <ProfileStat
          label="Wallet"
          value={walletValue}
          bordered
          isClickable
          onClick={onOpenAddFunds}
        />
        <ProfileStat label="Rating" value={profile?.rating || '4.8'} bordered />
      </div>
    </section>
  );
}

function ProfileStat({ label, value, bordered = false, onClick, isClickable = false }) {
  return (
    <div
      onClick={isClickable ? onClick : undefined}
      className={[
        bordered ? 'border-l border-[#e5e7eb] px-3' : 'px-3',
        isClickable ? 'cursor-pointer hover:bg-slate-50/80 active:scale-[0.98] transition rounded-lg py-1 relative group' : '',
      ].join(' ')}
    >
      <div className="truncate text-[24px] font-semibold leading-none text-[#31566a] flex items-center justify-center gap-1.5">
        {value}
        {isClickable && (
          <span className="inline-flex size-5 items-center justify-center rounded-full bg-[#edf7f1] text-[#2f9364] text-[12px] font-bold group-hover:scale-110 transition-transform">
            +
          </span>
        )}
      </div>
      <div className="mt-2 text-[13px] font-semibold text-[#737373]">{label}</div>
    </div>
  );
}
