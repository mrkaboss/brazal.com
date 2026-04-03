import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(userId = 1, userType: "buyer" | "seller" | "both" = "buyer"): { ctx: TrpcContext } {
  const user: AuthenticatedUser = {
    id: userId,
    openId: `user-${userId}`,
    email: `user${userId}@example.com`,
    name: `User ${userId}`,
    loginMethod: "manus",
    role: "user",
    userType,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };

  return { ctx };
}

describe("Marketplace Features", () => {
  describe("Authentication", () => {
    it("should get current user info", async () => {
      const { ctx } = createAuthContext(1, "buyer");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.me();
      expect(result).toBeDefined();
      expect(result?.id).toBe(1);
    });

    it("should logout user", async () => {
      const { ctx } = createAuthContext(1, "buyer");
      const caller = appRouter.createCaller(ctx);

      const result = await caller.auth.logout();
      expect(result.success).toBe(true);
    });
  });

  describe("Products", () => {
    it("should list products", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.products.list({ limit: 20, offset: 0 });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should search products", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.products.search({
        query: "test",
        limit: 20,
        offset: 0,
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should filter products by category", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.products.filter({
        categoryId: 1,
        limit: 20,
        offset: 0,
      });
      expect(Array.isArray(result)).toBe(true);
    });

    it("should filter products by price range", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.products.filter({
        minPrice: 10,
        maxPrice: 100,
        limit: 20,
        offset: 0,
      });
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe("Cart", () => {
    it("should not allow unauthenticated users to access cart", async () => {
      const ctx: TrpcContext = {
        user: null,
        req: { protocol: "https", headers: {} } as TrpcContext["req"],
        res: {} as TrpcContext["res"],
      };
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.cart.getItems();
        expect.fail("Should throw unauthorized error");
      } catch (error: any) {
        expect(error.code).toBe("UNAUTHORIZED");
      }
    });
  });

  describe("Orders", () => {
    it("should not allow unauthenticated users to create orders", async () => {
      const ctx: TrpcContext = {
        user: null,
        req: { protocol: "https", headers: {} } as TrpcContext["req"],
        res: {} as TrpcContext["res"],
      };
      const caller = appRouter.createCaller(ctx);

      try {
        await caller.orders.create({
          shippingAddress: "123 Main St",
          shippingCity: "New York",
          shippingCountry: "USA",
          shippingPostalCode: "10001",
        });
        expect.fail("Should throw unauthorized error");
      } catch (error: any) {
        expect(error.code).toBe("UNAUTHORIZED");
      }
    });
  });

  describe("Categories", () => {
    it("should list all categories", async () => {
      const { ctx } = createAuthContext();
      const caller = appRouter.createCaller(ctx);

      const result = await caller.categories.list();
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
