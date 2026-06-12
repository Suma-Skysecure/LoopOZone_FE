'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Search,
  MapPin,
  Star,
  Package,
} from 'lucide-react';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { DashboardHeaderActions } from '@/components/dashboard/DashboardMain';
import {
  getProducts,
  getMaterialCategories,
  getUserProfile,
} from '@/services/user.service';
import { categoryIconMap } from '@/data/mockData';

const SESSION_USER_KEY = 'loopozone_auth_user';
const SIGNUP_DRAFT_KEY = 'loopozone_signup_draft';

function ProductCardImage({ product }) {
  const [hasError, setHasError] = useState(false);
  const imageUrl = product.images?.[0];

  if (!imageUrl || hasError) {
    return (
      <div className="flex flex-col items-center justify-center text-[#a0a9b8] w-full h-full bg-[#f8faf9]">
        <Package className="size-10 text-[#c2cbd6] stroke-[1.5]" />
        <span className="mt-2 text-[11px] font-bold uppercase tracking-wider text-[#a0a9b8]">No Image</span>
      </div>
    );
  }

  return (
    <img
      src={imageUrl}
      alt={product.title}
      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      onError={() => setHasError(true)}
    />
  );
}

export function ProductsMain() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f3f7f5] flex items-center justify-center font-sans">
        <div className="text-[15px] font-semibold text-[#8a96a8]">Loading Products Catalog...</div>
      </div>
    }>
      <ProductsCatalogContent />
    </Suspense>
  );
}

function ProductsCatalogContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [isProductsLoading, setIsProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState('');
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);

  // Sync profile data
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

  // Sync categories & initial search params
  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const response = await getMaterialCategories();
        if (active) {
          const items = Array.isArray(response?.categories)
            ? response.categories
            : Array.isArray(response?.data?.categories)
              ? response.data.categories
              : Array.isArray(response?.data)
                ? response.data
                : [];
          setCategories(items);
        }
      } catch {
        // Fallback categories empty
      } finally {
        if (active) {
          setIsCategoriesLoading(false);
        }
      }
    }

    loadCategories();

    // Check URL parameters on mount
    const categoryParam = searchParams.get('category');
    const searchParam = searchParams.get('search');

    if (categoryParam) {
      setActiveCategory(categoryParam);
    }
    if (searchParam) {
      setSearchQuery(searchParam);
    }

    return () => {
      active = false;
    };
  }, [searchParams]);

  // Load products based on current activeCategory
  useEffect(() => {
    let active = true;

    async function loadProducts() {
      setIsProductsLoading(true);
      setProductsError('');
      try {
        const catFilter = activeCategory === 'all' ? '' : activeCategory;
        const response = await getProducts(catFilter);
        if (active) {
          const items = Array.isArray(response?.products)
            ? response.products
            : Array.isArray(response?.data?.products)
              ? response.data.products
              : Array.isArray(response?.data)
                ? response.data
                : [];
          setProducts(items);
        }
      } catch {
        if (active) {
          setProducts([]);
          setProductsError('Unable to load product listings.');
        }
      } finally {
        if (active) {
          setIsProductsLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      active = false;
    };
  }, [activeCategory]);

  // Handler for category pill clicks
  const handleCategoryChange = (categoryName) => {
    setActiveCategory(categoryName);
    const params = new URLSearchParams(window.location.search);
    if (categoryName === 'all') {
      params.delete('category');
    } else {
      params.set('category', categoryName);
    }
    router.replace(`/dashboard/products?${params.toString()}`);
  };

  // Handler for search form submission
  const handleSearchSubmit = (e) => {
    if (e) e.preventDefault();
    const params = new URLSearchParams(window.location.search);
    if (searchQuery.trim()) {
      params.set('search', searchQuery.trim());
    } else {
      params.delete('search');
    }
    router.replace(`/dashboard/products?${params.toString()}`);
  };

  // Client-side filtration for keywords match
  const filteredProducts = useMemo(() => {
    let list = products;
    const q = searchQuery.trim().toLowerCase();

    if (q) {
      list = list.filter(
        (p) =>
          p.title?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.sellerName?.toLowerCase().includes(q) ||
          p.city?.toLowerCase().includes(q) ||
          p.categoryId?.name?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, searchQuery]);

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
          
          {/* Header Banner Section */}
          <div className="flex flex-col gap-5 rounded-[22px] border border-[#e1e8e4] bg-white p-5 shadow-[0_12px_34px_rgba(15,23,42,0.05)] sm:p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <Link
                href="/dashboard"
                className="inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-[#d8e3dd] bg-white px-4 text-[13px] font-semibold text-[#596579] transition hover:-translate-y-px hover:border-[#2d8f67] hover:text-[#2d8f67] text-decoration-none"
              >
                <ArrowLeft className="size-4" />
                Back to Dashboard
              </Link>
              <h1 className="mt-5 text-[28px] font-semibold leading-tight text-[#17233a]">Scrap Products Catalog</h1>
              <p className="mt-2 text-[14px] font-semibold text-[#8a96a8]">
                Browse and buy high-quality recyclable scrap materials.
              </p>
            </div>

            <form onSubmit={handleSearchSubmit} className="relative min-w-0 md:w-[380px] flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#a0a9b8]" />
                <input
                  className="h-12 w-full rounded-[15px] border border-[#e1e8e4] bg-[#f8faf9] px-12 text-[14px] font-semibold text-[#596579] outline-none transition placeholder:text-[#a0a9b8] focus:border-[#2d8f67]"
                  placeholder="Search products, sellers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button
                type="submit"
                aria-label="Search"
                className="flex size-12 shrink-0 items-center justify-center rounded-[15px] border border-[#e1e8e4] bg-white text-[#596579] shadow-[0_8px_22px_rgba(15,23,42,0.05)] hover:border-[#2d8f67] hover:text-[#2d8f67] transition"
              >
                <Search className="size-5" />
              </button>
            </form>
          </div>

          {/* Categories Pills Navigation */}
          <div className="mt-7">
            <h2 className="text-[15px] font-bold uppercase tracking-wider text-[#a0a9b8]">Filter By Material</h2>
            {isCategoriesLoading ? (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-2">
                <span className="h-10 w-28 rounded-xl bg-slate-200 animate-pulse" />
                <span className="h-10 w-28 rounded-xl bg-slate-200 animate-pulse" />
                <span className="h-10 w-28 rounded-xl bg-slate-200 animate-pulse" />
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2 pb-2 overflow-x-auto">
                <button
                  type="button"
                  onClick={() => handleCategoryChange('all')}
                  className={`min-h-[38px] rounded-xl px-5 text-[13px] font-bold border transition ${
                    activeCategory === 'all'
                      ? 'bg-[#2d8f67] text-white border-[#2d8f67]'
                      : 'bg-white text-[#596579] border-[#e1e8e4] hover:border-[#2d8f67]'
                  }`}
                >
                  All Materials
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat._id || cat.name}
                    type="button"
                    onClick={() => handleCategoryChange(cat.name)}
                    className={`min-h-[38px] rounded-xl px-5 text-[13px] font-bold border transition ${
                      activeCategory === cat.name
                        ? 'bg-[#2d8f67] text-white border-[#2d8f67]'
                        : 'bg-white text-[#596579] border-[#e1e8e4] hover:border-[#2d8f67]'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Listings Catalog Grid */}
          <section className="mt-6 pb-12">
            <div className="flex items-center justify-between gap-3 mb-5">
              <h2 className="text-[20px] font-semibold text-[#17233a]">Available Listings</h2>
              <span className="rounded-full bg-[#e8f7ef] border border-[#c2e7d7] px-3.5 py-1 text-[12px] font-bold text-[#2d8f67]">
                {filteredProducts.length} listings match
              </span>
            </div>

            {isProductsLoading ? (
              <div className="mt-5 rounded-[16px] border border-[#e1e8e4] bg-white p-12 text-center text-[14px] font-semibold text-[#8a96a8]">
                Loading product listings...
              </div>
            ) : productsError ? (
              <div className="mt-5 rounded-[16px] border border-[#fde2e2] bg-white p-12 text-center text-[14px] font-semibold text-[#b91c1c]">
                {productsError}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="mt-5 rounded-[16px] border border-[#e1e8e4] bg-white p-16 text-center text-[14px] font-semibold text-[#8a96a8]">
                No scrap products currently match your active filters.
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredProducts.map((product) => (
                  <article
                    key={product._id}
                    className="rounded-[18px] border border-[#e1e8e4] bg-white p-5 shadow-[0_10px_26px_rgba(15,23,42,0.04)] flex flex-col justify-between hover:shadow-[0_14px_34px_rgba(45,145,100,0.08)] transition duration-200 group"
                  >
                    <div>
                      {/* Product Card Image Container */}
                      <div className="relative w-full h-[160px] rounded-[14px] overflow-hidden border border-[#e1e8e4] bg-[#f8faf9] mb-4 flex items-center justify-center">
                        <ProductCardImage product={product} />
                      </div>

                      <div className="flex justify-between items-start gap-2">
                        <span className="rounded-full bg-[#eef8f4] border border-[#cbebe0] px-2.5 py-0.5 text-[11px] font-bold text-[#2d8f67]">
                          {product.categoryId?.name || 'Scrap'}
                        </span>
                        <span className="text-[11px] font-bold text-[#8a96a8] flex items-center gap-1">
                          <MapPin className="size-3 text-[#2d8f67]" />
                          {product.city || 'Mumbai'}
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-[15px] font-bold text-[#17233a] line-clamp-2 min-h-[44px]">
                        {product.title}
                      </h3>

                      <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="block text-[10px] font-semibold text-[#8a96a8] uppercase">Price</span>
                          <span className="text-[18px] font-bold text-[#17233a]">
                            ₹{product.price}
                            <span className="text-[12px] font-medium text-[#8a96a8]">/{product.unit || 'kg'}</span>
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="block text-[10px] font-semibold text-[#8a96a8] uppercase">Min Qty</span>
                          <span className="text-[13px] font-bold text-[#475569]">
                            {product.minimumQuantity || 100} {product.unit || 'kg'}
                          </span>
                        </div>
                      </div>

                      <p className="mt-3 text-[12px] text-[#64748b]">
                        Seller:{' '}
                        <span className="font-bold text-[#475569]">{product.sellerName || 'Verified Seller'}</span>
                      </p>
                    </div>

                    <Link
                      href={`/dashboard/products/${product._id}`}
                      className="mt-5 w-full min-h-[40px] rounded-xl bg-[#2d8f67] hover:bg-[#226c4d] text-white text-[13px] font-bold transition shadow-sm active:scale-[0.98] flex items-center justify-center text-decoration-none"
                    >
                      View Specs & Seller
                    </Link>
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
