import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Image,
  Alert,
  Linking,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../_context/AppContext';
import {
  fetchApplications,
  cancelApplicationApi,
  rateApplicationApi,
  type Application,
} from '../_utils/api';
import RatingStars from './components/RatingStars';

export default function ApplicationsScreen() {
  const router = useRouter();
  const { applications, setApplications, user } = useAppContext();

  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadApplications = async () => {
    try {
      const data = await fetchApplications();
      setApplications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Ошибка загрузки заявок:', error);
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCall = async (phone?: string) => {
    if (!phone) {
      Alert.alert('Ошибка', 'Номер телефона отсутствует');
      return;
    }

    const cleanedPhone = phone.replace(/[^\d+]/g, '');
    const phoneUrl = `tel:${cleanedPhone}`;

    try {
      const supported = await Linking.canOpenURL(phoneUrl);

      if (!supported) {
        Alert.alert('Ошибка', 'На этом устройстве нельзя выполнить звонок');
        return;
      }

      await Linking.openURL(phoneUrl);
    } catch (error) {
      console.error('Ошибка звонка:', error);
      Alert.alert('Ошибка', 'Не удалось открыть набор номера');
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadApplications();
    setRefreshing(false);
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'В обработке':
        return { bg: '#fff3df', text: '#8a5a00' };
      case 'В работе':
        return { bg: '#e4eef6', text: '#2f5d8a' };
      case 'Завершена':
        return { bg: '#e8f5e9', text: '#2e7d32' };
      case 'Отменена':
        return { bg: '#eeeeee', text: '#616161' };
      default:
        return { bg: '#fff3df', text: '#8a5a00' };
    }
  };

  const getServiceIcon = (type?: string) => {
    if (type === 'Сантехник') return 'water-outline';
    if (type === 'Электрик') return 'flash-outline';
    if (type === 'Аварийная служба') return 'warning-outline';
    if (type === 'Комплексный осмотр') return 'home-outline';
    return 'document-text-outline';
  };

  const formatCreatedDate = (createdAt?: string) => {
    if (!createdAt) return '—';

    const raw = String(createdAt);
    const match = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);

    if (match) {
      const [, year, month, day] = match;
      return `${day}.${month}.${year}`;
    }

    return raw;
  };

  const canCancelApplication = (app: Application) => {
    if (app.status !== 'В обработке') return false;
    if (!app.visit_date || !app.visit_time_from) return false;

    try {
      const [day, month, year] = app.visit_date.split('.');
      const [hours, minutes] = app.visit_time_from.split(':');

      const visitStart = new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hours),
        Number(minutes)
      );

      if (isNaN(visitStart.getTime())) return false;

      const diffMs = visitStart.getTime() - new Date().getTime();
      return diffMs > 60 * 60 * 1000;
    } catch (error) {
      console.error('Ошибка проверки возможности отмены:', error);
      return false;
    }
  };

  const handleCancelApplication = (applicationId?: number) => {
    if (!applicationId) {
      Alert.alert('Ошибка', 'Не удалось определить заявку');
      return;
    }

    if (!user?.id) {
      Alert.alert('Ошибка', 'Пользователь не авторизован');
      return;
    }

    if (typeof window !== 'undefined') {
      const confirmCancel = window.confirm('Отменить заявку?');
      if (!confirmCancel) return;

      (async () => {
        try {
          const updatedApplication = await cancelApplicationApi(applicationId, Number(user.id));

          setApplications(
            applications.map((app) =>
              app.id === applicationId ? updatedApplication : app
            )
          );

          window.alert('Заявка отменена');
        } catch (error) {
          console.error('Ошибка отмены заявки:', error);
          window.alert('Не удалось отменить заявку');
        }
      })();

      return;
    }

    Alert.alert(
      'Отменить заявку?',
      'После отмены заявка получит статус "Отменена".',
      [
        { text: 'Нет', style: 'cancel' },
        {
          text: 'Отменить заявку',
          style: 'destructive',
          onPress: async () => {
            try {
              const updatedApplication = await cancelApplicationApi(
                applicationId,
                Number(user.id)
              );

              setApplications(
                applications.map((app) =>
                  app.id === applicationId ? updatedApplication : app
                )
              );

              Alert.alert('Готово', 'Заявка отменена');
            } catch (error) {
              console.error('Ошибка отмены заявки:', error);
              Alert.alert('Ошибка', 'Не удалось отменить заявку');
            }
          },
        },
      ]
    );
  };

  const handleRateApplication = async (applicationId: number, rating: number) => {
    if (!user?.id) {
      Alert.alert('Ошибка', 'Пользователь не авторизован');
      return;
    }

    try {
      const updatedApplication = await rateApplicationApi(
        applicationId,
        Number(user.id),
        rating
      );

      setApplications(
        applications.map((app) =>
          app.id === applicationId ? updatedApplication : app
        )
      );

      Alert.alert('Готово', `Вы поставили оценку ${rating} из 5`);
    } catch (error) {
      console.error('Ошибка оценки заявки:', error);
      Alert.alert('Ошибка', 'Не удалось сохранить оценку');
    }
  };

  const appsArray: Application[] = Array.isArray(applications)
    ? applications.filter((app) => Number(app.user_id) === Number(user?.id))
    : [];

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2f5d8a" />
          <Text style={styles.loadingText}>Загрузка заявок...</Text>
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

          <Text style={styles.headerTitle}>Мои заявки</Text>

          <View style={{ width: 38 }} />
        </View>

        {appsArray.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconBox}>
              <Ionicons name="document-text-outline" size={34} color="#2f5d8a" />
            </View>

            <Text style={styles.emptyTitle}>Заявок пока нет</Text>
            <Text style={styles.emptyText}>
              Создайте обращение, если нужно вызвать специалиста или сообщить о проблеме.
            </Text>

            <TouchableOpacity
              style={styles.createBtn}
              onPress={() => router.push('/new-request')}
            >
              <Text style={styles.createBtnText}>Создать заявку</Text>
            </TouchableOpacity>
          </View>
        ) : (
          appsArray.map((app) => {
            const statusStyle = getStatusStyle(app.status);

            return (
              <TouchableOpacity
                key={app.id}
                style={styles.card}
                activeOpacity={0.85}
                onPress={() => {
                  if (!app.id) return;

                  router.push({
                    pathname: '/application-details',
                    params: { id: String(app.id) },
                  } as any);
                }}
              >
                <View style={styles.cardHeader}>
                  <View style={styles.serviceIconBox}>
                    <Ionicons
                      name={getServiceIcon(app.type) as any}
                      size={23}
                      color="#2f5d8a"
                    />
                  </View>

                  <View style={styles.cardTitleContainer}>
                    <Text style={styles.cardTitle}>{app.type}</Text>

                    <View
                      style={[
                        styles.statusBadge,
                        { backgroundColor: statusStyle.bg },
                      ]}
                    >
                      <Text style={[styles.statusText, { color: statusStyle.text }]}>
                        {app.status}
                      </Text>
                    </View>
                  </View>
                </View>

                {app.photo && typeof app.photo === 'string' && (
                  <Image
                    source={{ uri: app.photo }}
                    style={styles.cardPhoto}
                    resizeMode="cover"
                  />
                )}

                <Text style={styles.description}>{app.description}</Text>

                <View style={styles.infoBlock}>
                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Заявитель</Text>
                    <Text style={styles.infoValue}>{app.applicant_name || '—'}</Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Дата подачи</Text>
                    <Text style={styles.infoValue}>{formatCreatedDate(app.created_at)}</Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Дата визита</Text>
                    <Text style={styles.infoValue}>{app.visit_date || '—'}</Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Время визита</Text>
                    <Text style={styles.infoValue}>
                      {app.visit_time_from && app.visit_time_to
                        ? `${app.visit_time_from} - ${app.visit_time_to}`
                        : '—'}
                    </Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Адрес</Text>
                    <Text style={styles.infoValue}>{app.address || '—'}</Text>
                  </View>

                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Контакт</Text>

                    {app.contact ? (
                      <TouchableOpacity
                        onPress={(e) => {
                          e.stopPropagation?.();
                          handleCall(app.contact);
                        }}
                      >
                        <Text style={styles.phoneLink}>{app.contact}</Text>
                      </TouchableOpacity>
                    ) : (
                      <Text style={styles.infoValue}>—</Text>
                    )}
                  </View>

                  <View style={styles.infoRow}>
                    <Text style={styles.infoLabel}>Приоритет</Text>
                    <Text style={styles.infoValue}>{app.priority || '—'}</Text>
                  </View>

                  {app.status === 'Завершена' && (
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Оценка</Text>
                      <Text style={styles.infoValue}>
                        {app.rating ? `${app.rating} / 5` : 'Пока не выставлена'}
                      </Text>
                    </View>
                  )}
                </View>

                {user?.id &&
                  Number(app.user_id) === Number(user.id) &&
                  app.status === 'Завершена' && (
                    <View style={styles.ratingSection}>
                      <Text style={styles.ratingLabel}>Оцените работу мастера</Text>

                      <RatingStars
                        rating={app.rating || 0}
                        onChange={(value) => {
                          if (!app.id) return;
                          handleRateApplication(app.id, value);
                        }}
                      />

                      <Text style={styles.ratingHint}>
                        {app.rating
                          ? `Текущая оценка: ${app.rating} из 5`
                          : 'Нажмите на звезду, чтобы поставить оценку'}
                      </Text>
                    </View>
                  )}

                {user?.id &&
                  Number(app.user_id) === Number(user.id) &&
                  canCancelApplication(app) && (
                    <TouchableOpacity
                      style={styles.cancelButton}
                      onPress={(e) => {
                        e.stopPropagation?.();
                        handleCancelApplication(app.id);
                      }}
                    >
                      <Text style={styles.cancelButtonText}>Отменить заявку</Text>
                    </TouchableOpacity>
                  )}
              </TouchableOpacity>
            );
          })
        )}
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
  emptyState: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 26,
    alignItems: 'center',
    marginTop: 30,
  },
  emptyIconBox: {
    width: 66,
    height: 66,
    borderRadius: 18,
    backgroundColor: '#e4eef6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#263238',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#607d8b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  createBtn: {
    backgroundColor: '#2f5d8a',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 10,
  },
  createBtnText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '800',
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  serviceIconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: '#e4eef6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  cardTitleContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#263238',
    marginBottom: 6,
  },
  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '800',
  },
  cardPhoto: {
    width: '100%',
    height: 150,
    borderRadius: 12,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: '#455a64',
    marginBottom: 12,
    lineHeight: 20,
  },
  infoBlock: {
    backgroundColor: '#f7fafc',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#edf2f5',
    gap: 10,
  },
  infoLabel: {
    fontSize: 13,
    color: '#607d8b',
    flex: 1,
  },
  infoValue: {
    fontSize: 13,
    color: '#263238',
    fontWeight: '700',
    flex: 1.3,
    textAlign: 'right',
  },
  phoneLink: {
    fontSize: 13,
    color: '#2f5d8a',
    fontWeight: '800',
    textAlign: 'right',
  },
  ratingSection: {
    marginTop: 12,
    padding: 13,
    backgroundColor: '#fff7df',
    borderRadius: 12,
  },
  ratingLabel: {
    fontSize: 14,
    fontWeight: '800',
    color: '#263238',
    marginBottom: 8,
  },
  ratingHint: {
    marginTop: 8,
    fontSize: 12,
    color: '#607d8b',
  },
  cancelButton: {
    backgroundColor: '#fff3df',
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  cancelButtonText: {
    color: '#8a5a00',
    fontSize: 14,
    fontWeight: '800',
  },
});