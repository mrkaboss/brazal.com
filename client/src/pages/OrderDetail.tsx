import { useParams, Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { ArrowLeft } from "lucide-react";

export default function OrderDetail() {
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  
  const { data: order, isLoading } = trpc.orders.getById.useQuery(
    { orderId: Number(id) },
    { enabled: isAuthenticated && !!id }
  );

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>Please sign in to view order details</p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="container mx-auto px-4 py-8">Loading...</div>;
  }

  if (!order) {
    return <div className="container mx-auto px-4 py-8">Order not found</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <Link href="/orders">
          <a className="flex items-center gap-2 text-primary hover:underline mb-8">
            <ArrowLeft className="w-4 h-4" />
            Back to Orders
          </a>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Header */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h1 className="text-2xl font-bold">{order.orderNumber}</h1>
                <Badge variant={
                  order.status === 'delivered' ? 'default' :
                  order.status === 'cancelled' ? 'destructive' :
                  'secondary'
                }>
                  {order.status}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                Order placed on {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </Card>

            {/* Order Items */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Order Items</h2>
              <div className="space-y-4">
                {order.items?.map((item: any) => (
                  <div key={item.id} className="flex gap-4 pb-4 border-b border-border last:border-b-0">
                    <div className="w-20 h-20 bg-muted rounded flex items-center justify-center">
                      <span className="text-2xl">📷</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">Product #{item.productId}</h3>
                      <p className="text-muted-foreground text-sm">
                        Quantity: {item.quantity}
                      </p>
                      <p className="font-bold">
                        ${Number(item.subtotal).toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Shipping Address */}
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-4">Shipping Address</h2>
              <div className="space-y-2 text-muted-foreground">
                <p>{order.shippingAddress}</p>
                <p>{order.shippingCity}, {order.shippingCountry}</p>
                <p>{order.shippingPostalCode}</p>
              </div>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="p-6 sticky top-4">
              <h2 className="text-xl font-bold mb-6">Order Summary</h2>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>${Number(order.totalAmount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>Included</span>
                </div>
                <div className="border-t border-border pt-4">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>${Number(order.totalAmount).toFixed(2)}</span>
                  </div>
                </div>

                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded">
                  <p className="text-sm text-blue-800">
                    <span className="font-semibold">Status:</span> {order.status}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
