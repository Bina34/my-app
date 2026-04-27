// app/settings.tsx

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, ThemeMode } from '../_context/ThemeContext';
import { useResponsive } from '../_hooks/useResponsive';

export default function SettingsScreen() {
  const router = useRouter();
  const { themeMode, setThemeMode, theme, isDark } = useTheme();
  const { isMobile, spacing, borderRadius } = useResponsive();

  const themeOptions: {
    value: ThemeMode;
    label: string;
    description: string;
    icon: keyof typeof Ionicons.glyphMap;
  }[] = [
    {
      value: 'light',
      label: 'Светлая',
      description: 'Светлый фон и тёмный текст',
      icon: 'sunny-outline',
    },
    {
      value: 'dark',
      label: 'Тёмная',
      description: 'Тёмный фон для работы вечером',
      icon: 'moon-outline',
    },
    {
      value: 'system',
      label: 'Системная',
      description: 'Использовать настройки устройства',
      icon: 'phone-portrait-outline',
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
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back-outline" size={26} color="#2f5d8a" />
          </TouchableOpacity>

          <Text style={[styles.headerTitle, { color: theme.text }]}>Настройки</Text>

          <View style={{ width: 38 }} />
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderRadius: borderRadius.lg },
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.iconBox}>
              <Ionicons name="color-palette-outline" size={23} color="#2f5d8a" />
            </View>

            <View style={styles.cardHeaderText}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>
                Тема оформления
              </Text>
              <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
                Выберите внешний вид приложения
              </Text>
            </View>
          </View>

          {themeOptions.map((option) => {
            const isActive = themeMode === option.value;

            return (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor: isActive ? '#e4eef6' : theme.input,
                    borderColor: isActive ? '#2f5d8a' : theme.border,
                    borderRadius: borderRadius.md,
                  },
                ]}
                onPress={() => setThemeMode(option.value)}
              >
                <View style={styles.themeIconBox}>
                  <Ionicons name={option.icon} size={22} color="#2f5d8a" />
                </View>

                <View style={styles.themeContent}>
                  <Text style={[styles.themeLabel, { color: theme.text }]}>
                    {option.label}
                  </Text>
                  <Text
                    style={[
                      styles.themeDescription,
                      { color: theme.textSecondary },
                    ]}
                  >
                    {option.description}
                  </Text>
                </View>

                {isActive && (
                  <View style={styles.checkmark}>
                    <Ionicons name="checkmark-outline" size={18} color="#ffffff" />
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderRadius: borderRadius.lg },
          ]}
        >
          <View style={styles.cardHeader}>
            <View style={styles.iconBox}>
              <Ionicons name="information-circle-outline" size={23} color="#2f5d8a" />
            </View>

            <View style={styles.cardHeaderText}>
              <Text style={[styles.cardTitle, { color: theme.text }]}>
                Информация
              </Text>
              <Text style={[styles.cardSubtitle, { color: theme.textSecondary }]}>
                Текущие параметры интерфейса
              </Text>
            </View>
          </View>

          <View style={styles.infoBlock}>
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
                Текущая тема
              </Text>
              <Text style={styles.infoValue}>{isDark ? 'Тёмная' : 'Светлая'}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
                Режим
              </Text>
              <Text style={styles.infoValue}>{themeMode}</Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, { color: theme.textSecondary }]}>
                Размер экрана
              </Text>
              <Text style={styles.infoValue}>
                {isMobile ? 'Смартфон' : 'Планшет/Десктоп'}
              </Text>
            </View>
          </View>

          <Text style={[styles.noteText, { color: theme.textSecondary }]}>
            Настройки сохраняются автоматически и применяются при следующем запуске приложения.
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
    flex: 1,
    textAlign: 'center',
  },
  card: {
    padding: 16,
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
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 13,
    lineHeight: 18,
  },
  themeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
  },
  themeIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#f4f8fb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  themeContent: {
    flex: 1,
  },
  themeLabel: {
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 3,
  },
  themeDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
  checkmark: {
    width: 25,
    height: 25,
    borderRadius: 13,
    backgroundColor: '#2f5d8a',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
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
    flex: 1,
  },
  infoValue: {
    fontSize: 13,
    color: '#263238',
    fontWeight: '800',
    flex: 1,
    textAlign: 'right',
  },
  noteText: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
  },
});