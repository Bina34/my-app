import React, { useEffect, useRef } from 'react';
import { Stack } from 'expo-router';
import { AppProvider, useAppContext } from '../_context/AppContext';
import { ThemeProvider } from '../_context/ThemeContext';
import * as Notifications from 'expo-notifications';
import { Alert, Platform } from 'react-native';
import { sendNotification } from '../_utils/notifications';

const API_URL = 'http://192.168.0.18:3000';

type ServerNotification = {
  id: number;
  user_id: number;
  application_id?: number | null;
  title?: string | null;
  body?: string | null;
  type?: string | null;
  is_read?: boolean;
  created_at?: string;
  scheduled_for?: string | null;
};

function AppContent() {
  const { user } = useAppContext();
  const shownNotificationIds = useRef<Set<number>>(new Set());

  // Обработка нажатия на локальное уведомление
  useEffect(() => {
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data;
      console.log('🔔 Уведомление нажато:', data);

      if (data?.applicationId) {
        Alert.alert('Уведомление', `Заявка #${data.applicationId}`);
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Автопроверка новых уведомлений с сервера
  useEffect(() => {
    if (!user?.id) return;

    let intervalId: ReturnType<typeof setInterval> | null = null;

    const checkNewNotifications = async () => {
      try {
        const response = await fetch(`${API_URL}/notifications`);
        const data = await response.json();

        if (!Array.isArray(data)) return;

        const userUnreadNotifications = data.filter(
          (item: ServerNotification) =>
            Number(item.user_id) === Number(user.id) && !item.is_read
        );

        for (const notif of userUnreadNotifications) {
          if (!notif.id) continue;

          if (!shownNotificationIds.current.has(notif.id)) {
            shownNotificationIds.current.add(notif.id);

            await sendNotification(
              notif.title || 'Новое уведомление',
              notif.body || 'У вас новое уведомление',
              {
                applicationId: notif.application_id,
                notificationId: notif.id,
                type: notif.type,
              }
            );

            console.log('📢 Показано всплывающее уведомление:', notif.id);
          }
        }
      } catch (error) {
        console.error('Ошибка проверки уведомлений:', error);
      }
    };

    // первая загрузка сразу
    checkNewNotifications();

    // потом проверяем каждые 30 секунд
    intervalId = setInterval(checkNewNotifications, 30000);

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [user?.id]);

  return (
    <Stack screenOptions={{ headerShown: false }} />
  );
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ThemeProvider>
  );
}