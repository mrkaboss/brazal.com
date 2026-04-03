import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import { nanoid } from "nanoid";

// Seller-only procedure
const sellerProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
  
  const seller = await db.getSellerByUserId(ctx.user.id);
  if (!seller) {
    throw new TRPCError({ code: "FORBIDDEN", message: "User is not a seller" });
  }
  
  return next({ ctx: { ...ctx, seller } });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    becomeSeller: protectedProcedure
      .input(z.object({
        shopName: z.string().min(3),
        description: z.string().optional(),
        location: z.string().optional(),
        country: z.string().optional(),
        city: z.string().optional(),
        phoneNumber: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (!ctx.user) throw new TRPCError({ code: "UNAUTHORIZED" });
        
        const existing = await db.getSellerByUserId(ctx.user.id);
        if (existing) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "User is already a seller" });
        }
        
        await db.createSeller(ctx.user.id, input);
        return { success: true };
      }),
  }),

  // Product procedures
  products: router({
    list: publicProcedure
      .input(z.object({
        limit: z.number().default(20),
        offset: z.number().default(0),
      }))
      .query(async ({ input }) => {
        const allProducts = await db.filterProducts({}, input.limit, input.offset);
        return allProducts;
      }),

    search: publicProcedure
      .input(z.object({
        query: z.string(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      }))
      .query(async ({ input }) => {
        return db.searchProducts(input.query, input.limit, input.offset);
      }),

    filter: publicProcedure
      .input(z.object({
        categoryId: z.number().optional(),
        minPrice: z.number().optional(),
        maxPrice: z.number().optional(),
        sellerId: z.number().optional(),
        search: z.string().optional(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      }))
      .query(async ({ input }) => {
        return db.filterProducts(input, input.limit, input.offset);
      }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const product = await db.getProductById(input.id);
        if (!product) throw new TRPCError({ code: "NOT_FOUND" });
        return product;
      }),

    getByCategory: publicProcedure
      .input(z.object({
        categoryId: z.number(),
        limit: z.number().default(20),
        offset: z.number().default(0),
      }))
      .query(async ({ input }) => {
        return db.getProductsByCategory(input.categoryId, input.limit, input.offset);
      }),

    create: sellerProcedure
      .input(z.object({
        categoryId: z.number(),
        name: z.string().min(3),
        description: z.string().optional(),
        price: z.number().positive(),
        originalPrice: z.number().optional(),
        quantity: z.number().nonnegative(),
        sku: z.string().optional(),
        imageUrls: z.array(z.string()).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { seller } = ctx as any;
        
        const result = await (await db.getDb())?.insert(require("../drizzle/schema").products).values({
          sellerId: seller.id,
          categoryId: input.categoryId,
          name: input.name,
          description: input.description,
          price: String(input.price),
          originalPrice: input.originalPrice ? String(input.originalPrice) : undefined,
          quantity: input.quantity,
          sku: input.sku,
          imageUrls: input.imageUrls ? JSON.stringify(input.imageUrls) : undefined,
        });
        
        return { success: true, productId: (result as any)?.insertId };
      }),

    update: sellerProcedure
      .input(z.object({
        productId: z.number(),
        name: z.string().optional(),
        description: z.string().optional(),
        price: z.number().optional(),
        quantity: z.number().optional(),
        imageUrls: z.array(z.string()).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { seller } = ctx as any;
        const product = await db.getProductById(input.productId);
        
        if (!product || product.sellerId !== seller.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        
        const updateData: any = {};
        if (input.name) updateData.name = input.name;
        if (input.description) updateData.description = input.description;
        if (input.price) updateData.price = String(input.price);
        if (input.quantity !== undefined) updateData.quantity = input.quantity;
        if (input.imageUrls) updateData.imageUrls = JSON.stringify(input.imageUrls);
        
        await (await db.getDb())?.update(require("../drizzle/schema").products)
          .set(updateData)
          .where(require("drizzle-orm").eq(require("../drizzle/schema").products.id, input.productId));
        
        return { success: true };
      }),

    delete: sellerProcedure
      .input(z.object({ productId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const { seller } = ctx as any;
        const product = await db.getProductById(input.productId);
        
        if (!product || product.sellerId !== seller.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        
        await (await db.getDb())?.delete(require("../drizzle/schema").products)
          .where(require("drizzle-orm").eq(require("../drizzle/schema").products.id, input.productId));
        
        return { success: true };
      }),

    getBySeller: publicProcedure
      .input(z.object({ sellerId: z.number() }))
      .query(async ({ input }) => {
        return db.getProductsBySeller(input.sellerId);
      }),
  }),

  // Cart procedures
  cart: router({
    getItems: protectedProcedure.query(async ({ ctx }) => {
      return db.getCartItems(ctx.user!.id);
    }),

    addItem: protectedProcedure
      .input(z.object({
        productId: z.number(),
        quantity: z.number().positive(),
      }))
      .mutation(async ({ ctx, input }) => {
        const product = await db.getProductById(input.productId);
        if (!product) throw new TRPCError({ code: "NOT_FOUND" });
        if (product.quantity < input.quantity) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Insufficient stock" });
        }
        
        await db.addToCart(ctx.user!.id, input.productId, input.quantity);
        return { success: true };
      }),

    removeItem: protectedProcedure
      .input(z.object({ cartItemId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await db.removeFromCart(input.cartItemId);
        return { success: true };
      }),

    updateQuantity: protectedProcedure
      .input(z.object({
        cartItemId: z.number(),
        quantity: z.number().nonnegative(),
      }))
      .mutation(async ({ ctx, input }) => {
        await db.updateCartQuantity(input.cartItemId, input.quantity);
        return { success: true };
      }),
  }),

  // Order procedures
  orders: router({
    create: protectedProcedure
      .input(z.object({
        shippingAddress: z.string(),
        shippingCity: z.string(),
        shippingCountry: z.string(),
        shippingPostalCode: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        const cartItems = await db.getCartItems(ctx.user!.id);
        if (cartItems.length === 0) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Cart is empty" });
        }
        
        let totalAmount = 0;
        const orderNumber = `ORD-${Date.now()}-${nanoid(6)}`;
        
        // Calculate total and create order
        for (const item of cartItems) {
          const product = await db.getProductById(item.productId);
          if (product) {
            totalAmount += Number(product.price) * item.quantity;
          }
        }
        
        const result = await db.createOrder({
          buyerId: ctx.user!.id,
          orderNumber,
          totalAmount,
          shippingAddress: input.shippingAddress,
          shippingCity: input.shippingCity,
          shippingCountry: input.shippingCountry,
          shippingPostalCode: input.shippingPostalCode,
        });
        
        // Create order items
        for (const item of cartItems) {
          const product = await db.getProductById(item.productId);
          if (product) {
            const subtotal = Number(product.price) * item.quantity;
            await db.createOrderItem({
              orderId: (result as any).insertId,
              productId: item.productId,
              sellerId: product.sellerId,
              quantity: item.quantity,
              price: Number(product.price),
              subtotal,
            });
          }
        }
        
        return { orderId: (result as any).insertId, orderNumber };
      }),

    getById: protectedProcedure
      .input(z.object({ orderId: z.number() }))
      .query(async ({ ctx, input }) => {
        const order = await db.getOrderById(input.orderId);
        if (!order || order.buyerId !== ctx.user!.id) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        
        const items = await db.getOrderItems(input.orderId);
        return { ...order, items };
      }),

    getByBuyer: protectedProcedure.query(async ({ ctx }) => {
      return db.getOrdersByBuyer(ctx.user!.id);
    }),

    getBySeller: sellerProcedure.query(async ({ ctx }) => {
      const { seller } = ctx as any;
      return db.getOrdersBySeller(seller.id);
    }),
  }),

  // Categories
  categories: router({
    list: publicProcedure.query(async () => {
      return db.getAllCategories();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getCategoryById(input.id);
      }),
  }),
});

export type AppRouter = typeof appRouter;
