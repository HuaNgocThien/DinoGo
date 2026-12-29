import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  deleteUser,
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  FieldValue,
  Timestamp,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { UserDoc } from "../types";

export interface SignUpParams {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface SignInParams {
  email: string;
  password: string;
}

export interface UpdateUserProfileParams {
  fullName: string;
  phone: string;
}

type CreateUserPayload = Omit<UserDoc, "createdAt"> & {
  createdAt: FieldValue;
};

export const signUp = async ({
  email,
  password,
  fullName,
  phone,
}: SignUpParams): Promise<UserDoc> => {
  const cleanEmail = email.toLowerCase().trim();
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    cleanEmail,
    password,
  );
  const firebaseUser = userCredential.user;

  const baseProfile = {
    uid: firebaseUser.uid,
    email: cleanEmail,
    fullName: fullName.trim(),
    phone: phone?.trim() || "",
    role: "user" as const,
  };

  const payload: CreateUserPayload = {
    ...baseProfile,
    createdAt: serverTimestamp(),
  };

  try {
    const userDocRef = doc(db, "users", firebaseUser.uid);
    await setDoc(userDocRef, payload);

    return {
      ...baseProfile,
      createdAt: Timestamp.now(),
    };
  } catch (firestoreError) {
    await deleteUser(firebaseUser);
    throw firestoreError;
  }
};

export const getUserProfile = async (
  uid: string,
): Promise<UserDoc | null> => {
  const userDocRef = doc(db, "users", uid);
  const docSnap = await getDoc(userDocRef);

  if (!docSnap.exists()) {
    return null;
  }

  return docSnap.data() as UserDoc;
};

export const updateUserProfile = async (
  uid: string,
  params: UpdateUserProfileParams,
): Promise<UpdateUserProfileParams> => {
  const payload: UpdateUserProfileParams = {
    fullName: params.fullName.trim(),
    phone: params.phone.trim(),
  };

  const userDocRef = doc(db, "users", uid);
  await updateDoc(userDocRef, {
    fullName: payload.fullName,
    phone: payload.phone,
  });

  return payload;
};

export const signIn = async ({
  email,
  password,
}: SignInParams): Promise<UserDoc> => {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email.toLowerCase().trim(),
    password,
  );
  const userProfile = await getUserProfile(userCredential.user.uid);
  if (!userProfile) {
    throw new Error("Không tìm thấy dữ liệu hồ sơ người dùng.");
  }
  return userProfile;
};

export const signOutUser = async (): Promise<void> => {
  await firebaseSignOut(auth);
};
