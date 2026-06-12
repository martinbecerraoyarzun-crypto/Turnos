import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { DayNote } from '../types';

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
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Generate a random high-entropy short alphanumeric ID for the share link
export function generateShareId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  // Length 8 is compact and secure enough against collision for the user base
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export interface SharedCalendarData {
  anchorDateStr: string;
  notes: DayNote[];
  holidays: string[];
}

// Save calendar data to Firestore
export async function saveCalendarToCloud(data: SharedCalendarData): Promise<string> {
  const shareId = generateShareId();
  const docPath = `shared_calendars/${shareId}`;
  
  try {
    const docRef = doc(db, 'shared_calendars', shareId);
    await setDoc(docRef, {
      anchorDateStr: data.anchorDateStr,
      notes: data.notes,
      holidays: data.holidays,
      createdAt: new Date().toISOString() // ISO formatted date string representation as validated by our schema
    });
    return shareId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

// Fetch shared calendar data from Firestore
export async function fetchCalendarFromCloud(shareId: string): Promise<SharedCalendarData | null> {
  const docPath = `shared_calendars/${shareId}`;
  
  try {
    const docRef = doc(db, 'shared_calendars', shareId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as SharedCalendarData;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, docPath);
  }
}
