// app/_utils/notifications.ts

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const isWeb = Platform.OS === 'web';

// Настройка отображения уведомлений (только для mobile)
if (!isWeb) {
  Notifications.setNotificationHandler({
    handleNotification: async () => {
      return {
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
        shouldShowBanner: true,
        shouldShowList: true,
      };
    },
  });
}

// ✅ Проверка: включены ли уведомления
export const areNotificationsEnabled = async (): Promise<boolean> => {
  try {
    if (isWeb) {
      const enabled = localStorage.getItem('notifications_enabled');
      return enabled !== 'false';
    } else {
      const enabled = await AsyncStorage.getItem('notifications_enabled');
      return enabled !== 'false';
    }
  } catch (e) {
    console.error('Ошибка получения настроек уведомлений:', e);
    return true;
  }
};

// ✅ Сохранение настройки уведомлений
export const setNotificationsEnabled = async (enabled: boolean): Promise<void> => {
  try {
    if (isWeb) {
      localStorage.setItem('notifications_enabled', enabled.toString());
    } else {
      await AsyncStorage.setItem('notifications_enabled', enabled.toString());
    }
  } catch (e) {
    console.error('Ошибка сохранения настроек уведомлений:', e);
  }
};

// ✅ Запрос разрешений
export const requestNotificationPermissions = async (): Promise<boolean> => {
  if (isWeb) {
    if (!('Notification' in window)) {
      console.warn('Браузер не поддерживает уведомления');
      return false;
    }
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } else {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  }
};

// ✅ Отправка мгновенного уведомления
export const sendNotification = async (title: string, body: string, data?: any): Promise<void> => {
  const enabled = await areNotificationsEnabled(); // ⚠️ async
  if (!enabled) {
    console.log('🔕 Уведомления отключены пользователем');
    return;
  }

  if (isWeb) {
    if (Notification.permission === 'granted') {
      new Notification(title, {
        body,
        icon: '/favicon.ico',
        data,
      });
      console.log('🔔 Web уведомление отправлено:', title);
    }
  } else {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
        },
        trigger: null,
      });
      console.log('🔔 Mobile уведомление отправлено:', title);
    } catch (error) {
      console.error('Ошибка отправки mobile уведомления:', error);
    }
  }
};


export const scheduleInspectionReminder = async (
  visitDate: string,
  visitTimeFrom: string
) => {
  try {
    // ожидаем формат даты: ДД.ММ.ГГГГ
    const [day, month, year] = visitDate.split('.');
    const [hours, minutes] = visitTimeFrom.split(':');

    const visitDateTime = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(hours),
      Number(minutes)
    );

    const reminderDate = new Date(visitDateTime.getTime() - 60 * 60 * 1000);

    if (reminderDate <= new Date()) {
      console.log('Напоминание не установлено: время уже прошло или меньше часа');
      return;
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Напоминание о записи',
        body: `Вы записаны на комплексный осмотр квартиры в ${visitTimeFrom}`,
        data: {
          type: 'inspection_reminder',
          visitDate,
          visitTimeFrom,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
      },
    });
  } catch (error) {
    console.error('Ошибка планирования уведомления:', error);
  }
};

// ✅ Отправка уведомления по расписанию
export const scheduleNotification = async (
  title: string,
  body: string,
  trigger: Date | number,
  data?: any
): Promise<void> => {
  const enabled = await areNotificationsEnabled(); // ⚠️ async
  if (!enabled) {
    console.log('🔕 Уведомления отключены пользователем');
    return;
  }

  if (isWeb) {
    const delay = typeof trigger === 'number'
      ? trigger * 1000
      : new Date(trigger).getTime() - Date.now();

    if (delay > 0 && Notification.permission === 'granted') {
      setTimeout(() => {
        new Notification(title, {
          body,
          icon: '/favicon.ico',
          data,
        });
      }, delay);
      console.log('⏰ Web напоминание запланировано:', title);
    }
  } else {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
        },
        // @ts-ignore
        trigger: typeof trigger === 'number'
          ? { type: 'time-interval', seconds: trigger }
          : { type: 'date', date: trigger },
      });
      console.log('⏰ Mobile напоминание запланировано:', title);
    } catch (error) {
      console.error('Ошибка планирования mobile уведомления:', error);
    }
  }
};

// остальное без изменений
export const cancelAllNotifications = async (): Promise<void> => {
  if (isWeb) {
    console.log('На Web отмена уведомлений не поддерживается');
  } else {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }
};

export const getScheduledNotifications = async () => {
  if (isWeb) {
    return [];
  } else {
    return await Notifications.getAllScheduledNotificationsAsync();
  }
};