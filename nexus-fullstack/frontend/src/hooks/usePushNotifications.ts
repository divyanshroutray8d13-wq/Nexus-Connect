import { useState, useEffect, useCallback } from 'react';

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY || '';

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export const usePushNotifications = () => {
  const [permission, setPermission] = useState<NotificationPermission>(
    'Notification' in window ? Notification.permission : 'denied'
  );
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [supported] = useState(() => 'Notification' in window && 'serviceWorker' in navigator);

  useEffect(() => {
    if (!supported) return;
    // Check if already subscribed
    navigator.serviceWorker.ready.then(reg => {
      reg.pushManager.getSubscription().then(sub => {
        setIsSubscribed(!!sub);
      });
    }).catch(() => {});
  }, [supported]);

  const requestPermission = useCallback(async () => {
    if (!supported) return;

    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      if (result === 'granted') {
        // Show a test notification immediately
        new Notification('🎉 Nexus Notifications Enabled!', {
          body: "You'll now receive updates for messages, connections, and more.",
          icon: '/favicon.ico',
          badge: '/favicon.ico',
        });

        // Try to subscribe to push (if VAPID key available)
        if (VAPID_PUBLIC_KEY) {
          try {
            const reg = await navigator.serviceWorker.ready;
            const sub = await reg.pushManager.subscribe({
              userVisibleOnly: true,
              applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
            });
            setIsSubscribed(true);
            // Send subscription to backend
            const token = localStorage.getItem('nexus_access_token');
            if (token) {
              await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/notifications/subscribe`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify(sub),
              }).catch(() => {});
            }
          } catch {}
        } else {
          setIsSubscribed(true);
        }
      }
    } catch (err) {
      console.error('Push notification error:', err);
    }
  }, [supported]);

  // Helper to send a local notification
  const sendLocalNotification = useCallback((title: string, body: string, link?: string) => {
    if (permission !== 'granted') return;
    const n = new Notification(title, {
      body,
      icon: '/favicon.ico',
      badge: '/favicon.ico',
      tag: 'nexus-notification',
    });
    if (link) n.onclick = () => { window.focus(); window.location.href = link; };
  }, [permission]);

  return { permission, supported, isSubscribed, requestPermission, sendLocalNotification };
};
