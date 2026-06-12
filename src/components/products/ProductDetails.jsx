'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  MapPin,
  Star,
  Activity,
  Phone,
  Package,
} from 'lucide-react';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { DashboardHeaderActions } from '@/components/dashboard/DashboardMain';
import { getProductById, getUserProfile } from '@/services/user.service';

const SESSION_USER_KEY = 'loopozone_auth_user';
const SIGNUP_DRAFT_KEY = 'loopozone_signup_draft';

function ProductImageSection({ images, title }) {
  const [hasError, setHasError] = useState(false);
  const imageUrl = images?.[0];

  if (!imageUrl || hasError) {
    return (
      <div className="flex flex-col items-center justify-center text-[#a0a9b8] w-full h-full min-h-[300px] bg-[#f8faf9]">
        <Package className="size-20 text-[#c2cbd6] stroke-[1.5]" />
        <span className="mt-4 text-[13px] font-bold uppercase tracking-wider text-[#a0a9b8]">No Image Available</span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={title}
      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
      onError={() => setHasError(true)}
    />
  );
}

export function ProductDetails({ id }) {
  const router = useRouter();

  const [profile, setProfile] = useState(null);
  const [productDetails, setProductDetails] = useState(null);
  const [isProductDetailsLoading, setIsProductDetailsLoading] = useState(true);
  const [productDetailsError, setProductDetailsError] = useState('');
  const [activeModalTab, setActiveModalTab] = useState('details'); // details, trend, seller

  // Load user profile
  useEffect(() => {
    let active = true;
    const localProfile = normalizeUserProfile(getLocalProfile());

    if (localProfile) {
      setProfile(localProfile);
    }

    async function loadProfile() {
      try {
        const response = await getUserProfile();
        if (active) {
          setProfile({ ...(localProfile || {}), ...normalizeUserProfile(response) });
        }
      } catch {
        // Fallback is sufficient
      }
    }
    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  // Load product details
  useEffect(() => {
    let active = true;

    async function loadProduct() {
      setIsProductDetailsLoading(true);
      setProductDetailsError('');
      try {
        const response = await getProductById(id);
        if (active) {
          const details = response?.product || response?.data?.product || response?.data || response;
          setProductDetails(details);
        }
      } catch {
        if (active) {
          setProductDetails(null);
          setProductDetailsError('Failed to fetch detailed specifications for this product.');
        }
      } finally {
        if (active) {
          setIsProductDetailsLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  const displayName = getDisplayName(profile);
  const phoneNumber = getPhoneNumber(profile);
  const initials = useMemo(() => getInitials(displayName), [displayName]);

  return (
    <>
      <MarketingHeader
        active=""
        brandHref="/dashboard"
        actions={<DashboardHeaderActions displayName={displayName} phoneNumber={phoneNumber} initials={initials} />}
      />

      <main className="min-h-screen bg-[#f3f7f5] pt-[86px] font-sans text-[#17233a]">
        <div className="mx-auto w-full max-w-[1180px] px-4 py-7 sm:px-6 lg:px-8">
          
          {/* Back Action Bar */}
          <div className="mb-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-[#d8e3dd] bg-white px-4 text-[13px] font-semibold text-[#596579] transition hover:-translate-y-px hover:border-[#2d8f67] hover:text-[#2d8f67] shadow-sm cursor-pointer"
            >
              <ArrowLeft className="size-4" />
              Back to Catalog
            </button>
          </div>

          {isProductDetailsLoading ? (
            <div className="rounded-[22px] border border-[#e1e8e4] bg-white p-20 text-center text-[15px] font-semibold text-[#8a96a8] shadow-[0_12px_34px_rgba(15,23,42,0.03)]">
              Retrieving product details & specifications...
            </div>
          ) : productDetailsError ? (
            <div className="rounded-[22px] border border-[#fde2e2] bg-white p-16 text-center text-[15px] font-semibold text-[#b91c1c] shadow-[0_12px_34px_rgba(15,23,42,0.03)]">
              {productDetailsError}
            </div>
          ) : productDetails ? (
            <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr] items-start">
              
              {/* Left Column: Image Container & Contact Info */}
              <div className="space-y-6">
                <div className="relative w-full h-[380px] rounded-[24px] overflow-hidden border border-[#e1e8e4] bg-white shadow-sm flex items-center justify-center group">
                  <ProductImageSection images={productDetails.images} title={productDetails.title} />
                </div>

                {/* Direct Action Link */}
                <div className="p-5 rounded-[20px] border border-dashed border-[#cbded1] bg-[#f4fbf7] flex flex-col sm:flex-row items-center justify-between gap-4 shadow-[0_8px_20px_rgba(45,145,100,0.03)]">
                  <div className="min-w-0 flex-1 text-center sm:text-left">
                    <span className="block text-[11px] uppercase tracking-wider font-bold text-[#356b57]">Verified Contact</span>
                    <span className="text-[17px] font-bold text-[#356b57] flex items-center justify-center sm:justify-start gap-1.5 mt-1">
                      <Phone className="size-4.5 text-[#2d8f67]" />
                      {productDetails.phone || '+91 9876543210'}
                    </span>
                  </div>
                  <a
                    href={`tel:${productDetails.phone || '9876543210'}`}
                    className="w-full sm:w-auto min-h-[44px] rounded-xl bg-[#2d8f67] hover:bg-[#226c4d] text-white px-6 flex items-center justify-center text-[14px] font-bold transition shadow-sm active:scale-[0.98] text-decoration-none"
                  >
                    Call Seller
                  </a>
                </div>
              </div>

              {/* Right Column: Specifications Detail Card */}
              <div className="rounded-[24px] border border-[#e1e8e4] bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)] sm:p-8">
                
                {/* Header Information */}
                <div className="flex flex-wrap justify-between items-start gap-4 pb-6 border-b border-[#edf2ef]">
                  <div>
                    <span className="inline-flex rounded-full bg-[#eef8f4] border border-[#cbebe0] px-3 py-1 text-[12px] font-bold text-[#2d8f67]">
                      {productDetails.categoryId?.name || 'Scrap Material'}
                    </span>
                    <h2 className="mt-3 text-[24px] font-bold text-[#17233a] leading-snug">
                      {productDetails.title}
                    </h2>
                    <p className="mt-2 text-[14px] text-[#64748b] flex items-center gap-1.5 font-semibold">
                      <MapPin className="size-4 text-[#2d8f67]" />
                      {productDetails.location || productDetails.city || 'Mumbai'}
                    </p>
                  </div>

                  <div className="bg-[#f8faf9] border border-[#e1e8e4] p-4 rounded-2xl text-right min-w-[140px] shadow-sm">
                    <span className="block text-[10px] font-bold text-[#8a96a8] uppercase tracking-wider">Scrap Price</span>
                    <div className="mt-1">
                      <span className="text-[26px] font-extrabold text-[#2d8f67]">₹{productDetails.price}</span>
                      <span className="text-[13px] font-bold text-[#8a96a8]">/{productDetails.unit || 'kg'}</span>
                    </div>
                  </div>
                </div>

                {/* Tabs Navigator */}
                <div className="flex border-b border-[#edf2ef] gap-6 mt-6">
                  <button
                    type="button"
                    onClick={() => setActiveModalTab('details')}
                    className={`pb-3 text-[14px] font-bold transition-all relative ${
                      activeModalTab === 'details' ? 'text-[#2d8f67]' : 'text-[#64748b] hover:text-[#2d8f67]'
                    }`}
                  >
                    Specifications
                    {activeModalTab === 'details' && (
                      <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#2d8f67] rounded-full" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModalTab('trend')}
                    className={`pb-3 text-[14px] font-bold transition-all relative ${
                      activeModalTab === 'trend' ? 'text-[#2d8f67]' : 'text-[#64748b] hover:text-[#2d8f67]'
                    }`}
                  >
                    Pricing Trend
                    {activeModalTab === 'trend' && (
                      <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#2d8f67] rounded-full" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModalTab('seller')}
                    className={`pb-3 text-[14px] font-bold transition-all relative ${
                      activeModalTab === 'seller' ? 'text-[#2d8f67]' : 'text-[#64748b] hover:text-[#2d8f67]'
                    }`}
                  >
                    Seller Details
                    {activeModalTab === 'seller' && (
                      <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#2d8f67] rounded-full" />
                    )}
                  </button>
                </div>

                {/* Tab Contents */}
                <div className="pt-6">
                  {activeModalTab === 'details' && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-3.5 border border-slate-100 rounded-xl bg-slate-50/50">
                          <span className="block text-[10px] font-bold text-[#8a96a8] uppercase tracking-wider">Purity</span>
                          <span className="mt-1 block text-[14px] font-bold text-[#31566a]">
                            {productDetails.purity || 'N/A'}
                          </span>
                        </div>
                        <div className="p-3.5 border border-slate-100 rounded-xl bg-slate-50/50">
                          <span className="block text-[10px] font-bold text-[#8a96a8] uppercase tracking-wider">Material Grade</span>
                          <span className="mt-1 block text-[14px] font-bold text-[#31566a]">
                            {productDetails.grade || productDetails.materialGrade || 'Standard'}
                          </span>
                        </div>
                        <div className="p-3.5 border border-slate-100 rounded-xl bg-slate-50/50">
                          <span className="block text-[10px] font-bold text-[#8a96a8] uppercase tracking-wider">Available Stock</span>
                          <span className="mt-1 block text-[14px] font-bold text-[#31566a]">
                            {productDetails.availableQuantity?.toLocaleString('en-IN') || 'N/A'}{' '}
                            {productDetails.unit || 'kg'}
                          </span>
                        </div>
                        <div className="p-3.5 border border-slate-100 rounded-xl bg-slate-50/50">
                          <span className="block text-[10px] font-bold text-[#8a96a8] uppercase tracking-wider">Min. Pickup Order</span>
                          <span className="mt-1 block text-[14px] font-bold text-[#31566a]">
                            {productDetails.minimumPickup?.toLocaleString('en-IN') || 'N/A'}{' '}
                            {productDetails.unit || 'kg'}
                          </span>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <span className="block text-[11px] font-bold text-[#8a96a8] uppercase tracking-wider">Description</span>
                        <p className="text-[14px] leading-relaxed text-[#475569] bg-slate-50 p-4 rounded-xl border border-slate-100">
                          {productDetails.description || 'No description provided.'}
                        </p>
                      </div>
                    </div>
                  )}

                  {activeModalTab === 'trend' && (
                    <div className="space-y-4">
                      <span className="block text-[11px] font-bold text-[#8a96a8] uppercase flex items-center gap-1.5 font-bold tracking-wider">
                        <Activity className="size-4 text-[#2d8f67]" />
                        Historical Price Index
                      </span>

                      {productDetails.pricingTrend?.length > 0 ? (
                        <div className="rounded-xl border border-slate-100 overflow-hidden">
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-bold text-[#64748b]">
                                <th className="p-3">Date</th>
                                <th className="p-3 text-right">Price Per {productDetails.unit || 'kg'}</th>
                              </tr>
                            </thead>
                            <tbody className="text-[13px]">
                              {productDetails.pricingTrend.map((t, idx) => (
                                <tr
                                  key={idx}
                                  className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/50 transition"
                                >
                                  <td className="p-3 text-[#475569]">
                                    {new Date(t.date).toLocaleDateString('en-IN', {
                                      day: 'numeric',
                                      month: 'short',
                                      year: 'numeric',
                                    })}
                                  </td>
                                  <td className="p-3 text-right font-bold text-[#31566a]">₹{t.price}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <p className="py-10 text-center text-[13px] text-[#8a96a8] bg-slate-50 border border-slate-100 rounded-xl">
                          No historical trend data available.
                        </p>
                      )}
                    </div>
                  )}

                  {activeModalTab === 'seller' && (
                    <div className="space-y-4">
                      <div className="p-4 border border-slate-100 rounded-xl bg-slate-50/50 space-y-3">
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider font-bold text-[#8a96a8]">Seller Name</span>
                            <strong className="text-[15px] text-[#17233a]">
                              {productDetails.sellerName || 'Verified Loopozone Seller'}
                            </strong>
                          </div>
                          <span className="rounded-md bg-[#2d8f67]/10 px-2 py-0.5 text-[11px] font-bold text-[#2d8f67] uppercase tracking-wider">
                            {productDetails.sellerType || 'Corporate'}
                          </span>
                        </div>

                        <div className="flex justify-between items-center border-t border-slate-100 pt-3">
                          <div>
                            <span className="block text-[10px] uppercase tracking-wider font-bold text-[#8a96a8]">Seller Rating</span>
                            <span className="inline-flex items-center gap-1 mt-0.5 text-[14px] font-bold text-[#17233a]">
                              <Star className="size-4 fill-current text-amber-500" />
                              {productDetails.rating || '4.7'}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="block text-[10px] uppercase tracking-wider font-bold text-[#8a96a8]">Location</span>
                            <span className="text-[13px] font-semibold text-[#475569]">
                              {productDetails.city || 'Mumbai'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </>
  );
}

function getLocalProfile() {
  if (typeof window === 'undefined') {
    return null;
  }
  return readStoredObject(SESSION_USER_KEY) || readStoredObject(SIGNUP_DRAFT_KEY);
}

function readStoredObject(key) {
  try {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) : null;
  } catch {
    return null;
  }
}

function normalizeUserProfile(response) {
  const user =
    response?.user ||
    response?.data?.user ||
    response?.data?.profile ||
    response?.profile ||
    response?.data ||
    response;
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

function getInitials(name) {
  return (
    String(name || 'User')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('') || 'U'
  );
}
