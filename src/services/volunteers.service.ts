// Listen to volunteer offers made by a specific user (real-time)
import {
    addDoc,
    collection,
    DocumentData,
    FirestoreError,
    onSnapshot,
    orderBy,
    query,
    QuerySnapshot,
    serverTimestamp,
    where,
} from "firebase/firestore";
import { db } from "../firebase"; // Adjust the path as needed to your firebase config

export const listenToMyVolunteerOffers = (
  userId: string,
  onUpdate: (snapshot: QuerySnapshot<DocumentData>) => void,
  onError: (error: FirestoreError) => void,
) => {
  const q = query(
    collection(db, "volunteers"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc"),
  );
  console.log(
    "[FIRESTORE] listenToMyVolunteerOffers: collection=volunteers, userId=" +
      userId,
  );

  const handleIndexError = (err: FirestoreError) => {
    const m =
      /https?:\/\/console\.firebase\.google\.com\/[\w\-\/\?=,&%\.]+/i.exec(
        (err && (err as any).message) || "",
      );
    if (m && m[0]) {
      (err as any).indexUrl = m[0];
      console.error("Firestore index required. Create it here:", m[0]);
    }
    onError(err);

    // Fallback: listen without orderBy and sort client-side
    try {
      const q2 = query(
        collection(db, "volunteers"),
        where("userId", "==", userId),
      );
      console.debug(
        "listenToMyVolunteerOffers - falling back to unordered query",
        { path: "volunteers", userId },
      );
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
            "listenToMyVolunteerOffers - fallback snapshot size",
            pseudo.size,
          );
          onUpdate(pseudo as unknown as QuerySnapshot<DocumentData>);
        },
        (err2) => {
          console.error("listenToMyVolunteerOffers fallback error", err2);
          onError(err2 as FirestoreError);
        },
      );
    } catch (fallbackErr) {
      console.error(
        "listenToMyVolunteerOffers fallback setup failed",
        fallbackErr,
      );
    }
  };

  const unsub = onSnapshot(
    q,
    (snapshot) => {
      console.log(
        "[FIRESTORE] onSnapshot volunteers (userId=" +
          userId +
          "), snapshot.size:",
        snapshot.size,
      );
      onUpdate(snapshot);
    },
    (err) => {
      console.error(
        "[FIRESTORE] listenToMyVolunteerOffers error:",
        err?.code,
        err?.message,
        err,
      );
      if (
        (err &&
          (err as any).message &&
          (err as any).message.includes("requires an index")) ||
        (err && (err as any).code === "failed-precondition")
      ) {
        handleIndexError(err as FirestoreError);
        return;
      }
      onError(err as FirestoreError);
    },
  );
  return unsub;
};

export const createVolunteer = async ({
  userId,
  userName,
  skills,
  location,
}: {
  userId: string;
  userName: string;
  skills: string[];
  location: { latitude: number; longitude: number };
}) => {
  console.log("[FIRESTORE] createVolunteer: start", {
    userId,
    userName,
    skills,
    location,
  });
  try {
    const result = await addDoc(collection(db, "volunteers"), {
      userId,
      userName,
      skills,
      availability: true,
      location,
      createdAt: serverTimestamp(),
    });
    console.log("[FIRESTORE] createVolunteer: success", result.id);
    return result;
  } catch (error: any) {
    console.error(
      "[FIRESTORE] createVolunteer: error",
      error?.code,
      error?.message,
      error,
    );
    throw error;
  }
};

export const listenToAvailableVolunteers = (
  onUpdate: (snapshot: QuerySnapshot<DocumentData>) => void,
  onError: (error: FirestoreError) => void,
) => {
  const q = query(
    collection(db, "volunteers"),
    where("availability", "==", true),
    orderBy("createdAt", "desc"),
  );
  console.log(
    "[FIRESTORE] listenToAvailableVolunteers: collection=volunteers, availability=true",
  );
  return onSnapshot(
    q,
    (snapshot) => {
      console.log(
        "[FIRESTORE] onSnapshot volunteers (available), snapshot.size:",
        snapshot.size,
      );
      onUpdate(snapshot);
    },
    (error) => {
      console.error(
        "[FIRESTORE] listenToAvailableVolunteers error:",
        error?.code,
        error?.message,
        error,
      );
      onError(error);
    },
  );
};
