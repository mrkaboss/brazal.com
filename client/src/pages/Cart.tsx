import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { Trash2, ArrowLeft } from "lucide-react";
import { useMemo } from "react";

export default function Cart() {
  const { isAuthenticated } = useAuth();
  const { data: cartItems, refetch } = trpc.cart.getItems.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const removeItemMutation = trpc.cart.removeItem.useMutation({
    onSuccess: () => {
      refetch();
      toast.success("Item removed from cart");
    },
  });

  const updateQuantityMutation = trpc.cart.updateQuantity.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  // Fetch product details for cart items
  const productIds = useMemo(() => cartItems?.map(item => item.productId) || [], [cartItems]);
  const { data: products = {} } = trpc.products.getById.useQuery(
    { id: productIds[0] || 0 },
    { enabled: productIds.length > 0 }
  );

  const total = useMemo(() => {
    return (cartItems || []).reduce((sum, item) => {
      // This is a simplified calculation - in production you'd fetch product details
      return sum;
    }, 0);
  }, [cartItems]);

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>Please sign in to view your cart</p>
      </div>
    );
  }

  if (!cartItems || cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>
        <Card className="p-8 text-center">
          <p className="text-muted-foreground mb-4">Your cart is empty</p>
          <Button asChild>
            <Link href="/products">
              <a>Continue Shopping</a>
            </Link>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link href="/products">
          <a className="flex items-center gap-2 text-primary hover:underline mb-8">
            <ArrowLeft className="w-4 h-4" />
            Continue Shopping
          </a>
        </Link>

        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cartItems.map((item) => (
              <Card key={item.id} className="p-4">
                <div className="flex gap-4">
                  <div className="w-24 h-24 bg-muted rounded flex items-center justify-center">
                    <span className="text-3xl">📷</span>
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold mb-2">Product #{item.productId}</h3>
                    <div className="flex items-center gap-4">
                      <Input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => {
                          updateQuantityMutation.mutate({
                            cartItemId: item.id,
                            quantity: Math.max(1, parseInt(e.target.value) || 1),
                          });
                        }}
                        className="w-20"
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItemMutation.mutate({ cartItemId: item.id })}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Cart Summary */}
          <div>
            <Card className="p-6 sticky top-4">
              <h2 className="text-xl font-bold mb-4">Order Summary</h2>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>
              <div className="border-t border-border pt-4 mb-6">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>
              <Button className="w-full" asChild>
                <Link href="/checkout">
                  <a>Proceed to Checkout</a>
                </Link>
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
