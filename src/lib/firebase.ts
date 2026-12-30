import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  getAuth,
  getReactNativePersistence,
  initializeAuth,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyDDaFmUZQM-u1uqzGvtgvhpECYuR57iKPc',
  authDomain: 'gumilan-app-login.firebaseapp.com',
  projectId: 'gumilan-app-login',
  storageBucket: 'gumilan-app-login.firebasestorage.app',
  messagingSenderId: '297192906947',
  appId: '1:297192906947:web:54eb38b68cf60cb26f4276',
  measurementId: 'G-QP8JY9QS7V',
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth =
  Platform.OS === 'web'
    ? getAuth(app)
    : initializeAuth(app, {
        persistence: getReactNativePersistence(AsyncStorage),
      });
