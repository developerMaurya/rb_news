import { notificationApi } from '../api/notification.api';

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const hasFirebaseConfig = Boolean(
  firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.messagingSenderId,
);

export const requestNotificationPermissionAndRegister = async (isAuthenticated: boolean = false): Promise<string | null> => {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    console.warn('⚠️ Web Push Notifications are not supported in this browser environment.');
    return null;
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return null;

    // Generate or retrieve persistent browser device token
    let deviceToken = localStorage.getItem('jansamvad_device_token');
    if (!deviceToken) {
      deviceToken = 'web_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem('jansamvad_device_token', deviceToken);
    }

    const payload = {
      fcmToken: deviceToken,
      token: deviceToken,
      platform: 'web',
      appVersion: '1.0.0',
    };

    if (isAuthenticated) {
      await notificationApi.registerDevice(payload).catch(() => {});
    } else {
      await notificationApi.registerGuestDevice(payload).catch(() => {});
    }

    return deviceToken;
  } catch (err) {
    console.warn('Notification device token registration error:', err);
    return null;
  }
};

export const onForegroundMessage = (callback: (payload: any) => void) => {
  if (typeof window === 'undefined') return () => {};

  const handleCustomEvent = (event: Event) => {
    const customEvent = event as CustomEvent;
    if (customEvent.detail) {
      callback(customEvent.detail);
    }
  };

  window.addEventListener('fcm:foreground-message', handleCustomEvent);
  return () => window.removeEventListener('fcm:foreground-message', handleCustomEvent);
};
