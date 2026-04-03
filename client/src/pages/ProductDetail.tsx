import { useParams, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { ArrowLeft, ShoppingCart } from "lucide-react";

export default function ProductDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const [quantity, setQuantity] = useState(1);
  
  const { data: product, isLoading } = trpc.products.getById.useQuery(
    { id: Number(id) },
    { enabled: !!id }
  );
  
  const addToCartMutation = trpc.cart.addItem.useMutation({
    onSuccess: () => {
      toast.success("Added to cart!");
      setQuantity(1);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to add to cart");
    },
  });

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  if (!product) {
    return <div className="container mx-auto px-4 py-8">Product not found</div>;
  }

  const imageUrls = product.imageUrls ? JSON.parse(product.imageUrls as string) : [];

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link href="/products">
          <a className="flex items-center gap-2 text-primary hover:underline mb-8">
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </a>
        </Link>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Images */}
          <div>
            <div className="aspect-square bg-muted rounded-lg flex items-center justify-center mb-4">
              <span className="text-6xl">📷</span>
            </div>
            {imageUrls.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {imageUrls.map((url: string, idx: number) => (
                  <div key={idx} className="aspect-square bg-muted rounded flex items-center justify-center">
                    <span className="text-2xl">📷</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
            
            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-bold text-primary">
                ${Number(product.price).toFixed(2)}
              </span>
              {product.originalPrice && (
                <span className="text-lg text-muted-foreground line-through">
                  ${Number(product.originalPrice).toFixed(2)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 mb-6">
              <span className="text-lg">⭐ {Number(product.rating).toFixed(1)}</span>
              <span className="text-muted-foreground">({product.totalReviews} reviews)</span>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-muted-foreground">{product.description}</p>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-2">Stock Available</h3>
              <p className="text-lg">{product.quantity} units</p>
            </div>

            {/* Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <label className="font-semibold">Quantity:</label>
                <Input
                  type="number"
                  min="1"
                  max={product.quantity}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20"
                />
              </div>

              {isAuthenticated ? (
                <Button
                  size="lg"
                  className="w-full"
                  onClick={() => {
                    addToCartMutation.mutate({
                      productId: product.id,
                      quantity,
                    });
                  }}
                  disabled={addToCartMutation.isPending || product.quantity === 0}
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  {product.quantity === 0 ? "Out of Stock" : "Add to Cart"}
                </Button>
              ) : (
                <Button size="lg" className="w-full" asChild>
                  <a href="/api/oauth/login">Sign In to Buy</a>
                </Button>
              )}
            </div>

            {/* Seller Info */}
            <Card className="mt-8 p-4">
              <h3 className="font-semibold mb-2">Seller Information</h3>
              <p className="text-muted-foreground">Shop Name: {product.sellerId}</p>
              <p className="text-muted-foreground">Total Sold: {product.totalSold}</p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
