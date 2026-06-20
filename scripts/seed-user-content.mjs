import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { initializeApp } from "firebase/app";
import { getFirestore, collection, doc, getDocs, setDoc, serverTimestamp } from "firebase/firestore";
const __dirname = dirname(fileURLToPath(import.meta.url));
const env = Object.fromEntries(readFileSync(resolve(__dirname,"../.env"),"utf8").split("\n").filter(l=>l.includes("=")).map(l=>{const i=l.indexOf("=");return [l.slice(0,i).trim(),l.slice(i+1).trim()];}));
const db=getFirestore(initializeApp({apiKey:env.VITE_FIREBASE_API_KEY,authDomain:env.VITE_FIREBASE_AUTH_DOMAIN,projectId:env.VITE_FIREBASE_PROJECT_ID,appId:env.VITE_FIREBASE_APP_ID}));
const pic=(s)=>`https://picsum.photos/seed/${s}/500/600`, ts=()=>serverTimestamp();
const usersSnap = await getDocs(collection(db,"users"));
const targets = usersSnap.docs.slice(0,3); // first 3 real users
for (const ud of targets) {
  const uid = ud.id; const d = ud.data();
  const name = d.name || d.displayName || d.username || "Creator";
  const avatar = d.avatarUrl || d.profileImageUrl || "";
  const vids = await getDocs(collection(db,`users/${uid}/videos`));
  if (vids.empty) {
    for (let i=1;i<=3;i++) await setDoc(doc(collection(db,`users/${uid}/videos`)), {userId:uid, thumbnailUrl:pic(`${uid}-v${i}`), playCount:[1500,8200,430][i-1], likes:[105,640,38][i-1], createdAt:ts(), updatedAt:ts()});
    console.log(`✓ ${uid} videos seeded`);
  } else console.log(`• ${uid} videos exist, skipped`);
  const posts = await getDocs(collection(db,`users/${uid}/posts`));
  if (posts.empty) {
    const bodies=["Had an amazing live session tonight — thank you all! 💜","New content dropping this weekend. Stay tuned! #live"];
    for (let i=0;i<2;i++) await setDoc(doc(collection(db,`users/${uid}/posts`)), {userId:uid, authorName:name, authorAvatarUrl:avatar, location:"New York, USA", body:bodies[i], imageUrl:pic(`${uid}-p${i}`), createdAt:ts(), updatedAt:ts()});
    console.log(`✓ ${uid} posts seeded (${name})`);
  } else console.log(`• ${uid} posts exist, skipped`);
}
console.log("Done."); process.exit(0);
