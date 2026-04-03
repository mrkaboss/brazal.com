import { useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { Plus, Edit, Trash2, ArrowLeft } from "lucide-react";

export default function SellerDashboard() {
  const { isAuthenticated, user } = useAuth();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    categoryId: 1,
    name: "",
    description: "",
    price: "",
    quantity: "",
  });

  const { data: products, refetch } = trpc.products.getBySeller.useQuery(
    { sellerId: 1 }, // This would be the actual seller ID from user context
    { enabled: isAuthenticated && (user?.userType === "seller" || user?.userType === "both") }
  );

  const { data: orders } = trpc.orders.getBySeller.useQuery(undefined, {
    enabled: isAuthenticated && (user?.userType === "seller" || user?.userType === "both"),
  });

  const createProductMutation = trpc.products.create.useMutation({
    onSuccess: () => {
      toast.success("Product created successfully!");
      setFormData({ categoryId: 1, name: "", description: "", price: "", quantity: "" });
      setShowCreateForm(false);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create product");
    },
  });

  const deleteProductMutation = trpc.products.delete.useMutation({
    onSuccess: () => {
      toast.success("Product deleted successfully!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete product");
    },
  });

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.price || !formData.quantity) {
      toast.error("Please fill in all required fields");
      return;
    }

    createProductMutation.mutate({
      categoryId: formData.categoryId,
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      quantity: Number(formData.quantity),
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>Please sign in to access the seller dashboard</p>
      </div>
    );
  }

  if (user?.userType !== "seller" && user?.userType !== "both") {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>You are not a seller. Please become a seller first.</p>
        <Link href="/become-seller">
          <a className="text-primary hover:underline">Become a Seller</a>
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

        <h1 className="text-3xl font-bold mb-8">Seller Dashboard</h1>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-6">
            <p className="text-muted-foreground text-sm">Total Products</p>
            <p className="text-3xl font-bold">{products?.length || 0}</p>
          </Card>
          <Card className="p-6">
            <p className="text-muted-foreground text-sm">Total Orders</p>
            <p className="text-3xl font-bold">{orders?.length || 0}</p>
          </Card>
          <Card className="p-6">
            <p className="text-muted-foreground text-sm">Total Sales</p>
            <p className="text-3xl font-bold">$0.00</p>
          </Card>
          <Card className="p-6">
            <p className="text-muted-foreground text-sm">Rating</p>
            <p className="text-3xl font-bold">⭐ 5.0</p>
          </Card>
        </div>

        {/* Create Product Form */}
        {showCreateForm && (
          <Card className="p-6 mb-8">
            <h2 className="text-xl font-bold mb-4">Create New Product</h2>
            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Product Name *</label>
                  <Input
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Product name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Price *</label>
                  <Input
                    required
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Description</label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Product description"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2">Quantity *</label>
                <Input
                  required
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="0"
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" disabled={createProductMutation.isPending}>
                  {createProductMutation.isPending ? "Creating..." : "Create Product"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Products Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold">My Products</h2>
            <Button onClick={() => setShowCreateForm(!showCreateForm)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </div>

          {!products || products.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground mb-4">You haven't created any products yet</p>
              <Button onClick={() => setShowCreateForm(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Product
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((product) => (
                <Card key={product.id} className="p-4">
                  <div className="aspect-square bg-muted rounded flex items-center justify-center mb-4">
                    <span className="text-3xl">📷</span>
                  </div>
                  <h3 className="font-semibold line-clamp-2 mb-2">{product.name}</h3>
                  <div className="flex items-center justify-between mb-4">
                    <span className="font-bold text-primary">
                      ${Number(product.price).toFixed(2)}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      Stock: {product.quantity}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      className="flex-1"
                      onClick={() => deleteProductMutation.mutate({ productId: product.id })}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Orders Section */}
        <div>
          <h2 className="text-2xl font-bold mb-4">Recent Orders</h2>
          {!orders || orders.length === 0 ? (
            <Card className="p-8 text-center">
              <p className="text-muted-foreground">No orders yet</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {orders.slice(0, 5).map((order: any) => (
                <Card key={order.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">Order #{order.id}</h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">${Number(order.subtotal).toFixed(2)}</p>
                      <p className="text-sm text-muted-foreground">{order.status}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
