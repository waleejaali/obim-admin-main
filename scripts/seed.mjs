// Seeds empty Firestore collections with realistic dummy data.
// Usage: node scripts/seed.mjs
// Idempotent: a collection is only seeded when it is currently empty.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { initializeApp } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  addDoc,
  serverTimestamp,
} from "firebase/firestore";

const __dirname = dirname(fileURLToPath(import.meta.url));

// --- Load .env (VITE_FIREBASE_* keys) ---
const env = Object.fromEntries(
  readFileSync(resolve(__dirname, "../.env"), "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith("#"))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i), l.slice(i + 1)];
    }),
);

const app = initializeApp({
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
});
const db = getFirestore(app);

const avatar = (n) => `https://i.pravatar.cc/300?img=${n}`;
const pic = (seed) => `https://picsum.photos/seed/${seed}/500/600`;
const ts = () => serverTimestamp();

// --- Real-looking users (fixed ids so other docs can reference them) ---
const USERS = [
  {
    id: "usr_aria_bennett",
    name: "Aria Bennett",
    avatarUrl: avatar(5),
    login: "Google",
    device: "iPhone 15 Pro",
    country: "US",
    coins: 152000,
    revenue: 4820,
    gender: "Female",
    verified: true,
    isAdmin: true,
    following: 412,
    followers: 50300,
    likes: 101200,
    level: 8,
    age: 24,
  },
  {
    id: "usr_marcus_reed",
    name: "Marcus Reed",
    avatarUrl: avatar(12),
    login: "Apple",
    device: "Pixel 8",
    country: "GB",
    coins: 89000,
    revenue: 2140,
    gender: "Male",
    verified: true,
    following: 230,
    followers: 18700,
    likes: 44300,
    level: 5,
    age: 29,
  },
  {
    id: "usr_sofia_alvarez",
    name: "Sofia Alvarez",
    avatarUrl: avatar(45),
    login: "Twitch",
    device: "Samsung S24",
    country: "BR",
    coins: 23400,
    revenue: 760,
    gender: "Female",
    verified: false,
    following: 980,
    followers: 9200,
    likes: 15600,
    level: 3,
    age: 22,
  },
  {
    id: "usr_liam_oconnor",
    name: "Liam O'Connor",
    avatarUrl: avatar(33),
    login: "Google",
    device: "iPhone 14",
    country: "CA",
    coins: 47800,
    revenue: 1320,
    gender: "Male",
    verified: true,
    following: 145,
    followers: 27400,
    likes: 63800,
    level: 6,
    age: 31,
  },
  {
    id: "usr_priya_nair",
    name: "Priya Nair",
    avatarUrl: avatar(48),
    login: "Apple",
    device: "OnePlus 12",
    country: "IN",
    coins: 65200,
    revenue: 1890,
    gender: "Female",
    verified: true,
    following: 320,
    followers: 33100,
    likes: 71500,
    level: 7,
    age: 26,
  },
];

async function isEmpty(path) {
  const snap = await getDocs(collection(db, path));
  return snap.empty;
}

async function seedCollection(path, rows, { idField } = {}) {
  if (!(await isEmpty(path))) {
    console.log(`• ${path} — already has data, skipped`);
    return;
  }
  for (const row of rows) {
    const data = { ...row, createdAt: ts(), updatedAt: ts() };
    if (idField && row[idField]) {
      const { [idField]: _omit, ...rest } = data;
      await setDoc(doc(db, path, row[idField]), rest);
    } else {
      await addDoc(collection(db, path), data);
    }
  }
  console.log(`✓ ${path} — seeded ${rows.length} docs`);
}

