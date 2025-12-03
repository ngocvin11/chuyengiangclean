
export enum ServiceType {
  SOFA = 'SOFA',
  MATTRESS = 'MATTRESS',
  CURTAIN = 'CURTAIN',
  CARPET = 'CARPET',
  SHOE = 'SHOE',
  BEDDING = 'BEDDING',
  FULL_HOUSE = 'FULL_HOUSE',
  CAR_SEAT = 'CAR_SEAT'
}

export interface PricingPackage {
  id: string;
  name: string;
  price: number;
  description?: string;
  isPopular?: boolean;
}

export interface ServiceItem {
  id: string;
  type: ServiceType;
  name: string;
  description: string;
  priceStart: number;
  image: string;
  icon: string;
  packages: PricingPackage[];
  rating?: number;
  ratingCount?: number;
  duration?: string;
}

export interface AIAction {
  type: 'NAVIGATE' | 'BOOK_SERVICE' | 'CALL_HOTLINE';
  payload: any;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  action?: AIAction;
}

export interface Booking {
  id: string;
  serviceId: string;
  date: string;
  time: string;
  address: string;
  status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED';
}

export enum ViewState {
  HOME = 'HOME',
  CHAT = 'CHAT',
  BOOKING = 'BOOKING',
  TRACKING = 'TRACKING',
  PROFILE = 'PROFILE',
  SERVICE_DETAIL = 'SERVICE_DETAIL'
}