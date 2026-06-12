'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronDown } from 'lucide-react';
import {
  updateUserProfile,
  requestPhoneChangeOtp,
  verifyPhoneChangeOtp,
} from '@/services/user.service';
import {
  setAuthSession,
  isValidIndianPhone,
  formatIndianPhone,
} from '@/services/client.service';

export function EditProfileModal({ profile, isOpen, onClose, onUpdateProfile }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [language, setLanguage] = useState('English');
  const [phone, setPhone] = useState('');
  const [savedAddresses, setSavedAddresses] = useState([]);

  // OTP Verification flow states
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isVerifyingPhone, setIsVerifyingPhone] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [phoneSuccess, setPhoneSuccess] = useState('');
  const [otpError, setOtpError] = useState('');

  // Add Address states
  const [addressTitle, setAddressTitle] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [addressCity, setAddressCity] = useState('');
  const [addressState, setAddressState] = useState('');
  const [addressPincode, setAddressPincode] = useState('');
  const [addressError, setAddressError] = useState('');

  // Save changes states
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');

  useEffect(() => {
    if (profile && isOpen) {
      setName(profile.name || '');
      setEmail(profile.email || '');
      setLanguage(profile.languagePreference || 'English');
      setPhone(profile.phone || '');
      setSavedAddresses(profile.savedAddresses || []);
      // Reset flow states
      setOtpSent(false);
      setOtpCode('');
      setPhoneError('');
      setPhoneSuccess('');
      setOtpError('');
      setSaveError('');
      setSaveSuccess('');
      setAddressError('');
    }
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const hasPhoneChanged = formatIndianPhone(phone) !== formatIndianPhone(profile?.phone);

  const handleSendOtp = async () => {
    setPhoneError('');
    setPhoneSuccess('');
    setOtpError('');

    if (!isValidIndianPhone(phone)) {
      setPhoneError('Please enter a valid 10-digit Indian phone number.');
      return;
    }

    setIsVerifyingPhone(true);
    try {
      const res = await requestPhoneChangeOtp(phone);
      if (res.success) {
        setOtpSent(true);
        const rawMessage = res.message || 'OTP sent successfully.';
        const cleanMessage = rawMessage.replace(/\.?\s*Dev mode:.*$/gi, '').trim();
        setPhoneSuccess(cleanMessage || 'OTP sent successfully.');
      }
    } catch (err) {
      setPhoneError(err?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setIsVerifyingPhone(false);
    }
  };

  const handleVerifyOtp = async () => {
    setOtpError('');
    setPhoneSuccess('');

    if (!otpCode.trim()) {
      setOtpError('Please enter the verification code.');
      return;
    }

    setIsVerifyingPhone(true);
    try {
      const res = await verifyPhoneChangeOtp(phone, otpCode);
      if (res.success) {
        setAuthSession({ token: res.token, user: res.user });
        onUpdateProfile(res.user);
        setPhoneSuccess('Phone number verified and updated successfully.');
        setOtpSent(false);
        setOtpCode('');
      }
    } catch (err) {
      setOtpError(err?.message || 'Verification failed. Please check the code.');
    } finally {
      setIsVerifyingPhone(false);
    }
  };

  const handleAddAddress = () => {
    setAddressError('');

    if (
      !addressTitle.trim() ||
      !addressLine.trim() ||
      !addressCity.trim() ||
      !addressState.trim() ||
      !addressPincode.trim()
    ) {
      setAddressError('Please fill out all address fields.');
      return;
    }

    const newAddress = {
      title: addressTitle.trim(),
      addressLine: addressLine.trim(),
      city: addressCity.trim(),
      state: addressState.trim(),
      pincode: addressPincode.trim(),
    };

    setSavedAddresses([...savedAddresses, newAddress]);
    setAddressTitle('');
    setAddressLine('');
    setAddressCity('');
    setAddressState('');
    setAddressPincode('');
  };

  const handleRemoveAddress = (idxToRemove) => {
    setSavedAddresses(savedAddresses.filter((_, idx) => idx !== idxToRemove));
  };

  const handleSavePreferences = async () => {
    setSaveError('');
    setSaveSuccess('');

    if (!name.trim()) {
      setSaveError('Name cannot be empty.');
      return;
    }

    if (!email.trim()) {
      setSaveError('Email cannot be empty.');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        languagePreference: language,
        savedAddresses: savedAddresses.map(({ title, addressLine, city, state, pincode }) => ({
          title,
          addressLine,
          city,
          state,
          pincode,
        })),
      };

      const res = await updateUserProfile(payload);
      if (res.success) {
        setAuthSession({ user: res.user });
        onUpdateProfile(res.user);
        setSaveSuccess('Profile preferences updated successfully.');
        setTimeout(() => {
          onClose();
        }, 800);
      }
    } catch (err) {
      setSaveError(err?.message || 'Failed to update profile preferences.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233f]/40 backdrop-blur-sm">
      <div className="relative w-full max-w-[560px] rounded-[24px] bg-white p-6 shadow-[0_24px_60px_rgba(16,35,63,0.15)] flex flex-col max-h-[90vh] border border-[#dbe5f1]">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#edf2ef]">
          <div>
            <h3 className="text-[22px] font-semibold text-[#10233f]">Edit Profile Settings</h3>
            <p className="mt-1 text-[13px] text-[#64748b]">Update your personal preferences and saved addresses</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-full hover:bg-slate-100 text-[#64748b] transition"
          >
            <X className="size-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 py-4 space-y-5 overflow-y-auto pr-1">
          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-[14px] font-semibold text-[#31566a]">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[48px] rounded-[12px] border border-[#d8e3f0] px-4 text-[15px] font-medium text-[#10233f] placeholder-[#94a3b8] focus:border-[#2f9364] focus:outline-none transition"
              placeholder="Enter your name"
            />
          </div>

          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-[14px] font-semibold text-[#31566a]">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full min-h-[48px] rounded-[12px] border border-[#d8e3f0] px-4 text-[15px] font-medium text-[#10233f] placeholder-[#94a3b8] focus:border-[#2f9364] focus:outline-none transition"
              placeholder="Enter your email"
            />
          </div>

          {/* Language Preference */}
          <div className="space-y-1.5">
            <label className="text-[14px] font-semibold text-[#31566a]">Language Preference</label>
            <div className="relative">
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full min-h-[48px] appearance-none rounded-[12px] border border-[#d8e3f0] bg-white px-4 pr-10 text-[15px] font-medium text-[#10233f] focus:border-[#2f9364] focus:outline-none transition"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
                <option value="Kannada">Kannada</option>
                <option value="Malayalam">Malayalam</option>
                <option value="Tamil">Tamil</option>
                <option value="Telugu">Telugu</option>
              </select>
              <ChevronDown className="absolute right-4 top-3.5 size-5 pointer-events-none text-[#64748b]" />
            </div>
          </div>

          {/* Phone Number */}
          <div className="space-y-1.5">
            <label className="text-[14px] font-semibold text-[#31566a]">Phone Number</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={otpSent}
                className="flex-1 min-h-[48px] rounded-[12px] border border-[#d8e3f0] px-4 text-[15px] font-medium text-[#10233f] placeholder-[#94a3b8] focus:border-[#2f9364] focus:outline-none transition disabled:bg-slate-50"
                placeholder="Enter new phone number"
              />
              {hasPhoneChanged && !otpSent && (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={isVerifyingPhone}
                  className="min-h-[48px] rounded-[12px] bg-[#2f9364] hover:bg-[#25754f] text-white px-5 text-[14px] font-semibold transition shadow-sm whitespace-nowrap active:scale-[0.98] disabled:opacity-50"
                >
                  {isVerifyingPhone ? 'Sending...' : 'Verify'}
                </button>
              )}
            </div>
            {phoneError && <p className="text-[13px] font-medium text-[#ef4444] mt-1">{phoneError}</p>}
            {phoneSuccess && <p className="text-[13px] font-medium text-[#2f9364] mt-1">{phoneSuccess}</p>}

            {/* OTP Verification Box */}
            {otpSent && (
              <div className="mt-3 p-4 rounded-[14px] border border-[#dbe5f1] bg-[#f8fafc] space-y-3">
                <p className="text-[13px] font-semibold text-[#10233f]">Enter OTP Sent to {phone}</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                    className="flex-1 min-h-[40px] rounded-[8px] border border-[#d8e3f0] px-3 text-[14px] font-semibold text-center tracking-widest focus:border-[#2f9364] focus:outline-none transition"
                    placeholder="123456"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={isVerifyingPhone}
                    className="min-h-[40px] rounded-[8px] bg-[#31566a] hover:bg-[#254252] text-white px-4 text-[13px] font-semibold transition"
                  >
                    {isVerifyingPhone ? 'Verifying...' : 'Confirm OTP'}
                  </button>
                </div>
                {otpError && <p className="text-[12px] font-semibold text-[#ef4444]">{otpError}</p>}
                <div className="flex justify-end text-[12px] font-medium text-[#64748b]">
                  <button type="button" onClick={() => setOtpSent(false)} className="text-[#ef4444] hover:underline font-semibold">Cancel</button>
                </div>
              </div>
            )}
          </div>

          {/* Saved Addresses List */}
          <div className="space-y-3 pt-2">
            <label className="text-[16px] font-bold text-[#10233f]">Saved Addresses</label>
            <div className="space-y-3">
              {savedAddresses.length === 0 ? (
                <p className="text-[13px] font-medium text-[#64748b] bg-slate-50 p-4 rounded-[14px] border border-dashed border-slate-200 text-center">
                  No saved addresses yet.
                </p>
              ) : (
                savedAddresses.map((addr, idx) => (
                  <div key={idx} className="flex justify-between items-start gap-4 rounded-[14px] border border-[#dbe5f1] p-4 bg-white shadow-sm">
                    <div className="min-w-0 flex-1">
                      <h4 className="text-[14px] font-bold text-[#31566a]">{addr.title}</h4>
                      <p className="mt-1 text-[13px] font-medium text-[#737373] leading-relaxed">
                        {addr.addressLine}<br />
                        {addr.city}, {addr.state} - {addr.pincode}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAddress(idx)}
                      className="text-[13px] font-semibold text-[#ef4444] hover:underline transition"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Add New Address Form */}
          <div className="p-5 rounded-[18px] border border-[#cbded1] bg-[#f4fbf7] space-y-4">
            <h4 className="text-[15px] font-bold text-[#356b57]">Add New Address</h4>
            
            <div className="space-y-1.5">
              <input
                type="text"
                value={addressTitle}
                onChange={(e) => setAddressTitle(e.target.value)}
                placeholder="Address Label (e.g. Home Address)"
                className="w-full min-h-[44px] rounded-[10px] border border-[#d8e3f0] px-3.5 text-[14px] font-medium text-[#10233f] focus:border-[#2f9364] focus:outline-none bg-white transition"
              />
            </div>

            <div className="space-y-1.5">
              <input
                type="text"
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="Address Line"
                className="w-full min-h-[44px] rounded-[10px] border border-[#d8e3f0] px-3.5 text-[14px] font-medium text-[#10233f] focus:border-[#2f9364] focus:outline-none bg-white transition"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                value={addressCity}
                onChange={(e) => setAddressCity(e.target.value)}
                placeholder="City"
                className="min-h-[44px] rounded-[10px] border border-[#d8e3f0] px-3.5 text-[14px] font-medium text-[#10233f] focus:border-[#2f9364] focus:outline-none bg-white transition"
              />
              <input
                type="text"
                value={addressState}
                onChange={(e) => setAddressState(e.target.value)}
                placeholder="State"
                className="min-h-[44px] rounded-[10px] border border-[#d8e3f0] px-3.5 text-[14px] font-medium text-[#10233f] focus:border-[#2f9364] focus:outline-none bg-white transition"
              />
            </div>

            <div className="space-y-1.5">
              <input
                type="text"
                value={addressPincode}
                onChange={(e) => setAddressPincode(e.target.value)}
                placeholder="Pincode"
                className="w-full min-h-[44px] rounded-[10px] border border-[#d8e3f0] px-3.5 text-[14px] font-medium text-[#10233f] focus:border-[#2f9364] focus:outline-none bg-white transition"
              />
            </div>

            {addressError && <p className="text-[13px] font-semibold text-[#ef4444]">{addressError}</p>}

            <button
              type="button"
              onClick={handleAddAddress}
              className="w-full min-h-[44px] rounded-[10px] bg-[#8cc3aa] hover:bg-[#7ab198] text-white text-[14px] font-semibold transition active:scale-[0.99]"
            >
              Add to Saved Addresses
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#edf2ef] mt-2">
          {saveError && <span className="text-[13px] font-medium text-[#ef4444] mr-auto">{saveError}</span>}
          {saveSuccess && <span className="text-[13px] font-medium text-[#2f9364] mr-auto">{saveSuccess}</span>}
          {hasPhoneChanged && (
            <span className="text-[12px] font-semibold text-amber-600 mr-auto">
              Please verify your new phone number first.
            </span>
          )}
          
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-[12px] border border-[#d8e3f0] px-5 text-[14px] font-semibold text-[#10233f] hover:bg-[#f8fafc] transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSavePreferences}
            disabled={isSaving || hasPhoneChanged}
            className="min-h-[44px] rounded-[12px] bg-[#2f9364] hover:bg-[#25754f] text-white px-5 text-[14px] font-semibold transition disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </div>
    </div>
  );
}
