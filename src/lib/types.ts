export type LoginProvider = "Google" | "Apple" | "Twitch";
export type Gender = "Male" | "Female" | "------";
export type PayoutStatus = "Pending" | "Processing" | "Completes";
export type VerificationStatus = "Pending" | "Completes";
export type StoreItemType = "avatar" | "badge" | "roomDecor";
export type PaymentMethod = "stripe" | "paypal" | "venmo";

export interface FirestoreDoc {
  id: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface AppUser extends FirestoreDoc {
  name: string;
  avatarUrl?: string;
  login: LoginProvider;
  device: string;
  country: string;
  coins: number;
  revenue: number;
  gender: Gender;
  verified: boolean;
  isAdmin?: boolean;
  following?: number;
  followers?: number;
  likes?: number;
  level?: number;
  age?: number;
  restriction?: string;
}

export interface MusicTrack extends FirestoreDoc {
  title: string;
  singer: string;
  category: string;
  duration?: string;
  thumbnailUrl?: string;
  audioUrl?: string;
}

export interface VideoItem extends FirestoreDoc {
  userId: string;
  userName?: string;
  userAvatarUrl?: string;
  description: string;
  thumbnailUrl?: string;
  videoUrl?: string;
  shares: number;
  comments: number;
  likes: number;
  reward: number;
}

export interface PostItem extends FirestoreDoc {
  userId: string;
  userName?: string;
  userAvatarUrl?: string;
  description: string;
  imageUrl?: string;
  tags: string[];
  shares: number;
  comments: number;
  likes: number;
  reward: number;
}

export interface GiftItem extends FirestoreDoc {
  name: string;
  category: string;
  coins: number;
  imageUrl?: string;
  svgaUrl?: string;
  audioUrl?: string;
}

export interface StoreItem extends FirestoreDoc {
  type: StoreItemType;
  name: string;
  coins: number;
  imageUrl?: string;
}

export interface Announcement extends FirestoreDoc {
  title: string;
  description: string;
  imageUrl?: string;
  views: number;
}

export interface VerificationRequest extends FirestoreDoc {
  userId: string;
  username: string;
  name: string;
  address: string;
  faceImageUrl?: string;
  documentImageUrl?: string;
  status: VerificationStatus;
}

export interface LiveSession extends FirestoreDoc {
  userId: string;
  username: string;
  country: string;
  roomTitle: string;
  hashtag: string;
  coins: number;
  type: string;
  views: number;
  language: string;
  thumbnailUrl?: string;
  streamUrl?: string;
  restriction?: string;
  status: "live" | "ended";
}

export interface GameCategory extends FirestoreDoc {
  name: string;
  category: string;
  imageUrl?: string;
}

export interface Payout extends FirestoreDoc {
  userId: string;
  userAvatarUrl?: string;
  country: string;
  method: PaymentMethod;
  objectId: string;
  amount: number;
  status: PayoutStatus;
}

export interface Payment extends FirestoreDoc {
  userId: string;
  userAvatarUrl?: string;
  country: string;
  method: PaymentMethod;
  objectId: string;
  amount: number;
}

export interface UserPost extends FirestoreDoc {
  userId: string;
  authorName: string;
  authorAvatarUrl?: string;
  location?: string;
  body: string;
  imageUrl?: string;
}

export interface UserVideo extends FirestoreDoc {
  userId: string;
  thumbnailUrl?: string;
  playCount: number;
  likes: number;
}

export interface AppSettings {
  appActive: boolean;
  privacyPolicyUrl: string;
  privacyPolicyText: string;
  coinRate: string;
  redeemMin: number;
  redeemMax: number;
  appPaymentGateways: string[];
  websitePaymentGateways: string[];
  zegocloudAppId: string;
  zegocloudAppSign: string;
  stripePublishableKey: string;
  stripeSecretKey: string;
  paypalClientId: string;
  paypalSecretKey: string;
  venmoClientId: string;
  venmoSecretKey: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalEarnings: number;
  totalWithdrawals: number;
  todaysRegistration: number;
  verificationRequests: number;
  totalReports: number;
  totalVerifiedUsers: number;
  totalMusic: number;
  totalMessages: number;
  totalVideos: number;
  totalLiveUsers: number;
  subscribers: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  appActive: true,
  privacyPolicyUrl: "",
  privacyPolicyText: "",
  coinRate: "0.0106 Dollar",
  redeemMin: 800,
  redeemMax: 100000,
  appPaymentGateways: ["Paypal", "Venmo", "Stripe"],
  websitePaymentGateways: ["Paypal", "Venmo", "Stripe"],
  zegocloudAppId: "",
  zegocloudAppSign: "",
  stripePublishableKey: "",
  stripeSecretKey: "",
  paypalClientId: "",
  paypalSecretKey: "",
  venmoClientId: "",
  venmoSecretKey: "",
};
