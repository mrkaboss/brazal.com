import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";

export default function BecomeSeller() {
  const { isAuthenticated, user } = useAuth();
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    shopName: "",
    description: "",
    location: "",
    country: "",
    city: "",
    phoneNumber: "",
  });

  const becomeSellerMutation = trpc.auth.becomeSeller.useMutation({
    onSuccess: () => {
      toast.success("Welcome to Online Brezal! You are now a seller.");
      setLocation("/seller-dashboard");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to become a seller");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.shopName) {
      toast.error("Please enter a shop name");
      return;
    }

    becomeSellerMutation.mutate(formData);
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>Please sign in to become a seller</p>
      </div>
    );
  }

  if (user?.userType === "seller" || user?.userType === "both") {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>You are already a seller. Go to your dashboard.</p>
        <Link href="/seller-dashboard">
          <a className="text-primary hover:underline">Seller Dashboard</a>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link href="/">
          <a className="flex items-center gap-2 text-primary hover:underline mb-8">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </a>
        </Link>

        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold mb-2">Become a Seller</h1>
          <p className="text-muted-foreground mb-8">
            Start selling on Online Brezal and reach customers worldwide.
          </p>

          <Card className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold mb-2">Shop Name *</label>
                <Input
                  required
                  value={formData.shopName}
                  onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                  placeholder="My Awesome Shop"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Shop Description</label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tell customers about your shop..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Country</label>
                  <Input
                    value={formData.country}
                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                    placeholder="United States"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">City</label>
                  <Input
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="New York"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Location</label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="123 Business Street"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Phone Number</label>
                <Input
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <Button type="submit" className="w-full" disabled={becomeSellerMutation.isPending}>
                {becomeSellerMutation.isPending ? "Setting up..." : "Become a Seller"}
              </Button>
            </form>
          </Card>

          {/* Benefits */}
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">Why Sell on Online Brezal?</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="p-4">
                <div className="text-3xl mb-2">🌍</div>
                <h3 className="font-semibold mb-2">Global Reach</h3>
                <p className="text-sm text-muted-foreground">
                  Reach customers from around the world.
                </p>
              </Card>
              <Card className="p-4">
                <div className="text-3xl mb-2">📊</div>
                <h3 className="font-semibold mb-2">Analytics</h3>
                <p className="text-sm text-muted-foreground">
                  Track your sales and performance metrics.
                </p>
              </Card>
              <Card className="p-4">
                <div className="text-3xl mb-2">💳</div>
                <h3 className="font-semibold mb-2">Secure Payments</h3>
                <p className="text-sm text-muted-foreground">
                  Get paid securely through Stripe.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
