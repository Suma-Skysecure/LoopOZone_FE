'use client';

import React from 'react';
import { Repeat } from 'lucide-react';

export function ProfileRight({ sellerType, onSwitchRole, isSwitching }) {
  const role = sellerType === 'buyer' ? 'Buyer' : 'Seller';
  const targetRole = sellerType === 'buyer' ? 'Seller' : 'Buyer';

  return (
    <section className="rounded-[18px] border border-[#dbe5f1] bg-white p-5 shadow-[0_18px_50px_rgba(15,23,42,0.05)]">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-[14px] bg-[#edf7f1] text-[#5e9b7b]">
            <Repeat className="size-6" />
          </span>
          <div>
            <h2 className="text-[21px] font-semibold text-[#31566a]">Switch Role</h2>
            <p className="mt-1 text-[15px] text-[#737373]">Currently acting as {role}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onSwitchRole}
          disabled={isSwitching}
          className="w-full min-h-[46px] rounded-[12px] border border-[#c8dfd5] bg-[#f4fbf7] px-6 text-[15px] font-semibold text-[#356b57] hover:bg-[#edf7f1] transition active:scale-[0.98] disabled:opacity-50"
        >
          {isSwitching ? 'Switching...' : `Switch to ${targetRole}`}
        </button>
      </div>
    </section>
  );
}
