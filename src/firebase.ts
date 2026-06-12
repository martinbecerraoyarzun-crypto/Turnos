import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "confident-streamer-htpfc",
  appId: "1:225593586973:web:ef417ec3e47cbee7731df4",
  apiKey: "AIzaSyDKEKBD9H_0ZnUArA-3BFfq4Ylnxht6gE0",
  authDomain: "confident-streamer-htpfc.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-3d947db8-af0a-4ae1-b44c-e3a576c1c771",
  storageBucket: "confident-streamer-htpfc.firebasestorage.app",
  messagingSenderId: "225593586973",
  measurementId: ""
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Validate Connection to Firestore on startup
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.log("Firebase Firestore connection verified successfully!");
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn("Firebase client appears to be offline. Please check your connection.");
    } else {
      console.log("Firebase connection test complete.");
    }
  }
}

testConnection();
