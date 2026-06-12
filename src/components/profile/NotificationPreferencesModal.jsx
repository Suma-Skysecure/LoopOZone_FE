'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { updateNotificationPreferences } from '@/services/user.service';
import { setAuthSession } from '@/services/client.service';

export function NotificationPreferencesModal({ profile, isOpen, onClose, onUpdateProfile }) {
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    orderUpdates: true,
    walletUpdates: true,
    promotionalUpdates: false,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSaveError('');
      setSaveSuccess('');
      if (profile?.notificationPreferences) {
        setPreferences({
          emailNotifications: profile.notificationPreferences.emailNotifications ?? true,
          smsNotifications: profile.notificationPreferences.smsNotifications ?? false,
          pushNotifications: profile.notificationPreferences.pushNotifications ?? true,
          orderUpdates: profile.notificationPreferences.orderUpdates ?? true,
          walletUpdates: profile.notificationPreferences.walletUpdates ?? true,
          promotionalUpdates: profile.notificationPreferences.promotionalUpdates ?? false,
        });
      }
    }
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const handleToggle = (key) => {
    setPreferences((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = async () => {
    setSaveError('');
    setSaveSuccess('');
    setIsSaving(true);
    try {
      const res = await updateNotificationPreferences(preferences);
      if (res.success) {
        const updatedUser = {
          ...(profile || {}),
          notificationPreferences: res.notificationPreferences || preferences,
        };
        setAuthSession({ user: updatedUser });
        onUpdateProfile(updatedUser);
        setSaveSuccess('Notification preferences updated successfully.');
        setTimeout(() => {
          onClose();
        }, 800);
      }
    } catch (err) {
      setSaveError(err?.message || 'Failed to update preferences.');
    } finally {
      setIsSaving(false);
    }
  };

  const toggleItems = [
    { key: 'emailNotifications', label: 'Email Notifications', desc: 'Receive updates and statements on email' },
    { key: 'smsNotifications', label: 'SMS Notifications', desc: 'Get SMS notifications for vital activities' },
    { key: 'pushNotifications', label: 'Push Notifications', desc: 'Real-time push alerts on your devices' },
    { key: 'orderUpdates', label: 'Order Updates', desc: 'Notifications on order progress and changes' },
    { key: 'walletUpdates', label: 'Wallet & Payment Updates', desc: 'Transactional and payout alerts' },
    { key: 'promotionalUpdates', label: 'Promotional Updates', desc: 'Deals, news, and discount info' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233f]/40 backdrop-blur-sm">
      <div className="relative w-full max-w-[500px] rounded-[24px] bg-white p-6 shadow-[0_24px_60px_rgba(16,35,63,0.15)] flex flex-col border border-[#dbe5f1] transition-all">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#edf2ef]">
          <div>
            <h3 className="text-[22px] font-semibold text-[#10233f]">Notification Preferences</h3>
            <p className="mt-1 text-[13px] text-[#64748b]">Configure how and when you receive messages from LoopOZone</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full hover:bg-slate-100 text-[#64748b] transition"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Content */}
        <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto pr-1">
          {toggleItems.map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between gap-4 p-3 rounded-[14px] border border-[#f1f5f9] bg-slate-50/50 hover:bg-slate-50 transition">
              <div className="min-w-0 flex-1">
                <span className="block text-[15px] font-bold text-[#31566a]">{label}</span>
                <span className="block mt-0.5 text-[12px] text-[#64748b]">{desc}</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={preferences[key]}
                onClick={() => handleToggle(key)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  preferences[key] ? 'bg-[#2f9364]' : 'bg-slate-200'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    preferences[key] ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#edf2ef] mt-2">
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
            onClick={handleSave}
            disabled={isSaving}
            className="min-h-[44px] rounded-[12px] bg-[#2f9364] hover:bg-[#25754f] text-white px-5 text-[14px] font-semibold transition disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
