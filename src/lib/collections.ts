export const COLLECTIONS = {
  users: "users",
  admins: "admins",
  music: "music",
  videos: "videos",
  posts: "posts",
  gifts: "gifts",
  storeItems: "storeItems",
  announcements: "announcements",
  verificationRequests: "verificationRequests",
  liveSessions: "liveSessions",
  games: "games",
  payouts: "payouts",
  payments: "payments",
  settings: "settings",
} as const;

export const SETTINGS_DOC_ID = "app";

export const userVideosPath = (userId: string) => `${COLLECTIONS.users}/${userId}/videos`;
export const userPostsPath = (userId: string) => `${COLLECTIONS.users}/${userId}/posts`;
