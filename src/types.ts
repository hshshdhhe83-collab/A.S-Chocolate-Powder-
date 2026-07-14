export interface Review {
  id: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface WeightOption {
  weight: string; // e.g., "100g", "250g", "500g", "1kg"
  price: number;
  stock: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  longDescription?: string;
  images: string[];
  category: string;
  price: number; // Base price for the smallest weight
  weights: WeightOption[];
  rating: number;
  reviews: Review[];
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  featured?: boolean;
  ingredients?: string[];
  usageDirections?: string[];
}

export interface CustomerDetails {
  name: string;
  mobile: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface CartItem {
  productId: string;
  selectedWeight: string;
  quantity: number;
  price: number;
}

export interface CartItemDetails {
  productId: string;
  productName: string;
  productImage: string;
  selectedWeight: string;
  quantity: number;
  price: number;
  totalPrice: number;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minOrderValue?: number;
}

export interface Order {
  id: string;
  customer: CustomerDetails;
  items: CartItemDetails[];
  subtotal: number;
  gst: number;
  shipping: number;
  discount: number;
  total: number;
  paymentMethod: 'COD' | 'UPI';
  paymentStatus: 'Pending' | 'Paid' | 'Failed' | 'Refunded' | 'Cancelled';
  orderStatus: 'Pending' | 'Confirmed' | 'Shipped' | 'Delivered' | 'Cancelled';
  createdAt: string;
  estimatedDelivery: string;
  couponCode?: string;
}

export interface AdminUser {
  username: string;
  role: 'admin';
}
