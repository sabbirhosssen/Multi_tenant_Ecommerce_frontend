'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { productAPI } from '@/lib/api';
import { useCart } from '@/lib/store';
import { Loader2, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';

export default function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const { addItem } = useCart();

  useEffect(() => {
    fetchProducts();
  }, [selectedCategory, page]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      let response;

      if (selectedCategory) {
        response = await productAPI.getByCategory(selectedCategory, page, 12);
      } else {
        response = await productAPI.getAll(page, 12);
      }

      setProducts(response.content);
      setTotalPages(response.totalPages);

      if (!selectedCategory && page === 0) {
        const uniqueCategories = Array.from(
          new Set(response.content.map((p: any) => p.category).filter(Boolean))
        ) as string[];
        setCategories(uniqueCategories);
      }
    } catch (error) {
      console.error('Failed to fetch products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = (product: any) => {
    addItem(product, 1);
    toast.success(`${product.name} added to cart`);
  };

  return (
    <div className="min-h-screen bg-white">
      <section className="bg-gradient-to-r from-amber-50 to-orange-50 py-20">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl font-bold text-gray-900 mb-4">Welcome to Our Store</h1>
          <p className="text-xl text-gray-600">
            Discover our curated collection of premium products. Shop with confidence and enjoy fast delivery.
          </p>
        </div>
      </section>

      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Categories</h2>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setPage(0);
                }}
                className={`px-6 py-2 rounded-lg font-medium transition-all ${
                  selectedCategory === null
                    ? 'bg-amber-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                All Products
              </button>
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category);
                    setPage(0);
                  }}
                  className={`px-6 py-2 rounded-lg font-medium transition-all ${
                    selectedCategory === category
                      ? 'bg-amber-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-amber-500" />
            </div>
          )}

          {!loading && products.length > 0 && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {products.map((product: any) => (
                  <div
                    key={product.id}
                    className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                  >
                    <div className="bg-gray-100 h-48 relative overflow-hidden">
                      {product.imageUrl ? (
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          No Image
                        </div>
                      )}
                    </div>

                    <div className="p-4">
                      <Link href={`/products/${product.id}`}>
                        <h3 className="font-semibold text-gray-900 hover:text-amber-600 transition-colors line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>

                      <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                        {product.description}
                      </p>

                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-2xl font-bold text-amber-600">
                          ${product.price.toFixed(2)}
                        </span>
                        <span className="text-xs text-gray-500">
                          Stock: {product.stockQuantity}
                        </span>
                      </div>

                      <button
                        onClick={() => handleAddToCart(product)}
                        className="w-full mt-4 bg-amber-500 hover:bg-amber-600 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        Add to Cart
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center gap-2">
                  <button
                    onClick={() => setPage(Math.max(0, page - 1))}
                    disabled={page === 0}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2">
                    Page {page + 1} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                    disabled={page === totalPages - 1}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}

          {!loading && products.length === 0 && (
            <div className="text-center py-20">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">No products found</h2>
              <p className="text-gray-600 mb-8">
                Try adjusting your filters or check back later.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setPage(0);
                }}
                className="px-6 py-2 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors"
              >
                View All Products
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