async function main() {
  // Users (fixed ids)
  if (await isEmpty("users")) {
    for (const u of USERS) {
      const { id, ...rest } = u;
      await setDoc(doc(db, "users", id), { ...rest, createdAt: ts(), updatedAt: ts() });
    }
    console.log(`✓ users — seeded ${USERS.length} docs`);
  } else {
    console.log("• users — already has data, skipped");
  }

  const [aria, marcus, sofia, liam, priya] = USERS;
  const ref = (u) => ({ userId: u.id, userName: u.name, userAvatarUrl: u.avatarUrl });

  // Per-user videos & posts subcollections (drive the User Detail tabs)
  for (const u of USERS.slice(0, 3)) {
    await seedCollection(`users/${u.id}/videos`, [
      { userId: u.id, thumbnailUrl: pic(`${u.id}-v1`), playCount: 1500, likes: 105 },
      { userId: u.id, thumbnailUrl: pic(`${u.id}-v2`), playCount: 8200, likes: 640 },
      { userId: u.id, thumbnailUrl: pic(`${u.id}-v3`), playCount: 430, likes: 38 },
    ]);
    await seedCollection(`users/${u.id}/posts`, [
      {
        userId: u.id,
        authorName: u.name,
        authorAvatarUrl: u.avatarUrl,
        location: "New York, USA",
        body: "Had an amazing live session tonight — thank you all for the gifts! 💜",
        imageUrl: pic(`${u.id}-p1`),
      },
      {
        userId: u.id,
        authorName: u.name,
        authorAvatarUrl: u.avatarUrl,
        location: "Los Angeles, USA",
        body: "New content dropping this weekend. Stay tuned! #live",
        imageUrl: pic(`${u.id}-p2`),
      },
    ]);
  }

  // Music
  await seedCollection("music", [
    { title: "Midnight Drive", singer: "The Weeknd", category: "Pop", duration: "3:42", thumbnailUrl: pic("music1") },
    { title: "Golden Hour", singer: "JVKE", category: "Pop", duration: "3:29", thumbnailUrl: pic("music2") },
    { title: "Levitating", singer: "Dua Lipa", category: "Dance", duration: "3:23", thumbnailUrl: pic("music3") },
  ]);

  // Videos (top-level feed)
  await seedCollection("videos", [
    { ...ref(aria), description: "Behind the scenes of tonight's stream", thumbnailUrl: pic("vid1"), shares: 120, comments: 84, likes: 1500, reward: 320 },
    { ...ref(marcus), description: "Gaming highlights compilation", thumbnailUrl: pic("vid2"), shares: 64, comments: 42, likes: 880, reward: 150 },
    { ...ref(priya), description: "Dance cover — trending track", thumbnailUrl: pic("vid3"), shares: 210, comments: 156, likes: 4300, reward: 540 },
  ]);

  // Posts (top-level feed)
  await seedCollection("posts", [
    { ...ref(aria), description: "Thank you for 50k followers! 🎉", imageUrl: pic("post1"), tags: ["milestone", "thankyou"], shares: 90, comments: 120, likes: 3200, reward: 210 },
    { ...ref(liam), description: "Weekend vibes ✨", imageUrl: pic("post2"), tags: ["lifestyle"], shares: 30, comments: 28, likes: 760, reward: 80 },
    { ...ref(sofia), description: "New makeup look, what do you think?", imageUrl: pic("post3"), tags: ["beauty", "tutorial"], shares: 45, comments: 67, likes: 1100, reward: 95 },
  ]);

  // Gifts
  await seedCollection("gifts", [
    { name: "Rose", category: "Romance", coins: 10, imageUrl: pic("gift1") },
    { name: "Sports Car", category: "Luxury", coins: 5000, imageUrl: pic("gift2") },
    { name: "Crown", category: "Premium", coins: 2500, imageUrl: pic("gift3") },
  ]);

  // Store items (avatar / badge / roomDecor)
  await seedCollection("storeItems", [
    { type: "avatar", name: "Neon Phoenix", coins: 1200, imageUrl: pic("store-a1") },
    { type: "avatar", name: "Galaxy Wolf", coins: 1500, imageUrl: pic("store-a2") },
    { type: "badge", name: "Verified Gold", coins: 800, imageUrl: pic("store-b1") },
    { type: "badge", name: "Top Streamer", coins: 1000, imageUrl: pic("store-b2") },
    { type: "roomDecor", name: "Aurora Backdrop", coins: 2000, imageUrl: pic("store-r1") },
    { type: "roomDecor", name: "Velvet Lounge", coins: 1800, imageUrl: pic("store-r2") },
  ]);

  // Announcements
  await seedCollection("announcements", [
    { title: "New Payout System Live", description: "Faster withdrawals are now available for all verified creators.", imageUrl: pic("ann1"), views: 12400 },
    { title: "Summer Gifting Event", description: "Earn 2x rewards on all gifts sent this week.", imageUrl: pic("ann2"), views: 8700 },
    { title: "Community Guidelines Update", description: "Please review our updated community guidelines.", imageUrl: pic("ann3"), views: 5300 },
  ]);

  // Verification requests
  await seedCollection("verificationRequests", [
    { userId: sofia.id, username: "sofia_alvarez", name: "Sofia Alvarez", address: "Av. Paulista 1000, São Paulo, BR", faceImageUrl: avatar(45), documentImageUrl: pic("ver1"), status: "Pending" },
    { userId: marcus.id, username: "marcus_reed", name: "Marcus Reed", address: "221B Baker Street, London, GB", faceImageUrl: avatar(12), documentImageUrl: pic("ver2"), status: "Pending" },
    { userId: liam.id, username: "liam_oconnor", name: "Liam O'Connor", address: "55 King St W, Toronto, CA", faceImageUrl: avatar(33), documentImageUrl: pic("ver3"), status: "Completes" },
  ]);

  // Live sessions
  await seedCollection("liveSessions", [
    { userId: aria.id, username: "aria_bennett", country: "US", roomTitle: "Late Night Q&A 💜", hashtag: "#chill", coins: 8400, type: "Talk", views: 1240, language: "English", thumbnailUrl: pic("live1"), status: "live" },
    { userId: priya.id, username: "priya_nair", country: "IN", roomTitle: "Bollywood Dance Party", hashtag: "#dance", coins: 15200, type: "Dance", views: 3100, language: "Hindi", thumbnailUrl: pic("live2"), status: "live" },
    { userId: marcus.id, username: "marcus_reed", country: "GB", roomTitle: "Ranked Grind", hashtag: "#gaming", coins: 4300, type: "Gaming", views: 870, language: "English", thumbnailUrl: pic("live3"), status: "ended" },
  ]);

  // Games
  await seedCollection("games", [
    { name: "Lucky Spin", category: "Casino", imageUrl: pic("game1") },
    { name: "Fruit Blast", category: "Arcade", imageUrl: pic("game2") },
    { name: "Teen Patti", category: "Cards", imageUrl: pic("game3") },
  ]);

  // Payouts (Pending + Processing so both tabs show data)
  await seedCollection("payouts", [
    { userId: aria.id, userAvatarUrl: aria.avatarUrl, country: "US", method: "stripe", objectId: "po_8f2a91", amount: 4820, status: "Pending" },
    { userId: priya.id, userAvatarUrl: priya.avatarUrl, country: "IN", method: "paypal", objectId: "po_3c7d44", amount: 1890, status: "Pending" },
    { userId: marcus.id, userAvatarUrl: marcus.avatarUrl, country: "GB", method: "venmo", objectId: "po_1b9e20", amount: 2140, status: "Processing" },
    { userId: liam.id, userAvatarUrl: liam.avatarUrl, country: "CA", method: "stripe", objectId: "po_5a6f73", amount: 1320, status: "Processing" },
  ]);

  // Payments
  await seedCollection("payments", [
    { userId: aria.id, userAvatarUrl: aria.avatarUrl, country: "US", method: "stripe", objectId: "pay_a12b34", amount: 99 },
    { userId: sofia.id, userAvatarUrl: sofia.avatarUrl, country: "BR", method: "paypal", objectId: "pay_c56d78", amount: 49 },
    { userId: priya.id, userAvatarUrl: priya.avatarUrl, country: "IN", method: "venmo", objectId: "pay_e90f12", amount: 149 },
  ]);

  console.log("\nDone seeding.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err?.message || err);
    process.exit(1);
  });
