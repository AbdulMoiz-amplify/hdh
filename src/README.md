# DMS - Distribution Management System

A comprehensive, production-ready multi-role web + mobile application for Pakistan-based distribution, wholesale, and counter retail business operations.

## System Overview

**Companies:**
- **Al Noor Traders** - General products, retail & wholesale mart
- **Falak Traders** - Beverages with dedicated warehouse

**User Roles:**
- **Admin** (Desktop) - Full system access, override capabilities
- **Executive** (Desktop) - Operational focus, current-date restricted
- **Order Booker** (Mobile) - Field sales, route-based order creation
- **Delivery Boy** (Mobile) - Delivery management & payment collection
- **Shopkeeper** (Mobile) - Self-service ordering portal
- **Finance** (Desktop) - Financial reports, aging, P&L analysis

## Features

### Core Modules
- **Master Data** - Companies, warehouses, routes, products, customers, pricing
- **Inventory & Stock** - Stock overview, transfers, GRN, adjustments with negative stock control
- **Orders** - Multi-tier pricing (Distribution/Wholesale/Retail), credit limit enforcement
- **Shipment & Delivery** - Route planning, dispatch management
- **POS** - Counter sales with multi-company support
- **Invoicing & Receipts** - Invoice generation, payment tracking
- **Accounts & Finance** - Ledgers, aging reports, P&L by company
- **Reports & Analytics** - Sales, product, customer reports with Leakage & Exceptions tracking
- **Notifications** - WhatsApp Business integration for automated messaging
- **Promotions** - Scheme management with ROI tracking (Phase 2)
- **User Management** - RBAC with role-based permissions
- **Audit Log** - Complete activity trail
- **Settings** - System configuration & integrations

### Business Rules
- **Credit Limit Control** - Hard/soft blocks, over-limit warnings
- **Negative Stock Prevention** - Admin override with reason logging
- **Negative Margin Tracking** - Exception flagging and approval workflow
- **Date Restrictions** - Executive limited to current date, Order Booker edit cut-off
- **Multi-Company Operations** - Inter-company transfers (Falak beverages via Al Noor mart)
- **Price Tiers** - Distribution, Wholesale, Retail with shop-specific overrides
- **Leakage & Exception Reporting** - All business rule violations tracked

### Technical Stack
- React + TypeScript
- Tailwind CSS v4
- Shadcn/ui components
- Recharts for analytics
- Responsive design (Desktop + Mobile)
- Pakistan locale (PKR, DD/MM/YYYY, Asia/Karachi)

## Demo Credentials

**Password for all users:** `demo123`

- **admin** - Full system access
- **executive** - Operations, current-date only
- **orderbooker** - Mobile field sales
- **deliveryboy** - Mobile delivery
- **shopkeeper** - Mobile self-service
- **finance** - Financial reports

## Key Screens

### Desktop (Admin/Executive/Finance)
- Dashboard with KPIs and trends
- Master data management with tabbed interface
- Inventory control with stock transfer & adjustment tracking
- Order management with approval workflow
- POS interface for mart counter sales
- Financial reports with aging & P&L
- Leakage & Exceptions monitoring
- Complete audit trail

### Mobile (Order Booker)
- Route-based customer management
- Product catalog with barcode scanning
- Credit limit checks with visual indicators
- Order creation with last 5 selling rates
- Real-time stock availability

### Mobile (Delivery Boy)
- Daily delivery assignments
- Status tracking (Delivered/Partial/Returned)
- Payment collection by mode
- End-of-day summary

### Mobile (Shopkeeper)
- Self-service ordering
- Outstanding balance & credit limit visibility
- Order history & invoice tracking
- Payment status

## Design Highlights

- **Company Branding** - Blue accent (Al Noor), Green accent (Falak)
- **Status Indicators** - Color-coded badges for all workflows
- **Exception Flagging** - Red/amber alerts for business rule violations
- **Mobile-First** - Touch-optimized for field roles
- **Consistent Exports** - Excel/PDF on all reports
- **WhatsApp Integration** - Automated customer notifications

## Future Enhancements (Noted in UI)

- Offline mode for mobile users
- Advanced costing methods (FIFO/LIFO)
- Multi-rate tax engine
- Intercompany P&L breakdown
- Advanced analytics & forecasting
- External accounting system integration
