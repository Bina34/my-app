import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../_context/AppContext';
import { useTheme } from '../_context/ThemeContext';
import { useResponsive } from '../_hooks/useResponsive';
import { fetchRecommendationsApi } from '../_utils/api';

type RecommendationItem = {
  type: string;
  title: string;
  text: string;
};

type RecommendationsData = {
  recommendations: RecommendationItem[];
};

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAppContext();
  const { theme, isDark } = useTheme();
  const { isMobile, spacing, borderRadius } = useResponsive();

  const [recommendationsData, setRecommendationsData] =
    useState<RecommendationsData | null>(null);

  const today = new Date();
  const showMeterReminder = today.getDate() <= 25;

  const getInitial = () => {
    if (!user?.name) return 'П';
    return user.name.charAt(0).toUpperCase();
  };

  const loadRecommendations = async () => {
    if (!user?.id) {
      setRecommendationsData(null);
      return;
    }

    try {
      const data = await fetchRecommendationsApi(Number(user.id));
      setRecommendationsData(data);
    } catch (error) {
      console.error('Ошибка загрузки рекомендаций:', error);
      setRecommendationsData(null);
    }
  };

  useEffect(() => {
    loadRecommendations();
  }, [user?.id]);

  const filteredRecommendations = useMemo(() => {
    if (!recommendationsData?.recommendations) return [];

    return recommendationsData.recommendations.filter(
      (item) =>
        item.text !==
        'Регулярное отслеживание заявок позволяет быстрее решать бытовые проблемы'
    );
  }, [recommendationsData]);

  const actions = [
    {
      title: 'Новая заявка',
      description: 'Сообщить о проблеме или вызвать мастера',
      route: '/new-request',
      icon: 'create-outline',
    },
    {
      title: 'Мои заявки',
      description: 'Проверить статус обращений',
      route: '/applications',
      icon: 'document-text-outline',
    },
    {
      title: 'Показания счетчиков',
      description: 'История переданных показаний',
      route: '/meter-readings',
      icon: 'speedometer-outline',
    },
    {
      title: 'Аналитика',
      description: 'Качество обслуживания и прогноз',
      route: '/analytics',
      icon: 'bar-chart-outline',
    },
    {
      title: 'Уведомления',
      description: 'Сообщения от системы',
      route: '/notifications',
      icon: 'notifications-outline',
    },
    {
      title: 'Настройки',
      description: 'Тема и оформление приложения',
      route: '/settings',
      icon: 'settings-outline',
    },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { padding: isMobile ? spacing.md : spacing.lg },
        ]}
      >
        <View style={styles.header}>
          <View>
            <Text style={[styles.logoText, { color: theme.text }]}>ЖКХ Сервис</Text>
            <Text style={[styles.logoSubtitle, { color: theme.textSecondary }]}>
              Личный кабинет жильца
            </Text>
          </View>

          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => router.push('/profile')}
          >
            {user?.photo ? (
              <Image
                source={{ uri: user.photo }}
                style={styles.profileAvatarImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.profileAvatar}>
                <Text style={styles.profileAvatarText}>{getInitial()}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        <View style={[styles.welcomeCard, { borderRadius: borderRadius.lg }]}>
          <View style={styles.welcomeIconBox}>
            <Ionicons name="home-outline" size={26} color="#ffffff" />
          </View>

          <View style={styles.welcomeContent}>
            <Text style={styles.welcomeTitle}>
              Здравствуйте, {user?.name || 'Гость'}
            </Text>
            <Text style={styles.welcomeSubtitle}>
              Здесь можно подать заявку, передать показания и следить за обращениями.
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.card, borderRadius: borderRadius.lg },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              Рекомендации
            </Text>
            <Ionicons name="bulb-outline" size={20} color="#2f5d8a" />
          </View>

          {showMeterReminder && (
            <View style={styles.recommendationItem}>
              <Text style={[styles.recommendationItemTitle, { color: theme.text }]}>
                Передача показаний
              </Text>

              <Text
                style={[
                  styles.recommendationItemText,
                  { color: theme.textSecondary },
                ]}
              >
                Передайте показания счетчиков до 25 числа текущего месяца, чтобы
                начисления рассчитывались по актуальным данным.
              </Text>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={() => router.push('/submit-meter-readings')}
              >
                <Text style={styles.primaryButtonText}>Передать показания</Text>
              </TouchableOpacity>
            </View>
          )}

          {filteredRecommendations.length > 0 ? (
            filteredRecommendations.map((item, index) => (
              <View key={`${item.type}-${index}`} style={styles.recommendationItem}>
                <Text style={[styles.recommendationItemTitle, { color: theme.text }]}>
                  {item.title}
                </Text>

                <Text
                  style={[
                    styles.recommendationItemText,
                    { color: theme.textSecondary },
                  ]}
                >
                  {item.text}
                </Text>
              </View>
            ))
          ) : !showMeterReminder ? (
            <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
              Персональные рекомендации пока недоступны.
            </Text>
          ) : null}
        </View>

        <View
          style={[
            styles.sectionCard,
            { backgroundColor: theme.card, borderRadius: borderRadius.lg },
          ]}
        >
          <View style={styles.sectionHeader}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              Основные разделы
            </Text>
            <Ionicons name="grid-outline" size={20} color="#2f5d8a" />
          </View>

          {actions.map((item) => (
            <TouchableOpacity
              key={item.route}
              style={[
                styles.actionCard,
                {
                  backgroundColor: isDark ? '#1f2a30' : '#f4f8fb',
                  borderRadius: borderRadius.md,
                },
              ]}
              onPress={() => router.push(item.route as any)}
            >
              <View style={styles.actionIcon}>
                <Ionicons name={item.icon as any} size={22} color="#2f5d8a" />
              </View>

              <View style={styles.actionContent}>
                <Text style={[styles.actionTitle, { color: theme.text }]}>
                  {item.title}
                </Text>
                <Text
                  style={[
                    styles.actionDescription,
                    { color: theme.textSecondary },
                  ]}
                >
                  {item.description}
                </Text>
              </View>

              <Ionicons
                name="chevron-forward-outline"
                size={18}
                color={theme.textSecondary}
              />
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.textSecondary }]}>
            ЖКХ Сервис · версия 1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  scrollContent: {},

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
    paddingTop: 8,
  },

  logoText: {
    fontSize: 24,
    fontWeight: '800',
  },

  logoSubtitle: {
    fontSize: 13,
    marginTop: 3,
  },

  profileButton: {
    padding: 4,
  },

  profileAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2f5d8a',
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileAvatarText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '800',
  },

  profileAvatarImage: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },

  welcomeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2f5d8a',
    padding: 18,
    marginBottom: 18,
  },

  welcomeIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  welcomeContent: {
    flex: 1,
  },

  welcomeTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 6,
  },

  welcomeSubtitle: {
    fontSize: 14,
    color: '#eaf2f8',
    lineHeight: 20,
  },

  sectionCard: {
    padding: 18,
    marginBottom: 18,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },

  cardTitle: {
    fontSize: 17,
    fontWeight: '800',
  },

  recommendationItem: {
    backgroundColor: '#f4f8fb',
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2f5d8a',
  },

  recommendationItemTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 6,
  },

  recommendationItemText: {
    fontSize: 13,
    lineHeight: 19,
  },

  primaryButton: {
    marginTop: 12,
    backgroundColor: '#2f5d8a',
    paddingVertical: 11,
    borderRadius: 9,
    alignItems: 'center',
  },

  primaryButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '800',
  },

  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },

  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 10,
  },

  actionIcon: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: '#e4eef6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  actionContent: {
    flex: 1,
  },

  actionTitle: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 4,
  },

  actionDescription: {
    fontSize: 13,
    lineHeight: 18,
  },

  footer: {
    alignItems: 'center',
    paddingVertical: 18,
  },

  footerText: {
    fontSize: 12,
  },
});