'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { addWalletFunds, withdrawWalletFunds } from '@/services/user.service';
import { setAuthSession } from '@/services/client.service';

export function WalletFundsModal({ profile, isOpen, activeTab, setActiveTab, onClose, onUpdateProfile, setDashboardData }) {
  const [amount, setAmount] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  useEffect(() => {
    if (isOpen) {
      setAmount('');
      setSaveError('');
      setSaveSuccess('');
    }
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  const handleAddPreset = (value) => {
    setAmount((prev) => {
      const current = Number(prev) || 0;
      return String(current + value);
    });
  };

  const handleAction = async () => {
    setSaveError('');
    setSaveSuccess('');
    
    const numAmount = Number(amount);
    if (!amount.trim() || isNaN(numAmount) || numAmount <= 0) {
      setSaveError('Please enter a valid positive amount.');
      return;
    }

    if (activeTab === 'withdraw' && numAmount > (profile?.walletBalance || 0)) {
      setSaveError('Insufficient balance to perform this withdrawal.');
      return;
    }

    setIsSaving(true);
    try {
      let res;
      if (activeTab === 'deposit') {
        res = await addWalletFunds(numAmount);
      } else {
        res = await withdrawWalletFunds(numAmount);
      }

      if (res.success) {
        let newBalance;
        if (res.wallet && typeof res.wallet.balance === 'number') {
          newBalance = res.wallet.balance;
        } else {
          newBalance = activeTab === 'deposit'
            ? Number(profile?.walletBalance || 0) + numAmount
            : Number(profile?.walletBalance || 0) - numAmount;
        }

        const updatedUser = {
          ...(profile || {}),
          walletBalance: newBalance,
        };
        setAuthSession({ user: updatedUser });
        onUpdateProfile(updatedUser);
        setDashboardData((prev) => prev ? { ...prev, walletBalance: newBalance } : prev);
        
        setSaveSuccess(res.message || `Successfully completed transaction of ₹${numAmount}`);
        setTimeout(() => {
          onClose();
        }, 1200);
      }
    } catch (err) {
      setSaveError(err?.message || 'Failed to complete transaction.');
    } finally {
      setIsSaving(false);
    }
  };

  const presets = [500, 1000, 2000, 5000];

  const currentBalance = profile?.walletBalance 
    ? `₹${Number(profile.walletBalance).toLocaleString('en-IN')}`
    : '₹0';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233f]/40 backdrop-blur-sm">
      <div className="relative w-full max-w-[440px] rounded-[24px] bg-white p-6 shadow-[0_24px_60px_rgba(16,35,63,0.15)] flex flex-col border border-[#dbe5f1] transition-all">
        {/* Tab Selector Header */}
        <div className="flex border-b border-[#edf2ef] pb-1 mb-4 gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('deposit')}
            className={`pb-3 text-[18px] font-bold transition-all relative ${
              activeTab === 'deposit' ? 'text-[#2f9364]' : 'text-[#64748b] hover:text-[#31566a]'
            }`}
          >
            Deposit
            {activeTab === 'deposit' && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#2f9364] rounded-full animate-in fade-in duration-200" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('withdraw')}
            className={`pb-3 text-[18px] font-bold transition-all relative ${
              activeTab === 'withdraw' ? 'text-[#2f9364]' : 'text-[#64748b] hover:text-[#31566a]'
            }`}
          >
            Withdraw
            {activeTab === 'withdraw' && (
              <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#2f9364] rounded-full animate-in fade-in duration-200" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full hover:bg-slate-100 text-[#64748b] ml-auto self-center transition"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Content */}
        <div className="space-y-4">
          {/* Current Balance Card */}
          <div className="p-4 rounded-[16px] border border-[#dbe5f1] bg-[#f8fafc] flex justify-between items-center">
            <span className="text-[14px] font-semibold text-[#64748b]">Current Balance</span>
            <span className="text-[18px] font-bold text-[#31566a]">{currentBalance}</span>
          </div>

          {/* Amount Input */}
          <div className="space-y-2">
            <label className="text-[14px] font-semibold text-[#31566a]">
              {activeTab === 'deposit' ? 'Deposit Amount (₹)' : 'Withdrawal Amount (₹)'}
            </label>
            <div className="relative">
              <span className="absolute left-4 top-3.5 text-[18px] font-semibold text-[#64748b]">₹</span>
              <input
                type="text"
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/\D/g, ''))}
                placeholder="0"
                className="w-full min-h-[52px] rounded-[14px] border border-[#d8e3f0] pl-9 pr-4 text-[18px] font-bold text-[#10233f] placeholder-[#cbd5e1] focus:border-[#2f9364] focus:outline-none transition bg-white"
              />
              {activeTab === 'withdraw' && (
                <button
                  type="button"
                  onClick={() => setAmount(String(profile?.walletBalance || 0))}
                  className="absolute right-3 top-3 text-[12px] font-bold text-[#2f9364] hover:underline"
                >
                  MAX
                </button>
              )}
            </div>
          </div>

          {/* Quick Select Buttons */}
          <div className="space-y-2">
            <label className="text-[13px] font-semibold text-[#64748b]">Quick Presets</label>
            <div className="grid grid-cols-4 gap-2">
              {presets.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleAddPreset(val)}
                  className="min-h-[38px] rounded-[10px] border border-[#c8dfd5] bg-[#f4fbf7] text-[13px] font-bold text-[#356b57] hover:bg-[#edf7f1] transition active:scale-[0.96]"
                >
                  +₹{val}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#edf2ef] mt-4">
          {saveError && <span className="text-[13px] font-medium text-[#ef4444] mr-auto">{saveError}</span>}
          {saveSuccess && <span className="text-[13px] font-medium text-[#2f9364] mr-auto">{saveSuccess}</span>}
          
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-[12px] border border-[#d8e3f0] px-5 text-[14px] font-semibold text-[#10233f] hover:bg-[#f8fafc] transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleAction}
            disabled={isSaving}
            className="min-h-[44px] rounded-[12px] bg-[#2f9364] hover:bg-[#25754f] text-white px-6 text-[14px] font-semibold transition disabled:opacity-50"
          >
            {isSaving 
              ? (activeTab === 'deposit' ? 'Depositing...' : 'Withdrawing...') 
              : (activeTab === 'deposit' ? 'Add Funds' : 'Withdraw Funds')}
          </button>
        </div>
      </div>
    </div>
  );
}
