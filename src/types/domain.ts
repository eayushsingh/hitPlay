export type UserRole = "user" | "moderator" | "admin";
export type MembershipTier = "free" | "plus" | "pro";
export type MusicPlatform = "youtube" | "spotify" | "apple_music" | "other";
export type PlaylistSortOption =
  | "newest"
  | "oldest"
  | "az"
  | "za"
  | "favorites"
  | "recent_opened";

export type TrackOrderMode = "bottom_to_top" | "top_to_bottom";

export interface PlaylistTrack {
  id: string;
  videoId: string;
  title: string;
  channelName?: string;
  duration?: string;
  thumbnailUrl: string;
  youtubePosition: number;
  url: string;
}

export interface SocialLinks {
  instagram?: string;
  x?: string;
  youtube?: string;
  website?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  passwordHash: string;
  username: string;
  displayName: string;
  avatarUrl?: string;
  bio: string;
  location?: string;
  socialLinks: SocialLinks;
  isPublic: boolean;
  role: UserRole;
  tier: MembershipTier;
  referralCode: string;
  referredBy?: string;
  emailVerified: boolean;
  isSuspended: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PublicProfile = Omit<UserProfile, "passwordHash" | "email">;

export interface Category {
  slug: string;
  name: string;
  description: string;
  accentColor: string;
  sortOrder: number;
  isActive: boolean;
}

export interface Playlist {
  id: string;
  userId: string;
  slug: string;
  platform: MusicPlatform;
  externalId: string;
  externalUrl: string;
  title: string;
  description: string;
  categorySlug: string;
  tags: string[];
  coverUrl?: string;
  coverGradient: string;
  isPublic: boolean;
  isFeatured: boolean;
  sortPosition: number;
  openCount: number;
  shareCount: number;
  lastOpenedAt?: string;
  trackOrder?: TrackOrderMode;
  tracks?: PlaylistTrack[];
  lastSyncedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Collection {
  id: string;
  userId: string;
  slug: string;
  name: string;
  description: string;
  coverUrl?: string;
  coverGradient: string;
  isPublic: boolean;
  isCarMode: boolean;
  isFeatured: boolean;
  isCollaborative: boolean;
  playlistIds: string[];
  collaboratorIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Favorite {
  userId: string;
  playlistId: string;
  createdAt: string;
}

export interface Follow {
  followerId: string;
  followingId: string;
  createdAt: string;
}

export interface Referral {
  id: string;
  referrerId: string;
  referredUserId: string;
  status: "pending" | "qualified" | "rewarded" | "rejected";
  rewardDays: number;
  createdAt: string;
}

export interface Subscription {
  id: string;
  userId: string;
  tier: MembershipTier;
  billingCycle: "monthly" | "yearly";
  status: "active" | "past_due" | "cancelled" | "expired";
  provider: "razorpay" | "demo";
  providerSubscriptionId?: string;
  currentPeriodStart: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  userId: string;
  subscriptionId?: string;
  provider: "razorpay" | "demo";
  providerOrderId?: string;
  providerPaymentId?: string;
  amountInr: number;
  currency: "INR";
  status: "created" | "captured" | "failed" | "refunded";
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId?: string;
  targetType: "playlist" | "collection" | "profile";
  targetId: string;
  reason: "spam" | "inappropriate" | "copyright" | "impersonation";
  details: string;
  status: "open" | "reviewing" | "resolved" | "dismissed";
  reviewedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsEvent {
  id: string;
  userId?: string;
  eventType:
    | "signup"
    | "login"
    | "playlist_added"
    | "playlist_opened"
    | "playlist_shared"
    | "collection_created"
    | "user_followed"
    | "subscription_started"
    | "subscription_cancelled"
    | "referral_conversion";
  metadata: Record<string, string | number | boolean>;
  createdAt: string;
}

export interface AdminSettings {
  pricing: {
    plusMonthlyInr: number;
    plusYearlyInr: number;
    proMonthlyInr: number;
    proYearlyInr: number;
    freePlaylistLimit: number;
  };
  referrals: {
    enabled: boolean;
    rewardDays: number;
    maxRewardsPerUser: number;
  };
  ads: {
    sponsorshipsEnabled: boolean;
    disclosureText: string;
  };
}

export interface EditorialGuide {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  categorySlug: string;
  readTimeMinutes: number;
  isPublished: boolean;
  createdAt: string;
}

export interface HitrideDatabase {
  users: UserProfile[];
  categories: Category[];
  playlists: Playlist[];
  collections: Collection[];
  favorites: Favorite[];
  follows: Follow[];
  referrals: Referral[];
  subscriptions: Subscription[];
  payments: PaymentRecord[];
  reports: Report[];
  analytics: AnalyticsEvent[];
  adminSettings: AdminSettings;
  guides: EditorialGuide[];
}
