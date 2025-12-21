// ... existing types ...

export interface Activity {
  id: number;
  name: string;
}

export interface CashfreeOrderRequest {
  internalBookingId: string;
  amount: number;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  returnUrl: string;
  notifyUrl: string;
}

export interface CashfreeOrderResponse {
  orderId: string;
  paymentSessionId: string;
  orderStatus: string;
  message?: string;
}

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  UserTabs: undefined;
  AdminTabs: undefined;
  ManagerTabs: undefined;
  ServiceDetail: { serviceId: number };
  BookingSummary: { bookingId: string };
  PaymentSelection: { bookingRequest: BookingRequest; totalAmount: number; bookingResponse: BookingResponse };
  CategoryServices: { activityId: number; activityName: string; city: string };
};

export interface User {
  id: number;
  phone: string;
  role: 'ROLE_USER' | 'ROLE_ADMIN' | 'ROLE_MANAGER';
  token: string;
  name?: string;
  email?: string;
  isNewUser?: boolean;
  // Admin specific fields
  businessName?: string;
  businessAddress?: string;
  enabled?: boolean;
  createdAt?: string;
}

export interface Service {
  id: number;
  name: string;
  location: string;
  rating: number;
  image: string;
  availability?: boolean;
  images?: string[];
  description?: string;
  serviceType?: string;
  contactNumber?: string;
  openingTime?: string;
  closingTime?: string;
  price?: number;
  latitude?: number;
  longitude?: number;
  activities?: string[];
}

export interface TimeSlot {
  id: number;
  startTime: string;
  endTime: string;
  price: number;
  isAvailable: boolean;
  isBooked?: boolean;
  isPast?: boolean; // Add isPast to distinguish past slots from booked slots
  slotId?: number; // Add slotId for mapping with availability API
}

export interface SlotAvailability {
  slotId: number;
  available: boolean;
  price: number;
}

export interface BookingRequest {
  serviceId: number;
  slotIds: number[];
  bookingDate: string;
}

export interface BookingSlot {
  slotId: number;
  startTime: string;
  endTime: string;
  price: number;
}

export interface BookingResponse {
  id: number;
  reference: string;
  amount: number;
  status: string;
  serviceName: string;
  slotTime: string;
  slots: BookingSlot[];
  bookingDate: string;
  createdAt: string;
}

export interface Booking {
  id: number;
  user: {
    name: string;
    phone: string;
    phone_number?: string;
  };
  reference: string;
  amount: number;
  status: 'CONFIRMED' | 'CANCELLED' | 'PENDING' | 'COMPLETED';
  serviceName: string;
  slotTime: string;
  slots: Array<{
    slotId: number;
    startTime: string;
    endTime: string;
    price: number;
  }>;
  bookingDate: string;
  createdAt: string;
  // Backwards compatibility fields
  serviceId?: number;
  date?: string;
  totalAmount?: number;
  playerName?: string;
  phone?: string;
}

export interface DashboardStats {
  totalBookings: number;
  totalRevenue: number;
  activeServices: number;
  todayBookings: number;
}

// New Service Creation Flow Types
export interface ServiceDetails {
  name: string;
  location: string;
  description: string;
  contactNumber?: string;
}

export interface ServiceCreationResponse {
  id: number;
  name: string;
  location: string;
  description: string;
  contactNumber?: string;
  images: string[];
  slots: any[];
}

export interface SlotConfig {
  slotId: number;
  startTime: string;
  endTime: string;
  price?: number;
  enabled: boolean;
}

export interface SlotUpdate {
  slotId: number;
  price?: number;
  enabled: boolean;
  priceChanged: boolean;
  enabledChanged: boolean;
}

export interface CreateAdminPayload {
  phone: string;
  email: string;
  name: string;
  businessName: string;
  businessAddress: string;
  city: string;
}

export interface AdminResponse {
  id: number;
  phone: string;
  email: string;
  name: string;
  role: 'ROLE_ADMIN';
  enabled: boolean;
  createdAt: string;
  businessName: string;
  businessAddress: string;
  city?: string;
}

export interface ManagerServiceResponse {
  id: number;
  name: string;
  location: string;
  createdBy: number;
  createdByName: string;
}

export interface PageResponse<T> {
  content: T[];
  pageNo: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}
