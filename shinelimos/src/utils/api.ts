import axios from 'axios';

const isLocal = (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) || (import.meta.env && import.meta.env.DEV);

export const API_BASE_URL = isLocal
  ? 'http://localhost:60000/api'
  : 'https://blueviolet-owl-255591.hostingersite.com/api';

export const ADMIN_BASE_URL = isLocal
  ? 'http://localhost:60000'
  : 'https://blueviolet-owl-255591.hostingersite.com';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to attach the token
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('adminToken') || localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const initiateBooking = async (tripDetails: any, loyalty?: { code?: string; email?: string }) => {
  const response = await api.post('/bookings', { trip_details: tripDetails, loyalty_code: loyalty?.code, email: loyalty?.email });
  return response.data;
};

// Quote-only: same trip processing + pricing as initiateBooking, but
// creates no Booking row and sends no email. Powers the homepage
// quick quote — visitors see real per-vehicle prices before starting
// a booking. An optional loyalty code + the email the customer booked
// with can be passed: the code only discounts when the email has a
// prior completed booking.
export const getQuote = async (tripDetails: any, loyalty?: { code?: string; email?: string }) => {
  const response = await api.post('/bookings/quote', { trip_details: tripDetails, loyalty_code: loyalty?.code, email: loyalty?.email });
  return response.data;
};

export const finalizeBooking = async (bookingData: any) => {
  const response = await api.post('/bookings', bookingData);
  return response.data;
};

export const requestPayment = async (bookingId: string, instantPay = false, returnTo?: string) => {
  const response = await api.post('/bookings/request-payment', { booking_id: bookingId, instant_pay: instantPay, return_to: returnTo });
  return response.data;
};

export const notifyVehicleArrival = async (bookingId: string, waitingMinutes: number = 0) => {
  const response = await api.post('/admin/notify-vehicle-arrival', { booking_id: bookingId, waiting_minutes: waitingMinutes });
  return response.data;
};

export const startRide = async (bookingId: string) => {
  const response = await api.post('/admin/start-ride', { booking_id: bookingId });
  return response.data;
};

export const sendFinalInvoice = async (bookingId: string, extraOptions: any = {}) => {
  const response = await api.post('/admin/send-final-invoice', { booking_id: bookingId, extra_options: extraOptions });
  return response.data;
};

export const verifyPaymentSession = async (sessionId: string) => {
  const response = await api.get(`/bookings/verify-payment?session_id=${encodeURIComponent(sessionId)}`);
  return response.data;
};

// Admin auth routes use the root backend path (not /api)
export const adminLogin = async (email: string, password: string) => {
  const response = await axios.post(`${ADMIN_BASE_URL}/admin_login`, { email, password }, { withCredentials: true });
  return response.data;
};

export const logoutAdmin = async () => {
  const response = await api.post(`${ADMIN_BASE_URL}/admin_logout`, {}, {
    withCredentials: true
  });
  return response.data;
};

export const sendOtpToAdmin = async (email: string) => {
  const response = await axios.post(`${ADMIN_BASE_URL}/sendOtpTOadmin`, { email }, { withCredentials: true });
  return response.data;
};

export const verifyAdminOtp = async (email: string, otp: string) => {
  const response = await axios.post(`${ADMIN_BASE_URL}/verifyOtp`, { email, otp }, { withCredentials: true });
  return response.data;
};

export const adminForgotPassword = async (email: string, newPassword: string) => {
  const response = await axios.post(`${ADMIN_BASE_URL}/admin_forgatePassword?email=${encodeURIComponent(email)}`, { newPassword }, { withCredentials: true });
  return response.data;
};

export const getVehicles = async () => {
  const response = await api.get('/vehicles');
  return response.data;
};

