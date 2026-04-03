import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Search, ShoppingCart, Store, TrendingUp } from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { useState } from "react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: products } = trpc.products.list.useQuery({ limit: 8 });
  const { data: categories } = trpc.categories.list.useQuery();

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <a className="text-2xl font-bold text-primary">Online Brezal</a>
          </Link>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link href="/cart">
                  <a className="flex items-center gap-2 text-foreground hover:text-primary">
                    <ShoppingCart className="w-5 h-5" />
                    Cart
                  </a>
                </Link>
                <Link href="/orders">
                  <a className="text-foreground hover:text-primary">Orders</a>
                </Link>
                {user?.userType === "seller" || user?.userType === "both" ? (
                  <Link href="/seller-dashboard">
                    <a className="text-foreground hover:text-primary">Dashboard</a>
                  </Link>
                ) : (
                  <Link href="/become-seller">
                    <a className="text-foreground hover:text-primary">Become Seller</a>
                  </Link>
                )}
                <div className="text-sm text-muted-foreground">{user?.name}</div>
              </>
            ) : (
              <Button asChild>
                <a href={getLoginUrl()}>Sign In</a>
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-r from-primary/10 to-primary/5 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl">
            <h1 className="text-4xl font-bold mb-4">Global Marketplace</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Connect with sellers and buyers from around the world. Buy and sell with confidence.
            </p>
            
            {/* Search Bar */}
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Link href={`/products?search=${encodeURIComponent(searchQuery)}`}>
                <a className="contents">
                  <Button>Search</Button>
                </a>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-8">Shop by Category</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories?.map((category) => (
              <Link key={category.id} href={`/products?category=${category.id}`}>
                <a className="contents">
                  <Card className="p-4 hover:shadow-lg transition-shadow cursor-pointer text-center">
                    <div className="text-3xl mb-2">📦</div>
                    <h3 className="font-semibold">{category.name}</h3>
                  </Card>
                </a>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12 bg-card">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-8">Featured Products</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {products?.map((product) => (
              <Link key={product.id} href={`/product/${product.id}`}>
                <a className="contents">
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                    <div className="aspect-square bg-muted flex items-center justify-center">
                      <span className="text-4xl">📷</span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-semibold line-clamp-2 mb-2">{product.name}</h3>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold text-primary">
                          ${Number(product.price).toFixed(2)}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          ⭐ {Number(product.rating).toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </Card>
                </a>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <h2 className="text-2xl font-bold mb-8">Why Choose Online Brezal?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
                <Store className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Trusted Sellers</h3>
              <p className="text-muted-foreground">
                Shop from verified sellers with proven track records and customer reviews.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
                <ShoppingCart className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Easy Shopping</h3>
              <p className="text-muted-foreground">
                Browse millions of products, add to cart, and checkout securely.
              </p>
            </div>
            <div className="text-center">
              <div className="bg-primary/10 w-16 h-16 rounded-lg flex items-center justify-center mx-auto mb-4">
                <TrendingUp className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">Grow Your Business</h3>
              <p className="text-muted-foreground">
                Sellers can reach global customers and grow their business with our platform.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Selling?</h2>
          <p className="text-lg mb-8 opacity-90">
            Join thousands of sellers on Online Brezal and reach customers worldwide.
          </p>
          {isAuthenticated ? (
            <Button asChild size="lg" variant="secondary">
              <Link href="/become-seller">
                <a>Become a Seller</a>
              </Link>
            </Button>
          ) : (
            <Button asChild size="lg" variant="secondary">
              <a href={getLoginUrl()}>Get Started</a>
            </Button>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2026 Online Brezal. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
