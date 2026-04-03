import { useState, useMemo } from "react";
import { Link, useSearch } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Search } from "lucide-react";

export default function ProductCatalog() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  
  const [searchQuery, setSearchQuery] = useState(params.get("search") || "");
  const [categoryId, setCategoryId] = useState(params.get("category") || "");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [offset, setOffset] = useState(0);
  
  const { data: categories } = trpc.categories.list.useQuery();
  
  const { data: products } = trpc.products.filter.useQuery({
    search: searchQuery || undefined,
    categoryId: categoryId ? Number(categoryId) : undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    limit: 20,
    offset,
  });

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Browse Products</h1>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div>
            <label className="block text-sm font-semibold mb-2">Search</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setOffset(0);
                }}
                className="pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Category</label>
            <Select value={categoryId || "all"} onValueChange={(val) => {
              setCategoryId(val === "all" ? "" : val);
              setOffset(0);
            }}>
              <SelectTrigger>
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories?.map((cat) => (
                  <SelectItem key={cat.id} value={String(cat.id)}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Min Price</label>
            <Input
              type="number"
              placeholder="0"
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setOffset(0);
              }}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Max Price</label>
            <Input
              type="number"
              placeholder="10000"
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setOffset(0);
              }}
            />
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {products?.map((product) => (
            <Link key={product.id} href={`/product/${product.id}`}>
              <a className="contents">
                <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="aspect-square bg-muted flex items-center justify-center">
                    <span className="text-4xl">📷</span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold line-clamp-2 mb-2">{product.name}</h3>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-lg font-bold text-primary">
                        ${Number(product.price).toFixed(2)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        ⭐ {Number(product.rating).toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {product.totalSold} sold
                    </p>
                  </div>
                </Card>
              </a>
            </Link>
          ))}
        </div>

        {/* Pagination */}
        <div className="flex justify-center gap-4">
          <Button
            variant="outline"
            onClick={() => setOffset(Math.max(0, offset - 20))}
            disabled={offset === 0}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            onClick={() => setOffset(offset + 20)}
            disabled={!products || products.length < 20}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
