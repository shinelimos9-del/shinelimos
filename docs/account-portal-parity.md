# Account portal parity research (public pages only, no fake accounts)

Date: 2026-12-23

## ING Limo (inglimo.com)
- Header: Reservations, Log In, Web App, Reward; PWA login at pwa.mylimobiz.com/inglimo/#/login; sign-up collects first/last name, email, phone, password, terms/privacy.
- Implied portal: reservations/trips, profile, payments, rewards, installable web app.

## Blacklane (blacklane.com, help.blacklane.com)
- Sign in, business/corporate account, app booking, help center with My rides, payment methods in Account section, invoice/receipt help, notifications, support.
- Help article: add/delete payment method via Account; request invoice via support/help.

## LuxyRide / LUXY (luxyride.com)
- Get the app, corporate travel, PIN verification, chauffeur rating, 24/7 human support, trip tracking/notifications positioning.

## Shine /accounts comparison
Already present: sign in/register, My Rides (upcoming/past/cancelled), invoices, notifications, favorites, payments, profile/PIN, corporate/EA fields, rebook/cancel actions, GPS tracking fields.

Implemented in this PR: account menu cards for My Trips/Profile/Payments/Favorites/Corporate-EA/Notifications/Support, Book/Rebook entry, corporate/EA explainer, support call/email/contact, install-app prompt with iOS/Android instructions.

## Gaps needing credentials/keys/admin
- Authenticated end-to-end test needs a real Shine customer test account (no fake accounts created).
- Push notifications need VAPID/FCM keys and service-worker push subscription backend.
- Saved payment methods need Stripe customer/payment-method setup and keys; do not store raw cards.
- Corporate team invites/approvals need admin policy, email invites, and role enforcement verification.
- Rewards/loyalty (ING-style) needs points rules, ledger, and redemption policy.
- Live GPS verification needs an active trip/driver device sharing location.
