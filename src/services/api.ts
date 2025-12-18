import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE_URL } from '../constants/config';
import { CreateAdminPayload, AdminResponse, ManagerServiceResponse, BookingRequest, BookingResponse } from '../types';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  sendOTP: (phone: string) => Promise.resolve({ data: {} }),
  verifyOTP: (phone: string, otp: string) => Promise.resolve({ data: {} }),
};

// User APIs
export const userAPI = {
  setName: (name: string) => Promise.resolve({ data: {} }),
};

// Service APIs
export const serviceAPI = {
  getAllServices: () => Promise.resolve({ data: [] }),
  getServiceById: (id: number) => Promise.resolve({ data: {} }),
  getAvailableSlots: (serviceId: number, date: string) => Promise.resolve({ data: [] }),
  getSlotAvailability: (serviceId: number, date: string) => Promise.resolve({ data: [] }),
  getLowestPrice: (serviceId: number) => Promise.resolve({ data: 0 }),
  searchByAvailability: (data: { date: string; slotId: number; city: string }) => Promise.resolve({ data: [] }),
  detectCity: (data: { latitude: number; longitude: number }) => Promise.resolve({ data: {} }),
  getServicesByLocation: (data: { latitude: number; longitude: number }) => Promise.resolve({ data: [] }),
  getCities: () => Promise.resolve({ data: [] }),
  getServicesByCity: (city: string) => Promise.resolve({ data: [] }),
  getSlotStatus: (serviceId: number, date: string) => Promise.resolve({ data: {} }),
};

// Booking APIs
export const bookingAPI = {
  createBooking: (data: BookingRequest) => Promise.resolve({ data: {} }),
  getUserBookings: () => Promise.resolve({ data: [] }),
  cancelBooking: (id: number) => Promise.resolve({ data: {} }),
};

// Admin APIs
export const adminAPI = {
  getDashboardStats: () => Promise.resolve({ data: {} } as any),
  getAllBookings: () => Promise.resolve({ data: [] } as any),
  createService: (data: any) => Promise.resolve({ data: {} } as any),
  updateService: (id: number, data: any) => Promise.resolve({ data: {} } as any),
  deleteService: (id: number) => Promise.resolve({ data: {} } as any),
  updateSlotPricing: (data: any) => Promise.resolve({ data: {} } as any),

  // Get services for specific admin
  getAdminServices: (userId: number) => Promise.resolve({ data: [] } as any),

  // Get bookings for a specific service
  getServiceBookings: async (serviceId: number, date?: string) => Promise.resolve({ data: { bookings: [] } } as any),

  // New Service Creation Flow APIs
  createServiceDetails: (data: { name: string; location: string; description: string; contactNumber?: string }) => Promise.resolve({ data: {} } as any),
  updateServiceDetails: (serviceId: number, data: { name: string; location: string; description: string; contactNumber?: string }) => Promise.resolve({ data: {} } as any),
  getServiceSlots: (serviceId: number) => Promise.resolve({ data: { slots: [] } } as any),
  uploadServiceImages: (serviceId: number, formData: FormData) => Promise.resolve({ data: {} } as any),
  deleteServiceImages: (serviceId: number, imageUrls: string[]) => Promise.resolve({ data: {} } as any),
  updateSlotPrice: (serviceId: number, slotId: number, price: number) => Promise.resolve({ data: {} } as any),
  enableSlot: (serviceId: number, slotId: number) => Promise.resolve({ data: {} } as any),
  disableSlot: (serviceId: number, slotId: number) => Promise.resolve({ data: {} } as any),
  setServiceAvailable: (serviceId: number) => Promise.resolve({ data: {} } as any),
  setServiceNotAvailable: (serviceId: number) => Promise.resolve({ data: {} } as any),
  getServiceAvailability: (serviceId: number) => Promise.resolve({ data: {} } as any),

  // Manual Booking by Admin
  createManualBooking: (data: { serviceId: number; slotIds: number[]; bookingDate: string }) => Promise.resolve({ data: {} } as any),

  // Disable Slot for a Date (One-off)
  disableSlotForDate: (data: { serviceId: number; slotId: number; date: string; reason: string }) => Promise.resolve({ data: {} } as any),

  getDisabledSlotsForDate: (serviceId: number, date: string) => Promise.resolve({ data: [] } as any),
};

// Manager APIs
export const managerAPI = {
  createAdmin: async (data: CreateAdminPayload) => { return Promise.resolve({ data: {} }); },

  getAllAdmins: async () => { return Promise.resolve({ data: [] }); },

  deleteAdmin: async (adminId: number) => { return Promise.resolve({ data: {} }); },

  getAllServicesManager: async () => { return Promise.resolve({ data: [] }); },

  getAdminServices: async (adminProfileId: number) => { return Promise.resolve({ data: [] }); },

  getServiceBookings: async (serviceId: number, date?: string) => { return Promise.resolve({ data: [] }); },

  getServiceRevenue: async (serviceId: number, date: string) => { return Promise.resolve({ data: {} }); },

  createAdminServiceManager: async (adminId: number, data: any) => { return Promise.resolve({ data: {} }); },
};

// Export combined API object for convenience
export { api };
export default {
  ...api,
  ...managerAPI,
  auth: authAPI,
  user: userAPI,
  service: serviceAPI,
  booking: bookingAPI,
  admin: adminAPI,
  manager: managerAPI,
};
