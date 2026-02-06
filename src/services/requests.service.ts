import {
    addDoc,
    collection,
    DocumentData,
    FirestoreError,
    getFirestore,
    onSnapshot,
    orderBy,
    query,
    QuerySnapshot,
    serverTimestamp,
    where,
} from "firebase/firestore";
import app from "../firebase/firebaseConfig";
const db = getFirestore(app);

export const createRequest = async ({
  userId,
  userName,
  category,
  urgency,
  description,
  location,
}: {
  userId: string;
  userName: string;
  category: string;
  urgency: string;
  description: string;
  location: { latitude: number; longitude: number };
}) => {
  console.log("[FIRESTORE] createRequest: start", {
    userId,
    userName,
    category,
    urgency,
    description,
    location,
  });
  try {
    const result = await addDoc(collection(db, "requests"), {
      userId,
      userName,
      category,
      urgency,
      description,
      status: "open",
      location,
      createdAt: serverTimestamp(),
    });
    console.log("[FIRESTORE] createRequest: success", result.id);
    return result;
  } catch (error: any) {
    console.error(
      "[FIRESTORE] createRequest: error",
      error?.code,
      error?.message,
      error,
    );
    throw error;
  }
};

export const listenToMyRequests = (
  userId: string,
  onUpdate: (snapshot: QuerySnapshot<DocumentData>) => void,
  onError: (error: FirestoreError) => void,
) => {
  const q = query(
    collection(db, "requests"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc"),
  );
  console.log(
    "[FIRESTORE] listenToMyRequests: collection=requests, userId=" + userId,
  );

  const handleIndexError = (err: FirestoreError) => {
    // Try to extract the index creation URL from the error message
    const m =
      /https?:\/\/console\.firebase\.google\.com\/[\w\-\/\?=,&%\.]+/i.exec(
        (err && (err as any).message) || "",
      );
    if (m && m[0]) {
      (err as any).indexUrl = m[0];
      console.error("Firestore index required. Create it here:", m[0]);
    }
    // Surface enriched error
    onError(err);

    // Fallback: listen without orderBy and sort client-side
    try {
      const q2 = query(
        collection(db, "requests"),
        where("userId", "==", userId),
      );
      console.debug("listenToMyRequests - falling back to unordered query", {
        path: "requests",
        userId,
      });
      return onSnapshot(
        q2,
        (snapshot) => {
          const docs = [...snapshot.docs];
          docs.sort((a, b) => {
            const ad = a.data().createdAt as any;
            const bd = b.data().createdAt as any;
            const at = ad && (ad.seconds ? ad.seconds * 1000 : +new Date(ad));
            const bt = bd && (bd.seconds ? bd.seconds * 1000 : +new Date(bd));
            return (bt || 0) - (at || 0);
          });
          const pseudo: any = {
            docs,
            size: docs.length,
            forEach: (fn: any) => docs.forEach(fn),
            metadata: snapshot.metadata,
            query: snapshot.query,
          };
          console.debug(
            "listenToMyRequests - fallback snapshot size",
            pseudo.size,
          );
          onUpdate(pseudo as unknown as QuerySnapshot<DocumentData>);
        },
        (err2) => {
          console.error("listenToMyRequests fallback error", err2);
          onError(err2 as FirestoreError);
        },
      );
    } catch (fallbackErr) {
      console.error("listenToMyRequests fallback setup failed", fallbackErr);
    }
  };

  const unsub = onSnapshot(
    q,
    (snapshot) => {
      console.log(
        "[FIRESTORE] onSnapshot requests (userId=" +
          userId +
          "), snapshot.size:",
        snapshot.size,
      );
      onUpdate(snapshot);
    },
    (err) => {
      console.error(
        "[FIRESTORE] listenToMyRequests error:",
        err?.code,
        err?.message,
        err,
      );
      // If the message indicates an index is required, handle fallback and surface URL
      if (
        (err &&
          (err as any).message &&
          (err as any).message.includes("requires an index")) ||
        (err && (err as any).code === "failed-precondition")
      ) {
        handleIndexError(err as FirestoreError);
        // Return a no-op unsubscribe for the original listener, and prefer the fallback's unsubscribe if any
        // Note: we can't return the fallback unsub here; just log it. Callers should use the original returned unsub.
        return; // original onSnapshot will still be cleaned up by Firestore
      }
      onError(err as FirestoreError);
    },
  );
  return unsub;
};
