'use client';

import { ProductDetails } from '@/components/products/ProductDetails';

export default function ProductDetailRoute({ params }) {
  return <ProductDetails id={params.id} />;
}
