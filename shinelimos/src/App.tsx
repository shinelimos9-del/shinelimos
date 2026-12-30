import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Background from "./components/Background";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer"; import { InstallPromptBanner } from "./components/InstallApp";
import ScrollToTop from "./components/ScrollToTop";
import WhatsAppButton from "./components/WhatsAppButton"; import { FunnelAnalytics, StickyQuoteBar } from "./components/ConversionTools";


import { HelmetProvider } from "react-helmet-async";
import React, { Suspense } from "react";
import { Loader2 } from "lucide-react";
import Home from "./pages/Home";
import Booking from "./pages/Booking";
import HourlyChauffeur from "./pages/HourlyChauffeur"; import Christmas from "./pages/Christmas";import OathDay from "./pages/OathDay";

// Code Split Pages — Home and Booking are NOT lazy (item 19): they
// are the ad landing pages, and a lazy chunk + the black PageLoader
// fallback is the black screen + spinner visitors saw for seconds on
// first paint. Every other page stays code-split.
const Accounts = React.lazy(() => import("./pages/Accounts"));
const About = React.lazy(() => import("./pages/About"));
const Fleet = React.lazy(() => import("./pages/Fleet"));
const FleetDetail = React.lazy(() => import("./pages/FleetDetail"));
const Services = React.lazy(() => import("./pages/Services"));
const ServiceDetail = React.lazy(() => import("./pages/ServiceDetail"));
import RegionHub from "./pages/RegionHub";
const Locations = React.lazy(() => import("./pages/Locations"));
const LocationDetail = React.lazy(() => import("./pages/LocationDetail"));
const Contact = React.lazy(() => import("./pages/Contact"));
const PaymentSuccess = React.lazy(() => import("./pages/PaymentSuccess"));
const Terms = React.lazy(() => import("./pages/Terms"));
const Privacy = React.lazy(() => import("./pages/Privacy"));
const CancellationPolicy = React.lazy(() => import("./pages/CancellationPolicy"));
const Faq = React.lazy(() => import("./pages/Faq"));
const Corporate = React.lazy(() => import("./pages/Corporate")); const AppQuote = React.lazy(() => import("./pages/AppQuote")); const Rates = React.lazy(() => import("./pages/Rates"));

const AdminLogin = React.lazy(() => import("./pages/admin/AdminLogin"));
const ForgotPassword = React.lazy(() => import("./pages/admin/ForgotPassword"));
const VerifyOtp = React.lazy(() => import("./pages/admin/VerifyOtp"));
const ResetPassword = React.lazy(() => import("./pages/admin/ResetPassword"));
const AdminLayout = React.lazy(() => import("./layouts/admin/AdminLayout"));
const AdminDashboard = React.lazy(() => import("./pages/admin/AdminDashboard"));
const AdminVehicles = React.lazy(() => import("./pages/admin/AdminVehicles"));
const AdminBookings = React.lazy(() => import("./pages/admin/AdminBookings"));
const AdminNotifications = React.lazy(() => import("./pages/admin/AdminNotifications"));
const AdminDrivers = React.lazy(() => import("./pages/admin/AdminDrivers")); const AdminCustomers = React.lazy(() => import("./pages/admin/AdminCustomers"));
const DriverLogin = React.lazy(() => import("./pages/DriverLogin"));
const DriverTrips = React.lazy(() => import("./pages/DriverTrips"));
const MyBooking = React.lazy(() => import("./pages/MyBooking"));

// Loading Fallback
const PageLoader = () => (
  <div className="flex items-center justify-center min-h-screen bg-black">
    <Loader2 className="w-8 h-8 text-gold animate-spin" />
  </div>
);

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname === "/app" || location.pathname.startsWith("/admin") || location.pathname.startsWith("/driver") || location.pathname === "/forgot-password" || location.pathname === "/verify-otp" || location.pathname === "/reset-password";

  return (
    <>
      <Background />
      {!isAdminRoute && <Navbar />}
      
<FunnelAnalytics />{!isAdminRoute && <StickyQuoteBar />}
      <main className={isAdminRoute ? "" : "relative"}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/fleet" element={<Fleet />} />
            <Route path="/fleet/:slug" element={<FleetDetail />} />
            <Route path="/fleet/executive-sedan-" element={<Navigate to="/fleet" replace />} />
            <Route path="/rates" element={<Rates />} /> <Route path="/corporate" element={<Corporate />} />
            <Route path="/services" element={<Services />} />
            <Route path="/dc-private-tour" element={<Navigate to={`/services/dc-private-tour${location.search}`} replace />} /><Route path="/services/:slug" element={<ServiceDetail />} />
            <Route path="/services/:slug" element={<ServiceDetail />} /><Route path="/locations" element={<Locations />} />
          <Route path="/northern-virginia-black-car-service" element={<RegionHub region="northern-virginia" />} />
          <Route path="/maryland-black-car-service" element={<RegionHub region="maryland" />} />
            <Route path="/locations/:slug" element={<LocationDetail />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/app" element={<AppQuote />} /> <Route path="/booking" element={<Booking />} />
            <Route path="/christmas" element={<Christmas />} /><Route path="/oath-day" element={<OathDay />} /><Route path="/services/hourly-chauffeur-service" element={<HourlyChauffeur/>} />
            <Route path="/new-year" element={<Navigate to="/christmas" replace />} />
            <Route path="/payment-success" element={<PaymentSuccess />} />
            <Route path="/payment-cancelled" element={<div className="text-white text-center py-20">Payment was cancelled. Please contact support if you have any questions.</div>} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/cancellation-policy" element={<CancellationPolicy />} />
            <Route path="/faq" element={<Faq />} />
            
            {/* Customer booking lookup (Phase 2) */}
            <Route path="/accounts" element={<Accounts />} />
 <Route path="/account" element={<Navigate to="/accounts" replace />} />
 <Route path="/my-booking" element={<MyBooking />} />

            {/* Driver Portal Routes (Phase 2) */}
            <Route path="/driver-login" element={<DriverLogin />} />
            <Route path="/driver-trips" element={<DriverTrips />} />

            {/* Admin Auth Routes */}
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-otp" element={<VerifyOtp />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Admin Dashboard Routes */}
            <Route path="/admin-dashboard" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="vehicles" element={<AdminVehicles />} />
              <Route path="bookings" element={<AdminBookings />} />
              <Route path="drivers" element={<AdminDrivers />} /><Route path="customers" element={<AdminCustomers />} />
              <Route path="notifications" element={<AdminNotifications />} />
              <Route path="*" element={<div className="text-white text-center py-20 text-xl font-light">Page under construction</div>} />
            </Route>

            <Route path="*" element={<Home />} />
          </Routes>
        </Suspense>
      </main>

      {!isAdminRoute && <Footer />} {!isAdminRoute && <InstallPromptBanner />}
      {!isAdminRoute && <WhatsAppButton />}
    </>
  );
}

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <ScrollToTop />
        <AppContent />
      </BrowserRouter>
    </HelmetProvider>
  );
}
