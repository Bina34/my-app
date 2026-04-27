import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Switch,
  Alert,
  Platform,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../_context/AppContext';
import {
  requestNotificationPermissions,
  areNotificationsEnabled,
  setNotificationsEnabled,
} from '../_utils/notifications';
import {
  fetchNotificationsApi,
  markNotificationAsReadApi,
  markAllNotificationsAsReadApi,
} from '../_utils/api';

type ServerNotification = {
  id: number;
  user_id: number;
  application_id?: number | null;
  title?: string | null;
  body?: string | null;
  type?: string | null;
  is_read?: boolean;
  created_at?: string;
};

export default function NotificationsScreen() {
  const router = useRouter();
  const { user } = useAppContext();

  const [notifications, setNotifications] = useState<ServerNotification[]>([]);
  const [enabled, setEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const isWeb = Platform.OS === 'web';

  const loadEnabledSetting = async () => {
    const savedEnabled = await areNotificationsEnabled();
    setEnabled(savedEnabled);
  };

  const loadNotifications = async () => {
    if (!user?.id) {
      setNotifications([]);
      return;
    }

    const data = await fetchNotificationsApi();

    if (!Array.isArray(data)) {
      setNotifications([]);
      return;
    }

    setNotifications(
      data.filter(
        (item: ServerNotification) =>
          Number(item.user_id) === Number(user.id) && !item.is_read
      )
    );
  };

  const initialize = async () => {
    try {
      setLoading(true);
      await loadEnabledSetting();
      await loadNotifications();
    } catch (error) {
      console.error('Ошибка загрузки уведомлений:', error);
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    initialize();
  }, [user?.id]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadNotifications();
    setRefreshing(false);
  };

  const handleRequestPermission = async () => {
    try {
      const granted = await requestNotificationPermissions();

      Alert.alert(
        granted ? 'Разрешено' : 'Отказано',
        granted ? 'Уведомления разрешены' : 'Уведомления запрещены'
      );
    } catch (error) {
      console.error('Ошибка запроса разрешений:', error);
      Alert.alert('Ошибка', 'Не удалось запросить разрешения');
    }
  };

  const handleToggleEnabled = async (value: boolean) => {
    try {
      setEnabled(value);
      await setNotificationsEnabled(value);

      if (value) {
        await requestNotificationPermissions();
        Alert.alert('Уведомления включены', 'Теперь вы будете получать уведомления');
      } else {
        Alert.alert('Уведомления отключены', 'Новые локальные уведомления не будут показываться');
      }
    } catch (error) {
      console.error('Ошибка переключения уведомлений:', error);
      Alert.alert('Ошибка', 'Не удалось изменить настройку');
    }
  };

  const handleReadNotification = async (notificationId: number) => {
    try {
      await markNotificationAsReadApi(notificationId);
      setNotifications((prev) => prev.filter((item) => item.id !== notificationId));
    } catch (error) {
      console.error('Ошибка отметки уведомления:', error);
      Alert.alert('Ошибка', 'Не удалось отметить уведомление как прочитанное');
    }
  };

  const handleReadAll = async () => {
    if (!user?.id) return;

    try {
      await markAllNotificationsAsReadApi(Number(user.id));
      setNotifications([]);
      Alert.alert('Готово', 'Все уведомления отмечены как прочитанные');
    } catch (error) {
      console.error('Ошибка отметки всех уведомлений:', error);
      Alert.alert('Ошибка', 'Не удалось отметить все уведомления');
    }
  };

  const formatDateTime = (value?: string | null) => {
    if (!value) return '—';

    const parsedDate = new Date(value);
    if (isNaN(parsedDate.getTime())) return value;

    return parsedDate.toLocaleString('ru-RU');
  };

  const getTypeMeta = (type?: string | null) => {
    switch (type) {
      case 'status_update':
        return {
          label: 'Изменение статуса',
          bg: '#e4eef6',
          text: '#2f5d8a',
          border: '#b7cbdc',
          icon: 'sync-outline',
        };
      case 'visit_reminder':
        return {
          label: 'Напоминание',
          bg: '#fff7df',
          text: '#8a5a00',
          border: '#efd48a',
          icon: 'time-outline',
        };
      case 'application_created':
        return {
          label: 'Новая заявка',
          bg: '#eaf5ee',
          text: '#2e7d32',
          border: '#b7d8c1',
          icon: 'document-text-outline',
        };
      case 'system':
        return {
          label: 'Системное',
          bg: '#f0e8f6',
          text: '#6a3d8f',
          border: '#d6c2e5',
          icon: 'information-circle-outline',
        };
      default:
        return {
          label: 'Уведомление',
          bg: '#eeeeee',
          text: '#616161',
          border: '#d8d8d8',
          icon: 'notifications-outline',
        };
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2f5d8a" />
          <Text style={styles.loadingText}>Загрузка уведомлений...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back-outline" size={26} color="#2f5d8a" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Уведомления</Text>

          <View style={{ width: 38 }} />
        </View>

        {isWeb && (
          <View style={styles.warningCard}>
            <Ionicons name="alert-circle-outline" size={20} color="#8a5a00" />
            <Text style={styles.warningText}>
              В web-версии локальные уведомления работают через браузер.
            </Text>
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconBox}>
              <Ionicons name="settings-outline" size={23} color="#2f5d8a" />
            </View>

            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Настройки уведомлений</Text>
              <Text style={styles.cardSubtitle}>Управление локальными уведомлениями</Text>
            </View>
          </View>

          <View style={styles.switchRow}>
            <Text style={styles.label}>Включить уведомления</Text>
            <Switch
              value={enabled}
              onValueChange={handleToggleEnabled}
              trackColor={{ false: '#cfd8dc', true: '#9db6ca' }}
              thumbColor={enabled ? '#2f5d8a' : '#f4f3f4'}
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={handleRequestPermission}>
            <Text style={styles.buttonText}>Запросить разрешение</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={loadNotifications}
          >
            <Text style={styles.buttonText}>Обновить список</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <View style={styles.notificationsHeader}>
            <View>
              <Text style={styles.cardTitle}>Непрочитанные уведомления</Text>
              <Text style={styles.cardSubtitle}>Всего: {notifications.length}</Text>
            </View>

            {notifications.length > 0 && (
              <TouchableOpacity onPress={handleReadAll}>
                <Text style={styles.readAllText}>Прочитать все</Text>
              </TouchableOpacity>
            )}
          </View>

          {notifications.length === 0 ? (
            <View style={styles.emptyBox}>
              <Ionicons name="notifications-off-outline" size={34} color="#2f5d8a" />
              <Text style={styles.emptyText}>Непрочитанных уведомлений нет</Text>
            </View>
          ) : (
            notifications.map((notif) => {
              const typeMeta = getTypeMeta(notif.type);

              return (
                <TouchableOpacity
                  key={notif.id}
                  style={[
                    styles.notifItem,
                    {
                      borderLeftColor: typeMeta.text,
                      backgroundColor: typeMeta.bg,
                    },
                  ]}
                  onPress={() => handleReadNotification(notif.id)}
                >
                  <View style={styles.notifHeaderRow}>
                    <View style={styles.notifTitleRow}>
                      <Ionicons
                        name={typeMeta.icon as any}
                        size={20}
                        color={typeMeta.text}
                      />
                      <Text style={styles.notifTitle}>{notif.title || 'Без заголовка'}</Text>
                    </View>

                    <View
                      style={[
                        styles.typeBadge,
                        { borderColor: typeMeta.border },
                      ]}
                    >
                      <Text style={[styles.typeBadgeText, { color: typeMeta.text }]}>
                        {typeMeta.label}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.notifBody}>{notif.body || 'Без текста'}</Text>

                  <View style={styles.notifMeta}>
                    <Text style={styles.notifMetaText}>
                      Создано: {formatDateTime(notif.created_at)}
                    </Text>

                    {notif.application_id ? (
                      <Text style={styles.notifMetaText}>
                        Заявка № {notif.application_id}
                      </Text>
                    ) : null}
                  </View>

                  <Text style={[styles.tapHint, { color: typeMeta.text }]}>
                    Нажмите, чтобы отметить как прочитанное
                  </Text>
                </TouchableOpacity>
              );
            })
          )}
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <Ionicons name="information-circle-outline" size={20} color="#2f5d8a" />
            <Text style={styles.infoTitle}>Информация</Text>
          </View>

          <Text style={styles.infoText}>
            Здесь отображаются только непрочитанные уведомления. После нажатия
            уведомление помечается как прочитанное и исчезает из списка.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f6f8',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 15,
    color: '#607d8b',
  },
  scrollContent: {
    padding: 20,
    paddingTop: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#e4eef6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  headerTitle: {
    fontSize: 23,
    fontWeight: '800',
    color: '#263238',
    flex: 1,
    textAlign: 'center',
  },
  warningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff7df',
    borderColor: '#efd48a',
    borderWidth: 1,
    padding: 14,
    borderRadius: 14,
    marginBottom: 16,
    gap: 10,
  },
  warningText: {
    fontSize: 13,
    color: '#6f4a00',
    lineHeight: 18,
    flex: 1,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  iconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: '#e4eef6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#263238',
    marginBottom: 3,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#607d8b',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
  },
  label: {
    fontSize: 15,
    color: '#263238',
    fontWeight: '700',
  },
  button: {
    backgroundColor: '#2f5d8a',
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  secondaryButton: {
    backgroundColor: '#607d8b',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  notificationsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
    gap: 12,
  },
  readAllText: {
    color: '#2f5d8a',
    fontSize: 13,
    fontWeight: '800',
    marginTop: 2,
  },
  emptyBox: {
    backgroundColor: '#f7fafc',
    borderRadius: 14,
    padding: 22,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#607d8b',
    textAlign: 'center',
    marginTop: 10,
  },
  notifItem: {
    padding: 14,
    borderRadius: 13,
    marginBottom: 12,
    borderLeftWidth: 5,
  },
  notifHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  notifTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  notifTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#263238',
    flex: 1,
  },
  typeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  typeBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  notifBody: {
    fontSize: 14,
    color: '#455a64',
    marginBottom: 10,
    lineHeight: 20,
  },
  notifMeta: {
    gap: 4,
  },
  notifMetaText: {
    fontSize: 12,
    color: '#607d8b',
  },
  tapHint: {
    marginTop: 10,
    fontSize: 12,
    fontStyle: 'italic',
    fontWeight: '600',
  },
  infoCard: {
    backgroundColor: '#e4eef6',
    padding: 15,
    borderRadius: 14,
    marginBottom: 10,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#2f5d8a',
  },
  infoText: {
    fontSize: 13,
    color: '#455a64',
    lineHeight: 20,
  },
});