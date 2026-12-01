export type ListingStatus = '판매중' | '예약중' | '거래완료';

export interface Listing {
  id: string;
  title: string;
  price_krw: number;
  is_free: boolean;
  category: string;
  department_tags: string[];
  description: string;
  seller_name: string;
  seller_dept_year: string;
  manner_gpa: number;
  campus_zone: string;
  preferred_spots: string[];
  available_break_only: boolean;
  urgency_badge: string | null;
  likes_count: number;
  status: ListingStatus;
  image_url: string;
  image_urls: string[];
  created_at: string;
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'other' | 'system';
  text: string;
  timestamp: string;
  image_url?: string;
}

export interface ChatThread {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPriceKrw: number;
  listingIsFree: boolean;
  listingImageUrl: string;
  listingStatus: ListingStatus;
  partnerName: string;
  partnerDeptYear: string;
  partnerMannerBadge: string;
  selectedSpot: string;
  matchedBreakTime: string;
  isConfirmed: boolean;
  isLockerRequested: boolean;
  messages: ChatMessage[];
}

export interface UserProfile {
  name: string;
  deptYear: string;
  email: string;
  avatarUrl: string;
  mannerGpa: number;
  punctualityRate: number;
  responseTimeText: string;
  positiveRate: number;
  verifiedMethod: 'webmail' | 'student_id';
}

export type MainTab = 'home' | 'category' | 'create' | 'chat' | 'profile';

export type ActiveScreen =
  | { type: 'onboarding' }
  | { type: 'tabs'; tab: MainTab }
  | { type: 'detail'; listingId: string }
  | { type: 'create' }
  | { type: 'chat_room'; threadId: string };
