import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../_context/AppContext';
import { fetchServiceQualityApi } from '../_utils/api';

const API_URL = 'http://192.168.0.18:3000';

type CurrentRiskData = {
  userCount: number;
  average: number;
  risk: number;
  level: string;
  message: string;
  recommendation: string;
  topType?: string | null;
  houseCount?: number;
  houseAverage?: number;
  houseRisk?: number;
  houseMessage?: string;
};

type ServiceQualityData = {
  ratedCount: number;
  averageRating: number;
  serviceIndex: number;
};

export default function AnalyticsScreen() {
  const router = useRouter();
  const { user } = useAppContext();

  const [serviceQuality, setServiceQuality] = useState<ServiceQualityData | null>(null);
  const [currentRisk, setCurrentRisk] = useState<CurrentRiskData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAnalytics = async () => {
    if (!user?.id) {
      setServiceQuality(null);
      setCurrentRisk(null);
      setLoading(false);
      return;
    }

    try {
      const [qualityData, riskResponse] = await Promise.all([
        fetchServiceQualityApi(),
        fetch(`${API_URL}/analytics/risk/${user.id}`),
      ]);

      const riskData = await riskResponse.json();

      setServiceQuality(qualityData);
      setCurrentRisk(riskResponse.ok ? riskData : null);
    } catch (error) {
      console.error('Ошибка загрузки аналитики:', error);
      setServiceQuality(null);
      setCurrentRisk(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, [user?.id]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAnalytics();
    setRefreshing(false);
  };

  const getRiskColors = (level?: string) => {
    switch (level) {
      case 'Высокий':
        return {
          bg: '#fff0f0',
          border: '#ef9a9a',
          title: '#b71c1c',
          text: '#7f1d1d',
          icon: 'warning-outline',
        };
      case 'Средний':
        return {
          bg: '#fff7df',
          border: '#efd48a',
          title: '#8a5a00',
          text: '#6f4a00',
          icon: 'alert-circle-outline',
        };
      default:
        return {
          bg: '#eaf5ee',
          border: '#b7d8c1',
          title: '#2e7d32',
          text: '#1b5e20',
          icon: 'checkmark-circle-outline',
        };
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2f5d8a" />
          <Text style={styles.loadingText}>Загрузка аналитики...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentColors = getRiskColors(currentRisk?.level);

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

          <Text style={styles.headerTitle}>Аналитика</Text>

          <View style={{ width: 38 }} />
        </View>

        {!user ? (
          <View style={styles.emptyBox}>
            <Ionicons name="person-circle-outline" size={42} color="#2f5d8a" />
            <Text style={styles.emptyText}>Войдите в аккаунт, чтобы увидеть аналитику</Text>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.iconBox}>
                  <Ionicons name="star-outline" size={23} color="#2f5d8a" />
                </View>

                <View style={styles.cardHeaderText}>
                  <Text style={styles.cardTitle}>Индекс качества обслуживания</Text>
                  <Text style={styles.cardSubtitle}>На основе оценок пользователей</Text>
                </View>
              </View>

              {serviceQuality ? (
                <>
                  <Text style={styles.serviceIndexValue}>
                    {serviceQuality.serviceIndex.toFixed(0)}%
                  </Text>

                  <View style={styles.infoBlock}>
                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Средняя оценка</Text>
                      <Text style={styles.infoValue}>
                        {serviceQuality.averageRating.toFixed(2)} / 5
                      </Text>
                    </View>

                    <View style={styles.infoRow}>
                      <Text style={styles.infoLabel}>Оценено заявок</Text>
                      <Text style={styles.infoValue}>{serviceQuality.ratedCount}</Text>
                    </View>
                  </View>
                </>
              ) : (
                <Text style={styles.emptyText}>Пока нет оценок пользователей</Text>
              )}
            </View>

            <View
              style={[
                styles.riskCard,
                {
                  backgroundColor: currentColors.bg,
                  borderColor: currentColors.border,
                },
              ]}
            >
              <View style={styles.riskHeader}>
                <View
                  style={[
                    styles.riskIconBox,
                    { backgroundColor: 'rgba(255,255,255,0.55)' },
                  ]}
                >
                  <Ionicons
                    name={currentColors.icon as any}
                    size={23}
                    color={currentColors.title}
                  />
                </View>

                <View style={styles.cardHeaderText}>
                  <Text style={[styles.riskTitle, { color: currentColors.title }]}>
                    Анализ состояния
                  </Text>
                  <Text style={[styles.riskSubtitle, { color: currentColors.text }]}>
                    Прогноз возможных повторных проблем
                  </Text>
                </View>
              </View>

              {currentRisk ? (
                <>
                  <Text style={[styles.riskLevel, { color: currentColors.title }]}>
                    Уровень риска: {currentRisk.level}
                  </Text>

                  <Text style={[styles.riskMessage, { color: currentColors.text }]}>
                    {currentRisk.message}
                  </Text>

                  <View style={styles.innerBlock}>
                    <Text style={[styles.blockTitle, { color: currentColors.title }]}>
                      Рекомендация
                    </Text>

                    <Text style={[styles.blockText, { color: currentColors.text }]}>
                      {currentRisk.recommendation} Вы можете записаться на полный осмотр квартиры,
                      чтобы заранее выявить скрытые проблемы и предотвратить новые поломки.
                    </Text>

                    <TouchableOpacity
                      style={styles.inspectionButton}
                      onPress={() => router.push('/inspection-request')}
                    >
                      <Text style={styles.inspectionButtonText}>Записаться на осмотр</Text>
                    </TouchableOpacity>
                  </View>

                  <View style={styles.innerBlock}>
                    <Text style={[styles.blockTitle, { color: currentColors.title }]}>
                      Состояние по адресу
                    </Text>

                    <Text style={[styles.blockText, { color: currentColors.text }]}>
                      {currentRisk.houseMessage || 'Данные по дому недоступны'}
                    </Text>
                  </View>
                </>
              ) : (
                <Text style={[styles.riskMessage, { color: currentColors.text }]}>
                  Аналитика пока недоступна
                </Text>
              )}
            </View>
          </>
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
  scrollContent: {
    padding: 20,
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
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    color: '#607d8b',
  },
  serviceIndexValue: {
    fontSize: 38,
    fontWeight: '800',
    color: '#2f5d8a',
    textAlign: 'center',
    marginBottom: 14,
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
    flex: 1,
    textAlign: 'right',
  },
  riskCard: {
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  riskHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  riskIconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  riskTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 4,
  },
  riskSubtitle: {
    fontSize: 13,
  },
  riskLevel: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 8,
  },
  riskMessage: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
  },
  innerBlock: {
    marginTop: 12,
    backgroundColor: 'rgba(255,255,255,0.55)',
    borderRadius: 12,
    padding: 13,
  },
  blockTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 6,
  },
  blockText: {
    fontSize: 14,
    lineHeight: 20,
  },
  inspectionButton: {
    marginTop: 14,
    backgroundColor: '#2f5d8a',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  inspectionButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  emptyBox: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 26,
    alignItems: 'center',
    marginTop: 30,
  },
  emptyText: {
    fontSize: 14,
    color: '#607d8b',
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 10,
  },
});