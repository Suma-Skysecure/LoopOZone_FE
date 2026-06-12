'use client';

import React, { useEffect, useMemo, useState, useRef } from 'react';
import Link from 'next/link';
import {
  BarChart3,
  Bell,
  Box,
  Cpu,
  Droplet,
  Filter,
  ArrowRight,
  MapPin,
  Package,
  Search,
  Upload,
  Wrench,
  Zap,
  X,
  Star,
} from 'lucide-react';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import {
  getLivePrices,
  getMaterialCategories,
  getUserProfile,
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
  getNearbySellers,
} from '@/services/user.service';
import {
  priceCards,
  categoryIconMap,
  categoryToneOrder,
  DASHBOARD_CATEGORY_PREVIEW_LIMIT,
  toneClasses,
} from '@/data/mockData';

const SESSION_USER_KEY = 'loopozone_auth_user';
const SIGNUP_DRAFT_KEY = 'loopozone_signup_draft';

export function DashboardMain() {
  const [profile, setProfile] = useState(null);
  const [dashboardPrices, setDashboardPrices] = useState(priceCards);
  const [dashboardCategories, setDashboardCategories] = useState([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState('');

  const [nearbySellers, setNearbySellers] = useState([]);
  const [isSellersLoading, setIsSellersLoading] = useState(true);
  const [sellersError, setSellersError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');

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
        // Local profile fallback is enough for the dashboard header.
      }
    }

    loadProfile();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadDashboardCms() {
      const [pricesResult, categoriesResult, sellersResult] = await Promise.allSettled([
        getLivePrices('Mumbai'),
        getMaterialCategories(),
        getNearbySellers(),
      ]);

      if (!active) {
        return;
      }

      if (pricesResult.status === 'fulfilled') {
        const mappedPrices = normalizePriceCards(pricesResult.value);

        if (mappedPrices.length) {
          setDashboardPrices(mappedPrices);
        }
      }

      if (categoriesResult.status === 'fulfilled') {
        const mappedCategories = normalizeCategories(categoriesResult.value);

        setDashboardCategories(mappedCategories);
        setCategoriesError(mappedCategories.length ? '' : 'No categories available.');
      } else {
        setDashboardCategories([]);
        setCategoriesError('Unable to load live categories.');
      }
      setIsCategoriesLoading(false);

      if (sellersResult.status === 'fulfilled') {
        const val = sellersResult.value;
        if (val && val.success) {
          setNearbySellers(val.sellers || []);
          setSellersError(val.sellers?.length ? '' : 'No nearby sellers found.');
        } else {
          setSellersError(val?.error || 'Failed to retrieve nearby sellers.');
        }
      } else {
        setSellersError('Failed to load nearby sellers.');
      }
      setIsSellersLoading(false);
    }

    loadDashboardCms();

    return () => {
      active = false;
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/dashboard/products?search=${encodeURIComponent(searchQuery.trim())}`;
    } else {
      window.location.href = `/dashboard/products`;
    }
  };

  const displayName = getDisplayName(profile);
  const phoneNumber = getPhoneNumber(profile);
  const initials = useMemo(() => getInitials(displayName), [displayName]);
  const previewCategories = dashboardCategories.slice(0, DASHBOARD_CATEGORY_PREVIEW_LIMIT);

  return (
    <>
      <MarketingHeader
        active=""
        brandHref="/dashboard"
        actions={<DashboardHeaderActions displayName={displayName} phoneNumber={phoneNumber} initials={initials} />}
      />
      <main className="min-h-screen bg-[#f3f7f5] pt-[86px] font-sans text-[#17233a]">
        <div className="mx-auto w-full max-w-[1180px] px-4 py-7 sm:px-6 lg:px-8">
          <section className="rounded-[22px] border border-[#e1e8e4] bg-white p-5 shadow-[0_12px_34px_rgba(15,23,42,0.05)] sm:p-6">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                <span className="flex size-14 items-center justify-center rounded-full bg-[#dcefe7] text-[18px] font-semibold text-[#2d8f67]">
                  {initials}
                </span>
                <div>
                  <p className="text-[13px] font-semibold text-[#a0a9b8]">Welcome back,</p>
                  <h1 className="text-[24px] font-semibold leading-tight text-[#17233a]">{displayName}</h1>
                </div>
              </div>

              <form onSubmit={handleSearchSubmit} className="flex min-w-0 flex-col gap-3 sm:flex-row md:w-[430px]">
                <label className="relative min-w-0 flex-1">
                  <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#a0a9b8]" />
                  <input
                    className="h-12 w-full rounded-[15px] border border-[#e1e8e4] bg-[#f8faf9] px-12 text-[14px] font-semibold text-[#596579] outline-none transition placeholder:text-[#a0a9b8] focus:border-[#2d8f67]"
                    placeholder="Search materials, sellers..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </label>
                <button
                  type="submit"
                  aria-label="Search"
                  className="flex size-12 shrink-0 items-center justify-center rounded-[15px] border border-[#e1e8e4] bg-white text-[#596579] shadow-[0_8px_22px_rgba(15,23,42,0.05)] hover:border-[#2d8f67] transition"
                >
                  <Search className="size-5" />
                </button>
              </form>
            </div>
          </section>

          <section className="mt-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-[20px] font-semibold text-[#17233a]">
                <BarChart3 className="size-5 text-[#2d8f67]" />
                Live indicative Prices
              </h2>
              <span className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[#e1e8e4] bg-white px-4 text-[13px] font-semibold text-[#596579] shadow-[0_6px_18px_rgba(15,23,42,0.04)]">
                <MapPin className="size-4 text-[#2d8f67]" />
                Mumbai
              </span>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {dashboardPrices.map((card) => (
                <PriceCard key={card.label} {...card} />
              ))}
            </div>
          </section>

          <section className="mt-8 overflow-hidden rounded-[22px] bg-[#4f8b68] p-6 text-white shadow-[0_16px_40px_rgba(47,105,73,0.16)] sm:p-8">
            <div className="grid gap-6 md:grid-cols-[1fr_180px] md:items-center">
              <div>
                <h2 className="text-[24px] font-semibold">AI Material ID</h2>
                <p className="mt-4 max-w-[640px] text-[15px] font-semibold leading-7 text-white/92">
                  Upload a photo to instantly identify recyclable materials, analyze purity, and generate real-time market valuation estimates.
                </p>
                <button
                  type="button"
                  className="mt-5 inline-flex min-h-[44px] items-center gap-3 rounded-[10px] bg-white px-6 text-[14px] font-semibold text-[#2f7b58] transition hover:-translate-y-px"
                >
                  <Upload className="size-4" />
                  Upload Photo
                </button>
              </div>
              <span className="mx-auto hidden size-24 items-center justify-center rounded-full bg-white/14 text-white md:flex">
                <Cpu className="size-12" />
              </span>
            </div>
          </section>

          <section className="mt-9">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[20px] font-semibold">Categories</h2>
              <Link
                href="/dashboard/categories"
                className="inline-flex min-h-11 items-center gap-2 rounded-[10px] bg-[#e8f7ef] px-5 text-[14px] font-semibold text-[#2d8f67] transition hover:-translate-y-px hover:bg-[#dff4e9]"
              >
                View All
                <ArrowRight className="size-4" />
              </Link>
            </div>

            {isCategoriesLoading ? (
              <div className="mt-5 rounded-[16px] border border-[#e1e8e4] bg-white p-8 text-center text-[14px] font-semibold text-[#8a96a8]">
                Loading live categories...
              </div>
            ) : categoriesError ? (
              <div className="mt-5 rounded-[16px] border border-[#fde2e2] bg-white p-8 text-center text-[14px] font-semibold text-[#b91c1c]">
                {categoriesError}
              </div>
            ) : (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {previewCategories.map(({ title, subtitle, icon, tone }) => {
                  const Icon = getCategoryIcon(icon);

                  return (
                    <Link
                      key={title}
                      href={`/dashboard/products?category=${encodeURIComponent(title)}`}
                      className="block rounded-[16px] border border-[#e1e8e4] bg-white p-7 text-center shadow-[0_10px_26px_rgba(15,23,42,0.04)] transition hover:border-[#2d8f67] hover:shadow-[0_14px_34px_rgba(45,145,100,0.08)] text-decoration-none"
                    >
                      <span className={['mx-auto flex size-16 items-center justify-center rounded-full', toneClasses[tone]].join(' ')}>
                        <Icon className="size-7" />
                      </span>
                      <h3 className="mt-5 text-[18px] font-semibold text-[#17233a]">{title}</h3>
                      <p className="mt-2 text-[13px] font-semibold text-[#a0a9b8]">{subtitle}</p>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Nearby Sellers Section */}
          <section className="mt-9">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[20px] font-semibold text-[#17233a] flex items-center gap-2">
                <MapPin className="size-5 text-[#2d8f67]" />
                Nearby Sellers & Recyclers
              </h2>
              <span className="rounded-full bg-[#e8f7ef] px-4 py-2 text-[13px] font-semibold text-[#2d8f67]">
                Verified
              </span>
            </div>

            {isSellersLoading ? (
              <div className="mt-5 rounded-[16px] border border-[#e1e8e4] bg-white p-8 text-center text-[14px] font-semibold text-[#8a96a8]">
                Loading nearby sellers...
              </div>
            ) : sellersError ? (
              <div className="mt-5 rounded-[16px] border border-[#fde2e2] bg-white p-8 text-center text-[14px] font-semibold text-[#b91c1c]">
                {sellersError}
              </div>
            ) : (
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {nearbySellers.map((seller) => (
                  <article key={seller._id} className="rounded-[18px] border border-[#e1e8e4] bg-white p-5 shadow-[0_10px_26px_rgba(15,23,42,0.04)] flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-[17px] font-bold text-[#17233a]">{seller.name}</h3>
                          <span className="mt-1 inline-flex items-center rounded-md bg-[#f1f5f9] px-2 py-0.5 text-[11px] font-bold text-[#475569]">
                            {seller.sellerType || 'Trader'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 text-[13px] font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                          <Star className="size-3.5 fill-current" />
                          {seller.rating || '4.5'}
                        </div>
                      </div>

                      <div className="mt-4 flex items-center gap-1.5 text-[13px] text-[#64748b]">
                        <MapPin className="size-4 text-[#2d8f67] shrink-0" />
                        <span>{seller.distance ? `${seller.distance} km away` : 'Nearby'}</span>
                      </div>

                      <div className="mt-4">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-[#a0a9b8]">Materials Handled</span>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {seller.materials?.map((mat) => (
                            <span key={mat} className="rounded-full bg-[#e8f7ef] border border-[#c2e7d7] px-2.5 py-0.5 text-[11px] font-semibold text-[#2d8f67]">
                              {mat}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

function PriceCard({ label, value, trend, trendTone }) {
  return (
    <article className="rounded-[16px] border border-[#e1e8e4] bg-white p-6 shadow-[0_10px_26px_rgba(15,23,42,0.04)]">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-[17px] font-semibold">{label}</h3>
        <span
          className={[
            'rounded-full px-3 py-1 text-[12px] font-semibold',
            trendTone === 'red' ? 'bg-[#fff1f2] text-[#e11d48]' : 'bg-[#dff8ed] text-[#059669]',
          ].join(' ')}
        >
          {trend}
        </span>
      </div>
      <div className="mt-9 flex items-end gap-1">
        <span className="text-[28px] font-semibold leading-none">₹{value}</span>
        <span className="text-[14px] font-semibold text-[#a0a9b8]">/ kg</span>
      </div>
      <p className="mt-3 text-[12px] font-semibold text-[#a0a9b8]">Updated 2h ago</p>
    </article>
  );
}

function formatRelativeTime(dateString) {
  if (!dateString) return '';
  const now = new Date();
  const date = new Date(dateString);
  const diffMs = now.getTime() - date.getTime();
  if (isNaN(diffMs)) return '';

  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

export function DashboardHeaderActions({ displayName, phoneNumber, initials }) {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function initNotifications() {
      try {
        const res = await getUserNotifications();
        if (active && res && res.success) {
          setNotifications(res.notifications || []);
          setUnreadCount(res.unreadCount ?? 0);
        }
      } catch (err) {
        console.error("Failed to initialize notifications:", err);
      }
    }
    initNotifications();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (isOpen) {
      let active = true;
      async function refreshNotifications() {
        try {
          const res = await getUserNotifications();
          if (active && res && res.success) {
            setNotifications(res.notifications || []);
            setUnreadCount(res.unreadCount ?? 0);
          }
        } catch (err) {
          console.error("Failed to refresh notifications:", err);
        }
      }
      refreshNotifications();
      return () => {
        active = false;
      };
    }
  }, [isOpen]);

  const handleMarkAsRead = async (id) => {
    try {
      const res = await markNotificationAsRead(id);
      if (res.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error("Failed to mark notification as read:", err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await markAllNotificationsAsRead();
      if (res.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    } catch (err) {
      console.error("Failed to mark all notifications as read:", err);
    }
  };

  const handleDeleteNotification = async (e, id) => {
    e.stopPropagation();
    try {
      const res = await deleteNotification(id);
      if (res.success) {
        setNotifications((prev) => {
          const target = prev.find((n) => n._id === id);
          if (target && !target.isRead) {
            setUnreadCount((count) => Math.max(0, count - 1));
          }
          return prev.filter((n) => n._id !== id);
        });
      }
    } catch (err) {
      console.error("Failed to delete notification:", err);
    }
  };

  const handleClearNotifications = async () => {
    try {
      await Promise.all(notifications.map((n) => deleteNotification(n._id)));
      setNotifications([]);
      setUnreadCount(0);
    } catch (err) {
      console.error("Failed to clear notifications:", err);
    }
  };

  return (
    <div className="flex items-center gap-3 sm:gap-4">
      <div className="relative" ref={dropdownRef}>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="relative flex size-11 items-center justify-center rounded-full border border-[#d8e3f0] bg-white text-[#10233f] shadow-[0_8px_24px_rgba(15,23,42,0.05)] sm:size-12 hover:bg-slate-50 transition"
          aria-label="Notifications"
        >
          <Bell className="size-5" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-[#ef4444] text-[11px] font-semibold text-white">
              {unreadCount}
            </span>
          )}
        </button>

        {isOpen && (
          <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-[20px] border border-[#dbe5f1] bg-white p-4 shadow-[0_16px_48px_rgba(16,35,63,0.12)] z-50">
            <div className="flex items-center justify-between border-b border-[#edf2ef] pb-3 mb-3">
              <span className="text-[16px] font-bold text-[#10233f]">Notifications</span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-[12px] font-semibold text-[#2f9364] hover:underline"
                >
                  Mark all as read
                </button>
              )}
            </div>

            <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
              {notifications.length === 0 ? (
                <div className="py-6 text-center text-[13px] text-[#64748b]">
                  No new notifications.
                </div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n._id}
                    onClick={() => {
                      if (!n.isRead) {
                        handleMarkAsRead(n._id);
                      }
                    }}
                    className={`p-3 rounded-xl border border-slate-100 transition relative group ${
                      !n.isRead ? 'bg-slate-50/60 border-l-[3px] border-l-[#2f9364] cursor-pointer' : 'bg-white'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2 pr-5">
                      <span className="text-[13px] font-bold text-[#31566a]">{n.title}</span>
                      <span className="text-[10px] text-[#8a8f98] whitespace-nowrap">{formatRelativeTime(n.createdAt)}</span>
                    </div>
                    <p className="mt-1 text-[12px] text-[#64748b] leading-normal pr-5">{n.message}</p>
                    
                    <button
                      type="button"
                      onClick={(e) => handleDeleteNotification(e, n._id)}
                      className="absolute right-2 top-2 p-1 text-[#8a8f98] hover:text-[#ef4444] rounded-full hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition duration-150"
                      aria-label="Delete notification"
                    >
                      <X className="size-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {notifications.length > 0 && (
              <div className="mt-3 border-t border-[#edf2ef] pt-3 flex justify-center">
                <button
                  type="button"
                  onClick={handleClearNotifications}
                  className="text-[12px] font-semibold text-[#ef4444] hover:underline"
                >
                  Clear all notifications
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      <div className="hidden h-10 w-px bg-[#d8e3f0] sm:block" />
      <Link href="/profile" aria-label="Open profile" className="flex items-center gap-3 text-left">
        <span className="flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-[#10233f] to-[#2f9364] text-[14px] font-semibold text-white sm:size-12">
          {initials}
        </span>
        <div className="hidden sm:block">
          <div className="text-[15px] font-semibold text-[#10233f]">{displayName}</div>
          {phoneNumber && <div className="mt-1 text-[12px] font-semibold text-[#94a3b8]">{phoneNumber}</div>}
        </div>
      </Link>
    </div>
  );
}

function normalizePriceCards(response) {
  const prices = Array.isArray(response?.prices)
    ? response.prices
    : Array.isArray(response?.data?.prices)
      ? response.data.prices
      : Array.isArray(response?.data)
        ? response.data
        : [];

  return prices
    .filter((price) => price && typeof price === 'object')
    .map((price) => {
      const change = Number(price.priceChange || 0);

      return {
        label: String(price.materialName || price.name || price.material || 'Material').trim(),
        value: formatPriceValue(price.pricePerKg ?? price.price ?? price.value),
        trend: formatTrend(change),
        trendTone: change < 0 ? 'red' : 'green',
      };
    })
    .filter((price) => price.label && price.value);
}

function normalizeCategories(response) {
  const items = Array.isArray(response?.categories)
    ? response.categories
    : Array.isArray(response?.data?.categories)
      ? response.data.categories
      : Array.isArray(response?.data)
        ? response.data
        : [];

  return items
    .filter((category) => category && typeof category === 'object')
    .map((category, index) => ({
      title: String(category.name || category.title || 'Category').trim(),
      subtitle: String(category.description || category.subtitle || '').trim(),
      icon: String(category.icon || category.name || '').trim().toLowerCase(),
      tone: categoryToneOrder[index % categoryToneOrder.length],
    }))
    .filter((category) => category.title);
}

function formatPriceValue(value) {
  const numberValue = Number(value);

  if (!Number.isFinite(numberValue)) {
    return String(value || '').trim();
  }

  return new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: numberValue % 1 ? 2 : 0,
  }).format(numberValue);
}

function formatTrend(value) {
  const numberValue = Number(value);

  if (!Number.isFinite(numberValue) || numberValue === 0) {
    return '0%';
  }

  return `${numberValue > 0 ? '+' : ''}${numberValue}%`;
}

function getCategoryIcon(icon) {
  const normalizedIcon = String(icon || '').trim().toLowerCase();
  return categoryIconMap[normalizedIcon] || Box;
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
