import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const API_URL = 'http://192.168.0.18:3000';

type ApplicationDetails = {
  id: number;
  user_id: number;
  applicant_name?: string;
  type: string;
  icon: string;
  description: string;
  visit_date?: string;
  visit_time_from?: string;
  visit_time_to?: string;
  status: string;
  priority?: string;
  address: string;
  contact: string;
  photo?: string | null;
  created_at?: string;
  updated_at?: string;
};

type ApplicationHistoryItem = {
  id: number;
  application_id: number;
  status: string;
  comment?: string;
  changed_at?: string;
};

export default function ApplicationDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const applicationId = id ? Number(id) : null;

  const [application, setApplication] = useState<ApplicationDetails | null>(null);
  const [history, setHistory] = useState<ApplicationHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadApplicationDetails = async () => {
    if (!applicationId) {
      setLoading(false);
      return;
    }

    try {
      const applicationResponse = await fetch(`${API_URL}/applications/${applicationId}`);
      const applicationData = await applicationResponse.json();

      const historyResponse = await fetch(`${API_URL}/applications/${applicationId}/history`);
      const historyData = await historyResponse.json();

      setApplication(applicationData);
      setHistory(Array.isArray(historyData) ? historyData : []);
    } catch (error) {
      console.error('Ошибка загрузки деталей заявки:', error);
      setApplication(null);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplicationDetails();
  }, [applicationId]);

  const formatDateTime = (value?: string) => {
    if (!value) return '—';

    const parsedDate = new Date(value);
    if (isNaN(parsedDate.getTime())) return value;

    return parsedDate.toLocaleString('ru-RU');
  };

  const getStatusConfig = (status: string) => {
    const configs: Record<
      string,
      {
        label: string;
        color: string;
        bg: string;
        border: string;
        icon: keyof typeof Ionicons.glyphMap;
      }
    > = {
      'В обработке': {
        label: 'В обработке',
        color: '#8a5a00',
        bg: '#fff7df',
        border: '#efd48a',
        icon: 'time-outline',
      },
      'В работе': {
        label: 'В работе',
        color: '#2f5d8a',
        bg: '#e4eef6',
        border: '#b7cbdc',
        icon: 'construct-outline',
      },
      Завершена: {
        label: 'Завершена',
        color: '#2e7d32',
        bg: '#eaf5ee',
        border: '#b7d8c1',
        icon: 'checkmark-circle-outline',
      },
      Отменена: {
        label: 'Отменена',
        color: '#c62828',
        bg: '#fff0f0',
        border: '#ef9a9a',
        icon: 'close-circle-outline',
      },
    };

    return (
      configs[status] || {
        label: status,
        color: '#616161',
        bg: '#eeeeee',
        border: '#d8d8d8',
        icon: 'document-text-outline',
      }
    );
  };

  const getServiceIcon = (type?: string) => {
    if (type === 'Сантехник') return 'water-outline';
    if (type === 'Электрик') return 'flash-outline';
    if (type === 'Аварийная служба') return 'warning-outline';
    if (type === 'Комплексный осмотр') return 'home-outline';
    return 'document-text-outline';
  };

  const renderInfoRow = (label: string, value?: string | number | null) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || '—'}</Text>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2f5d8a" />
          <Text style={styles.loadingText}>Загрузка данных заявки...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!application) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFoundContainer}>
          <View style={styles.notFoundIconBox}>
            <Ionicons name="alert-circle-outline" size={38} color="#2f5d8a" />
          </View>

          <Text style={styles.notFoundTitle}>Заявка не найдена</Text>
          <Text style={styles.notFoundText}>Заявка с указанным номером не существует.</Text>

          <TouchableOpacity style={styles.notFoundButton} onPress={() => router.back()}>
            <Text style={styles.notFoundButtonText}>Вернуться назад</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const statusConfig = getStatusConfig(application.status);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back-outline" size={26} color="#2f5d8a" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Детали заявки</Text>

          <View style={{ width: 38 }} />
        </View>

        <View
          style={[
            styles.statusCard,
            {
              backgroundColor: statusConfig.bg,
              borderColor: statusConfig.border,
            },
          ]}
        >
          <View style={styles.statusIconContainer}>
            <Ionicons name={statusConfig.icon} size={26} color={statusConfig.color} />
          </View>

          <View style={styles.statusInfo}>
            <Text style={[styles.statusLabel, { color: statusConfig.color }]}>
              Текущий статус
            </Text>
            <Text style={[styles.statusText, { color: statusConfig.color }]}>
              {statusConfig.label}
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.cardHeader}>
            <View style={styles.iconBox}>
              <Ionicons
                name={getServiceIcon(application.type) as any}
                size={23}
                color="#2f5d8a"
              />
            </View>

            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Информация о заявке</Text>
              <Text style={styles.cardSubtitle}>
                № {String(application.id).padStart(6, '0')}
              </Text>
            </View>
          </View>

          <View style={styles.infoBlock}>
            {renderInfoRow('Тип услуги', application.type)}
            {renderInfoRow('Описание', application.description)}
            {renderInfoRow('Приоритет', application.priority)}
            {renderInfoRow('Номер заявки', `#${String(application.id).padStart(6, '0')}`)}
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.cardHeader}>
            <View style={styles.iconBox}>
              <Ionicons name="person-outline" size={23} color="#2f5d8a" />
            </View>

            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Данные заявителя</Text>
              <Text style={styles.cardSubtitle}>Контакты и адрес</Text>
            </View>
          </View>

          <View style={styles.infoBlock}>
            {renderInfoRow('ФИО', application.applicant_name)}
            {renderInfoRow('Контакт', application.contact)}
            {renderInfoRow('Адрес', application.address)}
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.cardHeader}>
            <View style={styles.iconBox}>
              <Ionicons name="calendar-outline" size={23} color="#2f5d8a" />
            </View>

            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>Сроки выполнения</Text>
              <Text style={styles.cardSubtitle}>Дата подачи и время визита</Text>
            </View>
          </View>

          <View style={styles.infoBlock}>
            {renderInfoRow('Дата подачи', formatDateTime(application.created_at))}
            {renderInfoRow('Дата визита', application.visit_date)}
            {renderInfoRow(
              'Время визита',
              application.visit_time_from && application.visit_time_to
                ? `${application.visit_time_from} - ${application.visit_time_to}`
                : '—'
            )}
            {renderInfoRow('Обновлено', formatDateTime(application.updated_at))}
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.cardHeader}>
            <View style={styles.iconBox}>
              <Ionicons name="list-outline" size={23} color="#2f5d8a" />
            </View>

            <View style={styles.cardHeaderText}>
              <Text style={styles.cardTitle}>История статусов</Text>
              <Text style={styles.cardSubtitle}>Изменения по заявке</Text>
            </View>
          </View>

          {history.length === 0 ? (
            <View style={styles.emptyHistoryBox}>
              <Text style={styles.emptyHistoryText}>История изменений пока отсутствует</Text>
            </View>
          ) : (
            history.map((item) => (
              <View key={item.id} style={styles.historyItem}>
                <View style={styles.historyTopRow}>
                  <Text style={styles.historyStatus}>{item.status}</Text>
                  <Text style={styles.historyDate}>{formatDateTime(item.changed_at)}</Text>
                </View>

                <Text style={styles.historyComment}>{item.comment || 'Без комментария'}</Text>
              </View>
            ))
          )}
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
  scrollContent: {
    padding: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: '#607d8b',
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
  statusCard: {
    padding: 16,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
  },
  statusIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  statusInfo: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 13,
    marginBottom: 4,
    fontWeight: '700',
  },
  statusText: {
    fontSize: 19,
    fontWeight: '800',
  },
  infoCard: {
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
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#607d8b',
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
    paddingVertical: 9,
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
    fontWeight: '800',
    flex: 1.3,
    textAlign: 'right',
  },
  historyItem: {
    backgroundColor: '#f7fafc',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#2f5d8a',
  },
  historyTopRow: {
    marginBottom: 6,
  },
  historyStatus: {
    fontSize: 15,
    fontWeight: '800',
    color: '#2f5d8a',
    marginBottom: 4,
  },
  historyDate: {
    fontSize: 12,
    color: '#607d8b',
  },
  historyComment: {
    fontSize: 14,
    color: '#455a64',
    lineHeight: 20,
  },
  emptyHistoryBox: {
    backgroundColor: '#f7fafc',
    borderRadius: 12,
    padding: 16,
  },
  emptyHistoryText: {
    fontSize: 14,
    color: '#607d8b',
    textAlign: 'center',
  },
  notFoundContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  notFoundIconBox: {
    width: 78,
    height: 78,
    borderRadius: 22,
    backgroundColor: '#e4eef6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  notFoundTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#263238',
    marginBottom: 8,
  },
  notFoundText: {
    fontSize: 14,
    color: '#607d8b',
    textAlign: 'center',
    marginBottom: 22,
  },
  notFoundButton: {
    backgroundColor: '#2f5d8a',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 10,
  },
  notFoundButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
});