export const addVehicle = async (formData: FormData) => {
  const response = await api.post('/vehicles', formData, {
    withCredentials: true,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const updateVehicle = async (formData: FormData, id: string) => {
  const response = await api.put(`/vehicles?_id=${encodeURIComponent(id)}`, formData, {
    withCredentials: true,
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

export const deleteVehicle = async (id: string) => {
  const response = await api.delete(`/vehicles/${encodeURIComponent(id)}`, {
    withCredentials: true,
  });
  return response.data;
};

export const getDashboardData = async (params?: { from?: string; to?: string }) => {
  const response = await api.get('/dashboard', { params });
  return response.data;
};

export const getBookingsReport = async (params?: { from?: string; to?: string; vehicle?: string; payment_status?: string; driver?: string; status?: string }) => {
  const response = await api.get('/dashboard/report', { params });
  return response.data;
};

export const exportBookingsCsv = async (params?: { from?: string; to?: string; vehicle?: string; payment_status?: string; driver?: string; status?: string }) => {
  const response = await api.get('/dashboard/export.csv', { params, responseType: 'blob' });
  const url = window.URL.createObjectURL(new Blob([response.data], { type: 'text/csv' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `shine-limos-bookings-${params?.from || 'all'}-to-${params?.to || 'all'}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};

// Drivers (Phase 1: admin-managed; Phase 2: driver portal login below)
export const driverLogin = async (email: string, password: string) => {
  const response = await axios.post(`${ADMIN_BASE_URL}/api/driver/login`, { email, password });
  return response.data;
};

const driverApi = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

driverApi.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('driverToken') || localStorage.getItem('driverToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

export const getDriverTrips = async () => {
  const response = await driverApi.get('/driver/trips');
  return response.data;
};

export const updateDriverTripStatus = async (bookingId: string, status: string) => {
  const response = await driverApi.patch(`/driver/trips/${encodeURIComponent(bookingId)}/status`, { status });
  return response.data;
};

// Customer booking lookup (Phase 2): booking ID + booker email must
// match. Returns trip + assigned driver name/phone only — no prices.
export const getCustomerBooking = async (bookingId: string, email: string) => {
  const response = await axios.get(`${API_BASE_URL}/bookings/customer/${encodeURIComponent(bookingId)}`, { params: { email } });
  return response.data;
};
export const getDrivers = async (activeOnly = false) => {
  const response = await api.get('/drivers', { params: activeOnly ? { active: 'true' } : {} });
  return response.data;
};

export const addDriver = async (driver: any) => {
  const response = await api.post('/drivers', driver);
  return response.data;
};

export const updateDriver = async (id: string, driver: any) => {
  const response = await api.put(`/drivers/${encodeURIComponent(id)}`, driver);
  return response.data;
};

export const deleteDriver = async (id: string) => {
  const response = await api.delete(`/drivers/${encodeURIComponent(id)}`);
  return response.data;
};

export const assignDriver = async (bookingId: string, driverId: string | null) => {
  const response = await api.patch(`/bookings/${encodeURIComponent(bookingId)}/driver`, { driver_id: driverId });
  return response.data;
};

// Admin profile & notifications
export const getAdminProfile = async () => {
  const response = await api.get(`${ADMIN_BASE_URL}/admin/profile`);
  return response.data;
};

export const getNotifications = async () => {
  const response = await api.get(`${ADMIN_BASE_URL}/admin/notifications`);
  return response.data;
};

export const markNotificationsRead = async () => {
  const response = await api.patch(`${ADMIN_BASE_URL}/admin/notifications/read`, {});
  return response.data;
};

// Bookings
export const getAllBookings = async () => {
  const response = await api.get('/bookings');
  return response.data;
};

export const updateBookingStatus = async (id: string, status: string) => {
  const response = await api.patch(`/bookings/${encodeURIComponent(id)}/status`, { status });
  return response.data;
};

// Admin reschedule: change the date and/or time of the SAME booking.
// date is YYYY-MM-DD; startTime is the stored 12h form ("2:30 PM").
export const rescheduleBooking = async (id: string, date: string, startTime: string) => {
  const response = await api.patch(`/bookings/${encodeURIComponent(id)}/schedule`, { date, start_time: startTime });
  return response.data;
};

export const deleteBooking = async (id: string) => {
  const response = await api.delete(`/bookings/${encodeURIComponent(id)}`);
  return response.data;
};

export default api;
