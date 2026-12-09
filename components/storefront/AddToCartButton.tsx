'use client';

import { useStorefront } from '@/components/storefront/StorefrontProvider';
import { Product } from '@/lib/api';
import { useCart } from '@/lib/store';
import { ShoppingCart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { CSSProperties, useRef, useState } from 'react';
import { toast } from 'sonner';

interface AddToCartButtonProps {
  product: Product;
  quantity?: number;
  disabled?: boolean;
  label?: string;
  className: string;
  style?: CSSProperties;
}

export default function AddToCartButton({
  product,
  quantity = 1,
  disabled = false,
  label = 'Add to cart',
  className,
  style,
}: AddToCartButtonProps) {
  const router = useRouter();
  const { tenant } = useStorefront();
  const addItem = useCart((state) => state.addItem);
  const locked = useRef(false);
  const [adding, setAdding] = useState(false);

  const handleAdd = () => {
    if (locked.current || disabled || !tenant || product.tenantId !== tenant.id) return;

    locked.current = true;
    setAdding(true);
    if (!addItem(product, quantity)) {
      locked.current = false;
      setAdding(false);
      toast.error('The available quantity for this product is already in your cart.');
      return;
    }

    toast.success(`${product.name} added to cart. Opening your cart…`);
    router.push('/cart');
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      disabled={disabled || adding || !tenant || product.tenantId !== tenant.id}
      className={className}
      style={style}
    >
      <ShoppingCart className="h-4 w-4" />
      {adding ? 'Added' : label}
    </button>
  );
}
