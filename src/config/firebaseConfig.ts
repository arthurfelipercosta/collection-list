// src/config/firebaseConfig.ts

// import de pacotes
import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// import { getAnalytics } from 'firebase/analytics';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
    apiKey: "AIzaSyDyR7M5HKAcPQlCsQOg2yyzQKWaw_Y_hrg",
    authDomain: "collectionlist-46c0a.firebaseapp.com",
    projectId: "collectionlist-46c0a",
    storageBucket: "collectionlist-46c0a.firebasestorage.app",
    messagingSenderId: "258407913673",
    appId: "1:258407913673:web:b5c511724fbc59efb65518",
    measurementId: "G-KQZKFN499Q"
};


const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);

export const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
});

export const db = getFirestore(app);

export default app;