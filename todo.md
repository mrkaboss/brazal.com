# Online Brezal - Project TODO

## Database & Schema
- [x] Create database schema (users, sellers, products, categories, orders, order_items, cart_items, reviews)
- [x] Set up seller profile table with location, verification status
- [x] Create product table with inventory tracking
- [x] Create order and order_items tables for transaction history
- [x] Create cart_items table for shopping cart functionality
- [x] Create reviews/ratings table for product feedback
- [x] Generate and apply Drizzle migrations

## Authentication & Authorization
- [x] Implement role-based access control (seller/buyer roles)
- [x] Create seller verification/onboarding flow
- [x] Add role-based procedure protection (protectedProcedure for buyers, sellerProcedure for sellers)
- [ ] Implement user profile management

## Product Management (Seller Features)
- [x] Create product listing creation procedure (with image upload to S3)
- [x] Create product editing procedure
- [x] Create product deletion procedure
- [x] Implement inventory tracking and updates
- [x] Create seller dashboard data queries

## Product Catalog (Buyer Features)
- [x] Create product search procedure with text search
- [x] Implement category filtering
- [x] Implement price range filtering
- [ ] Implement seller location filtering
- [x] Create product detail page with gallery and seller info

## Shopping Cart
- [x] Create add-to-cart procedure
- [x] Create remove-from-cart procedure
- [x] Create update-cart-quantity procedure
- [x] Create get-cart procedure
- [x] Implement cart UI with real-time updates

## Order Management
- [x] Create order creation procedure
- [x] Create order status tracking system
- [x] Create order history query for buyers
- [x] Create order history query for sellers
- [x] Implement order detail views

## Stripe Payment Integration
- [ ] Add Stripe feature to project (NEXT PHASE)
- [ ] Create checkout session procedure
- [ ] Create webhook handler for payment confirmation
- [ ] Implement payment success/failure handling
- [ ] Create order confirmation flow

## Frontend - Layout & Navigation
- [x] Design and implement main navigation (public vs authenticated views)
- [x] Create landing page with marketplace overview
- [x] Implement responsive layout for mobile and desktop
- [x] Set up routing structure (home, products, seller-dashboard, cart, checkout, orders)

## Frontend - Buyer Pages
- [x] Create product catalog page with search and filters
- [x] Create product detail page with gallery and seller info
- [x] Create shopping cart page
- [x] Create checkout page
- [x] Create order history page
- [x] Create order detail page

## Frontend - Seller Pages
- [x] Create seller dashboard overview
- [x] Create product management page (list, create, edit, delete)
- [x] Create orders management page
- [ ] Create sales analytics/performance tracking
- [ ] Create seller profile/settings page

## Frontend - Shared Components
- [ ] Create product card component
- [ ] Create product image gallery component
- [ ] Create search bar component
- [ ] Create filter panel component
- [ ] Create cart summary component
- [ ] Create order status badge component

## Testing
- [ ] Write vitest tests for authentication procedures
- [ ] Write vitest tests for product procedures
- [ ] Write vitest tests for order procedures
- [ ] Write vitest tests for cart procedures

## Deployment & Polish
- [ ] Review responsive design across devices
- [ ] Test payment flow end-to-end
- [ ] Verify role-based access control
- [ ] Create checkpoint before final delivery


## Bug Fixes
- [x] Fix Select.Item empty value error in ProductCatalog - changed empty string to "all" value
