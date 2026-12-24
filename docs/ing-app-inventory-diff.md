# ING public flow inventory vs Shine /app (2026-12-24)

Public inspection only: ING Chauffeured Transportation reservations site and public app-store listings. No account created, no reservation submitted, no ING text/assets copied. The native ING app (com.limoanywhere.ingchauffeuredtransportation / iOS 1072139358) returned no US store listing at inspection time, so the live public reservations flow was inventoried.

## ING inventory
- Header: New Reservation, Log in (email, password, remember me, forgot password, register link).
- Step 1 Ride Info: service type (Airport / Hourly / Point-to-Point), pickup date, pickup time, pickup location autocomplete, add stop, drop-off location autocomplete, passengers, luggage, add child seat, Select Vehicle.
- Step 2 Select Vehicle: sort by price, vehicle cards (name, passengers, bags, price info, total, Book Now), pagination.
- Step 3 Final Details: log in or continue as guest (first name, last name, mobile phone, email), register link, ride summary sidebar.
- Create Account: first/last name, email, mobile phone, password + confirm, auto-notifications opt-in, account benefits list, privacy policy.
- Account benefits stated publicly: faster booking with stored details, modify trips, invoices/payment receipts, reporting.

## Shine /app diff
Already present: map + quote sheet, one-way/round-trip/hourly, date/time + return, pickup/drop-off autocomplete with swap and current location, passengers, optional flight, vehicle results with capacity/bags and all-in price, checkout with child seats/luggage/notes/promo, guest + account checkout, sign in/register/forgot/verify, drawer (Account, My Rides, Favorites, Payments, Support, Install app), Accounts sections for rides (upcoming/completed/canceled, repeat, invoice, tracking, change/cancel), favorites, payments/invoices, profile/corporate, notifications, support.
Implemented in this PR: desktop Sign in/Register (My Trips/Sign out when signed in), phone full-screen dark nav with SIGN UP/LOG IN and Shine contact, account menu removed from main site, /app drawer always mounted for instant open with Sign in/Register always clickable and My Rides/Favorites/Payments disabled when signed out, vehicle Sort by price toggle, /accounts ?mode=login|register honoured.
Not implemented (needs admin/backend source decisions): add-stop in /app (main Booking already supports stops; /app quote segment sends stops: [] and stop pricing/admin handling must be confirmed before enabling), explicit Airport/Hourly/Point-to-Point tabs (Shine uses one-way/round-trip/hourly + flight field), register confirm-password/notifications parity, reporting tools.
Shine branding/prices and IAD/DCA/Washington DC service area are unchanged; prices come from the existing quote API.
