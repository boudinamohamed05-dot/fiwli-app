
export type Multilingual = {
  ar: string;
  fr: string;
};

export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';
export type UserRole = 'artisan' | 'admin';
export type SubscriptionPlan = 'free' | 'pro' | 'elite';
export type ReviewStatus = 'published' | 'hidden' | 'flagged';

export interface Artisan {
  id: string;
  fullName: string;
  phone: string;
  password?: string;
  city: string;
  serviceType: string;
  description: Multilingual;
  imageUrl: string;
  avgRating: number;
  reviewCount: number;
  verificationStatus: VerificationStatus;
  verificationDocs?: string[];
  isOnline?: boolean;
  lastActive?: string;
  role?: UserRole;
  isBanned?: boolean;
  portfolio?: string[];
  // Monetization fields
  subscriptionPlan?: SubscriptionPlan;
  isFeatured?: boolean;
  expiryDate?: string;
  createdAt?: string;
  weeklyViews?: number;
}

export interface Review {
  id: string;
  artisanId: string;
  artisanName: string;
  authorName: string;
  rating: number;
  comment: string;
  createdAt: string;
  status?: ReviewStatus;
}

export interface ModerationLog {
  id: string;
  timestamp: string;
  action: string;
  targetType: 'review' | 'image' | 'artisan' | 'plan';
  targetId: string;
  details: string;
}

export interface PlatformAnalytics {
  visitors: {
    total: number;
    today: number;
    weeklyTrend: number[];
  };
  demand: {
    serviceName: string;
    count: number;
    trend: number[]; 
  }[];
  regions: {
    cityName: string;
    artisanCount: number;
    demandLevel: 'low' | 'medium' | 'high';
  }[];
  monetization: {
    monthlyRevenue: number;
    activeSubscriptions: number;
    conversionRate: number;
    planDistribution: {
      free: number;
      pro: number;
      elite: number;
    };
    revenuePerPlan: {
      free: number;
      pro: number;
      elite: number;
    };
  };
}

export interface ServiceType {
  id: string;
  name: Multilingual;
  icon: string;
  imageUrl: string;
}

export interface City {
  id: string;
  name: Multilingual;
}

export type StaticPageSlug = 'terms' | 'privacy' | 'help' | 'contact' | 'about';
