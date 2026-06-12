'use client';

import Link from 'next/link';
import { ArrowLeft, Box, Droplet, Package, Search, Wrench, Zap } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MarketingHeader } from '@/components/marketing/MarketingHeader';
import { getMaterialCategories } from '@/services/user.service';

const categoryIconMap = {
  box: Box,
  cardboard: Box,
  droplet: Droplet,
  ewaste: Zap,
  'e-waste': Zap,
  package: Package,
  paper: Package,
  plastic: Droplet,
  tool: Wrench,
  wrench: Wrench,
  zap: Zap,
};

const categoryToneOrder = ['green', 'purple', 'orange', 'blue'];

const toneClasses = {
  green: 'bg-[#e8f7ef] text-[#2d8f67]',
  purple: 'bg-[#f1e8ff] text-[#9a5cff]',
  orange: 'bg-[#fff0e2] text-[#ff7a1a]',
  blue: 'bg-[#eaf3ff] text-[#4c8df7]',
};

export default function DashboardCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        const response = await getMaterialCategories();
        const mappedCategories = normalizeCategories(response);

        if (active) {
          setCategories(mappedCategories);
          setStatusMessage(mappedCategories.length ? '' : 'No categories available.');
        }
      } catch {
        if (active) {
          setCategories([]);
          setStatusMessage('Unable to load live categories.');
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return categories;
    }

    return categories.filter(({ title, subtitle }) =>
      `${title} ${subtitle}`.toLowerCase().includes(normalizedQuery)
    );
  }, [categories, query]);

  return (
    <>
      <MarketingHeader active="" brandHref="/dashboard" />
      <main className="min-h-screen bg-[#f3f7f5] pt-[86px] font-sans text-[#17233a]">
        <div className="mx-auto w-full max-w-[1180px] px-4 py-7 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 rounded-[22px] border border-[#e1e8e4] bg-white p-5 shadow-[0_12px_34px_rgba(15,23,42,0.05)] sm:p-6 md:flex-row md:items-center md:justify-between">
            <div>
              <Link
                href="/dashboard"
                className="inline-flex min-h-10 items-center gap-2 rounded-[10px] border border-[#d8e3dd] bg-white px-4 text-[13px] font-semibold text-[#596579] transition hover:-translate-y-px hover:border-[#2d8f67] hover:text-[#2d8f67]"
              >
                <ArrowLeft className="size-4" />
                Back
              </Link>
              <h1 className="mt-5 text-[28px] font-semibold leading-tight text-[#17233a]">All Categories</h1>
              <p className="mt-2 text-[14px] font-semibold text-[#8a96a8]">
                Browse every material category available for recycling.
              </p>
            </div>

            <label className="relative min-w-0 md:w-[360px]">
              <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-[#a0a9b8]" />
              <input
                className="h-12 w-full rounded-[15px] border border-[#e1e8e4] bg-[#f8faf9] px-12 text-[14px] font-semibold text-[#596579] outline-none transition placeholder:text-[#a0a9b8] focus:border-[#2d8f67]"
                placeholder="Search categories"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
          </div>

          <section className="mt-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-[20px] font-semibold">Categories</h2>
              <span className="rounded-full bg-[#e8f7ef] px-4 py-2 text-[13px] font-semibold text-[#2d8f67]">
                {filteredCategories.length} shown
              </span>
            </div>

            {isLoading ? (
              <div className="rounded-[16px] border border-[#e1e8e4] bg-white p-8 text-center text-[14px] font-semibold text-[#8a96a8]">
                Loading categories...
              </div>
            ) : statusMessage ? (
              <div className="rounded-[16px] border border-[#fde2e2] bg-white p-8 text-center text-[14px] font-semibold text-[#b91c1c]">
                {statusMessage}
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                {filteredCategories.map(({ title, subtitle, icon, tone }) => {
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
                      {subtitle && <p className="mt-2 text-[13px] font-semibold text-[#a0a9b8]">{subtitle}</p>}
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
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

function getCategoryIcon(icon) {
  const normalizedIcon = String(icon || '').trim().toLowerCase();

  return categoryIconMap[normalizedIcon] || Box;
}
