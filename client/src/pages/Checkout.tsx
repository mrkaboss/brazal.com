import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

export default function Checkout() {
  const { isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    shippingAddress: "",
    shippingCity: "",
    shippingCountry: "",
    shippingPostalCode: "",
  });

  const createOrderMutation = trpc.orders.create.useMutation({
    onSuccess: (data) => {
      toast.success("Order created successfully!");
      setLocation(`/order/${data.orderId}`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create order");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.shippingAddress || !formData.shippingCity || !formData.shippingCountry || !formData.shippingPostalCode) {
      toast.error("Please fill in all shipping details");
      return;
    }

    createOrderMutation.mutate(formData);
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>Please sign in to checkout</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link href="/cart">
          <a className="flex items-center gap-2 text-primary hover:underline mb-8">
            <ArrowLeft className="w-4 h-4" />
            Back to Cart
          </a>
        </Link>

        <h1 className="text-3xl font-bold mb-8">Checkout</h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Shipping Form */}
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-6">Shipping Address</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Street Address</label>
                <Input
                  required
                  value={formData.shippingAddress}
                  onChange={(e) => setFormData({ ...formData, shippingAddress: e.target.value })}
                  placeholder="123 Main Street"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">City</label>
                <Input
                  required
                  value={formData.shippingCity}
                  onChange={(e) => setFormData({ ...formData, shippingCity: e.target.value })}
                  placeholder="New York"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Country</label>
                <Input
                  required
                  value={formData.shippingCountry}
                  onChange={(e) => setFormData({ ...formData, shippingCountry: e.target.value })}
                  placeholder="United States"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Postal Code</label>
                <Input
                  required
                  value={formData.shippingPostalCode}
                  onChange={(e) => setFormData({ ...formData, shippingPostalCode: e.target.value })}
                  placeholder="10001"
                />
              </div>

              <Button type="submit" className="w-full" disabled={createOrderMutation.isPending}>
                {createOrderMutation.isPending ? "Processing..." : "Place Order"}
              </Button>
            </form>
          </Card>

          {/* Order Summary */}
          <Card className="p-6 h-fit sticky top-4">
            <h2 className="text-xl font-bold mb-6">Order Summary</h2>
            <div className="space-y-4 mb-6">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>$0.00</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>$0.00</span>
              </div>
              <div className="border-t border-border pt-4">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>$0.00</span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded p-4 text-sm text-blue-800">
              <p className="font-semibold mb-2">Note:</p>
              <p>Payment will be processed via Stripe after you place the order.</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
