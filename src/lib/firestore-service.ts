import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
  type DocumentData,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { COLLECTIONS, SETTINGS_DOC_ID } from "@/lib/collections";
import type { AppSettings, DashboardStats } from "@/lib/types";
import { DEFAULT_SETTINGS as defaultSettings } from "@/lib/types";

function toIso(value: unknown): string | undefined {
  if (!value) return undefined;
  if (typeof value === "string") return value;
  if (typeof value === "object" && value !== null && "toDate" in value) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return undefined;
}

function mapDoc<T extends { id: string }>(id: string, data: DocumentData): T {
  return {
    id,
    ...data,
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt),
  } as unknown as T;
}

export async function listCollection<T extends { id: string; createdAt?: string }>(
  name: string,
): Promise<T[]> {
  const snap = await getDocs(collection(db, name));
  const items = snap.docs.map((d) => mapDoc<T>(d.id, d.data()));
  return items.sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
}

export async function getDocument<T extends { id: string }>(
  collectionName: string,
  id: string,
): Promise<T | null> {
  const snap = await getDoc(doc(db, collectionName, id));
  if (!snap.exists()) return null;
  return mapDoc<T>(snap.id, snap.data());
}

export async function createDocument<T extends object>(
  collectionName: string,
  data: T,
): Promise<string> {
  const ref = await addDoc(collection(db, collectionName), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateDocument<T extends object>(
  collectionName: string,
  id: string,
  data: Partial<T>,
): Promise<void> {
  await updateDoc(doc(db, collectionName, id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function removeDocument(collectionName: string, id: string): Promise<void> {
  await deleteDoc(doc(db, collectionName, id));
}

export async function getCollectionCount(name: string): Promise<number> {
  const snap = await getCountFromServer(collection(db, name));
  return snap.data().count;
}

export async function getSettings(): Promise<AppSettings> {
  const snap = await getDoc(doc(db, COLLECTIONS.settings, SETTINGS_DOC_ID));
  if (!snap.exists()) return defaultSettings;
  return { ...defaultSettings, ...(snap.data() as AppSettings) };
}

export async function saveSettings(data: Partial<AppSettings>): Promise<void> {
  await setDoc(
    doc(db, COLLECTIONS.settings, SETTINGS_DOC_ID),
    { ...data, updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [
    totalUsers,
    verificationRequests,
    totalMusic,
    totalVideos,
    totalLiveUsers,
    payoutsSnap,
    paymentsSnap,
    verifiedSnap,
  ] = await Promise.all([
    getCollectionCount(COLLECTIONS.users),
    getCollectionCount(COLLECTIONS.verificationRequests),
    getCollectionCount(COLLECTIONS.music),
    getCollectionCount(COLLECTIONS.videos),
    getCollectionCount(COLLECTIONS.liveSessions),
    getDocs(collection(db, COLLECTIONS.payouts)),
    getDocs(collection(db, COLLECTIONS.payments)),
    getDocs(collection(db, COLLECTIONS.users)),
  ]);

  const verifiedUsers = verifiedSnap.docs.filter((d) => d.data().verified === true).length;
  const totalWithdrawals = payoutsSnap.docs.reduce(
    (sum, d) => sum + Number(d.data().amount ?? 0),
    0,
  );
  const totalEarnings = paymentsSnap.docs.reduce(
    (sum, d) => sum + Number(d.data().amount ?? 0),
    0,
  );

  const today = new Date().toISOString().slice(0, 10);
  const todaysRegistration = verifiedSnap.docs.filter((d) => {
    const created = toIso(d.data().createdAt);
    return created?.startsWith(today);
  }).length;

  return {
    totalUsers,
    totalEarnings,
    totalWithdrawals,
    todaysRegistration,
    verificationRequests,
    totalReports: 0,
    totalVerifiedUsers: verifiedUsers,
    totalMusic,
    totalMessages: 0,
    totalVideos,
    totalLiveUsers,
    subscribers: verifiedUsers,
  };
}
