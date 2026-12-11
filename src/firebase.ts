import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDoc,
  getDocFromServer,
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Bootstrapped primary authorized owner email (must also have verified email)
export const PRIMARY_OWNER_EMAIL = 'laxmanverma.official.csf@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

void testConnection();

export interface OwnerVerificationResult {
  isAuthenticated: boolean;
  isOwner: boolean;
  isPrimaryOwner: boolean;
  role: 'OWNER' | 'PUBLIC';
  email: string | null;
  uid: string | null;
  displayName: string | null;
  reason?: string;
}

export async function verifyOwnerAuthorization(
  user: User | null
): Promise<OwnerVerificationResult> {
  if (!user) {
    return {
      isAuthenticated: false,
      isOwner: false,
      isPrimaryOwner: false,
      role: 'PUBLIC',
      email: null,
      uid: null,
      displayName: null,
    };
  }

  if (!user.emailVerified) {
    return {
      isAuthenticated: true,
      isOwner: false,
      isPrimaryOwner: false,
      role: 'PUBLIC',
      email: user.email,
      uid: user.uid,
      displayName: user.displayName,
      reason: 'Email address is not verified.',
    };
  }

  const normalizedEmail = (user.email || '').toLowerCase();
  if (normalizedEmail === PRIMARY_OWNER_EMAIL.toLowerCase()) {
    return {
      isAuthenticated: true,
      isOwner: true,
      isPrimaryOwner: true,
      role: 'OWNER',
      email: user.email,
      uid: user.uid,
      displayName: user.displayName,
    };
  }

  // Check Firestore server-controlled /owners/{uid} allowlist
  try {
    const ownerDocRef = doc(db, 'owners', user.uid);
    const snap = await getDoc(ownerDocRef);
    if (snap.exists()) {
      const data = snap.data();
      if (data?.role === 'OWNER' && data?.active === true) {
        return {
          isAuthenticated: true,
          isOwner: true,
          isPrimaryOwner: false,
          role: 'OWNER',
          email: user.email,
          uid: user.uid,
          displayName: user.displayName,
        };
      }
    }
  } catch (err) {
    console.warn('Owner allowlist check failed (expected for non-owners):', err);
  }

  return {
    isAuthenticated: true,
    isOwner: false,
    isPrimaryOwner: false,
    role: 'PUBLIC',
    email: user.email,
    uid: user.uid,
    displayName: user.displayName,
    reason: 'This account is not authorized as Verma Alankar Jewelers OWNER.',
  };
}

export async function signInOwnerWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutOwner(): Promise<void> {
  await signOut(auth);
}
