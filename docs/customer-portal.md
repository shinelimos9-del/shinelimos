# Customer portal architecture (shinelimos.com/accounts)

Existing Mongo bookings/admin, pricing, Stripe, email and PWA reused. No second system. /account redirects to /accounts.

Phase 1: registration/login/recovery, scrypt passwords, hashed session tokens in httpOnly cookie, verified-email linking of previous reservations, guest checkout unchanged, signed-in bookings linked by customer_id, dashboard upcoming/completed/canceled, repeat booking, favorites, passengers, profile/corporate/EA, invoice/payment status, Stripe saved cards via Customer/SetupIntent/Billing Portal when keys configured (never store card numbers; otherwise secure add during booking), change/cancel requests for admin approval, chauffeur name/phone when assigned, top-right menu.

Isolation: only linked customer_id or verified-email trips; payload excludes margins/driver billing.

Later phases: live tracking/notifications, admin queue/EA permissions, corporate invoice PDFs, Stripe Elements in portal, loyalty/discounts. Pricing/discounts/payment approval/driver assignment remain existing flows.

Phase 2: invoice PDF download, deposits/balances on invoice, notifications + PWA push subscription storage (VAPID required to send), driver live GPS only when driver opt-in flag set, corporate authorized employees with owner/admin/ea/member roles, RBAC checks, audit log for invoice/corporate actions. Backups: enable MongoDB Atlas automated backups/PITR and test restore quarterly (ops setting, not code).
