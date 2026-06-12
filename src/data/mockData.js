import {
  Box,
  Droplet,
  Zap,
  Package,
  Wrench,
  Truck,
  Layers,
  ClipboardCheck,
} from 'lucide-react';

// Landing Page Data
export const infrastructureCards = [
  {
    title: 'Scrap Aggregation',
    body: 'Pan-India network for organised scrap collection from businesses, dealers, and institutions.',
    Icon: Truck,
    image: 'https://images.unsplash.com/photo-1585647347483-22b66260dfff?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Verified Material Movement',
    body: 'Ensuring secure, verified, and compliant movement of materials across the network.',
    Icon: Layers,
    image: 'https://images.unsplash.com/photo-1501700493788-fa1a4fc9fe62?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Local Processing',
    body: 'Partnering with approved facilities for sorting, dismantling, and value recovery.',
    Icon: Wrench,
    image: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
    featured: true,
  },
  {
    title: 'Audit-ready Tracking',
    body: 'End-to-end traceability with digital records for compliance and reporting.',
    Icon: ClipboardCheck,
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80',
  },
];

export const impactStats = [
  { value: '40', title: 'Faster Processing', body: 'Optimised operations reduce turnaround time significantly.' },
  { value: '100', title: 'Traceable Transactions', body: 'End-to-end visibility from pickup to payout with complete proof.' },
  { value: '1,000', title: 'Partner Network', body: 'A growing ecosystem of verified partners across India.' },
  { value: 'AI-driven', title: 'AI-enabled', body: 'Data and intelligence that power responsible choices.' },
];

export const operationStats = [
  { label: 'Collections', value: '24', unit: 'MT' },
  { label: 'Shipments', value: '1', unit: '' },
  { label: 'Processors', value: '325', unit: '' },
  { label: 'Buyers', value: '146', unit: '' },
];

export const materialBreakdown = [
  { label: 'Plastic', value: '54%' },
  { label: 'Paper', value: '22%' },
  { label: 'Metal', value: '16%' },
  { label: 'Others', value: '8%' },
];

export const materials = [
  {
    title: 'Ferrous Scrap',
    category: 'Metals',
    Icon: Package,
    image: 'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Non-Ferrous',
    category: 'Metals',
    Icon: Package,
    image: 'https://images.unsplash.com/photo-1518391846015-55a9cc003b25?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'E-Waste',
    category: 'Electronics',
    Icon: Zap,
    image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Industrial Scrap',
    category: 'Mixed',
    Icon: Wrench,
    image: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Paper Waste',
    category: 'Paper',
    Icon: Box,
    image: 'https://images.unsplash.com/photo-1603565816030-6b389eeb23ec?auto=format&fit=crop&w=900&q=80',
  },
  {
    title: 'Plastics',
    category: 'Plastic',
    Icon: Droplet,
    image: 'https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&w=900&q=80',
  },
];

// Dashboard Data
export const priceCards = [
  { label: 'Cardboard', value: '35', trend: '+75%', trendTone: 'green' },
  { label: 'Copper Wire', value: '450', trend: '+3%', trendTone: 'green' },
  { label: 'Iron Scrap', value: '32', trend: '-1.5%', trendTone: 'red' },
  { label: 'Pet Bottles', value: '24', trend: '+2%', trendTone: 'green' },
];

export const categoryIconMap = {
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

export const categoryToneOrder = ['green', 'purple', 'orange', 'blue'];
export const DASHBOARD_CATEGORY_PREVIEW_LIMIT = 4;

export const toneClasses = {
  green: 'bg-[#e8f7ef] text-[#2d8f67]',
  purple: 'bg-[#f1e8ff] text-[#9a5cff]',
  orange: 'bg-[#fff0e2] text-[#ff7a1a]',
  blue: 'bg-[#eaf3ff] text-[#4c8df7]',
};
