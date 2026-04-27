import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../_context/AppContext';
import { createApplication, type Application } from '../_utils/api';
import {
  scheduleInspectionReminder,
  requestNotificationPermissions,
} from '../_utils/notifications';

export default function InspectionRequestScreen() {
  const router = useRouter();
  const { user, applications, setApplications } = useAppContext();

  const [visitDate, setVisitDate] = useState('');
  const [visitTimeFrom, setVisitTimeFrom] = useState('');
  const [visitTimeTo, setVisitTimeTo] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmit = async () => {
    if (!user?.id) {
      Alert.alert('Ошибка', 'Пользователь не авторизован');
      return;
    }

    if (!visitDate.trim()) {
      Alert.alert('Ошибка', 'Укажите дату осмотра');
      return;
    }

    if (!visitTimeFrom.trim() || !visitTimeTo.trim()) {
      Alert.alert('Ошибка', 'Укажите время осмотра');
      return;
    }

    const fullAddress = user.address
      ? `${user.address}${user.apartment ? `, кв. ${user.apartment}` : ''}${
          user.entrance ? `, подъезд ${user.entrance}` : ''
        }`
      : 'Адрес не указан';

    const newApplication: Omit<Application, 'id'> = {
      user_id: Number(user.id),
      applicant_name: user.name || '',
      type: 'Комплексный осмотр',
      icon: '',
      description: comment.trim()
        ? `Запрос на комплексный осмотр квартиры. Комментарий: ${comment.trim()}`
        : 'Запрос на комплексный осмотр квартиры',
      visit_date: visitDate.trim(),
      visit_time_from: visitTimeFrom.trim(),
      visit_time_to: visitTimeTo.trim(),
      status: 'В обработке',
      priority: 'Обычный',
      address: fullAddress,
      contact: user.phone || '',
      photo: null,
      rating: null,
    };

    try {
      const createdApp = await createApplication(newApplication);
      setApplications([createdApp, ...applications]);

      await requestNotificationPermissions();
      await scheduleInspectionReminder(visitDate.trim(), visitTimeFrom.trim());

      Alert.alert('Успешно', 'Заявка на комплексный осмотр создана', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error('Ошибка создания заявки на осмотр:', error);
      Alert.alert('Ошибка', 'Не удалось создать заявку');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back-outline" size={26} color="#2f5d8a" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Осмотр квартиры</Text>

          <View style={{ width: 38 }} />
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoIconBox}>
            <Ionicons name="home-outline" size={24} color="#ffffff" />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Комплексный осмотр</Text>
            <Text style={styles.infoText}>
              Специалист проверит основные зоны квартиры и поможет заранее выявить возможные
              неисправности.
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Время визита</Text>

          <Text style={styles.label}>Дата визита</Text>
          <TextInput
            style={styles.input}
            placeholder="Например: 25.04.2026"
            placeholderTextColor="#8a8a8a"
            value={visitDate}
            onChangeText={setVisitDate}
          />

          <View style={styles.timeRow}>
            <View style={styles.timeGroup}>
              <Text style={styles.label}>Время с</Text>
              <TextInput
                style={styles.input}
                placeholder="10:00"
                placeholderTextColor="#8a8a8a"
                value={visitTimeFrom}
                onChangeText={setVisitTimeFrom}
              />
            </View>

            <View style={styles.timeGroup}>
              <Text style={styles.label}>Время до</Text>
              <TextInput
                style={styles.input}
                placeholder="13:00"
                placeholderTextColor="#8a8a8a"
                value={visitTimeTo}
                onChangeText={setVisitTimeTo}
              />
            </View>
          </View>

          <Text style={styles.sectionTitle}>Комментарий</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Например: проверить кухню, ванную и электрику"
            placeholderTextColor="#8a8a8a"
            value={comment}
            onChangeText={setComment}
            multiline
            textAlignVertical="top"
          />

          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitButtonText}>Подтвердить запись</Text>
          </TouchableOpacity>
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
  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#2f5d8a',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  infoIconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  infoContent: {
    flex: 1,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 5,
  },
  infoText: {
    fontSize: 13,
    color: '#eaf2f8',
    lineHeight: 19,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#263238',
    marginBottom: 12,
    marginTop: 8,
  },
  label: {
    fontSize: 13,
    color: '#607d8b',
    fontWeight: '700',
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#f4f8fb',
    borderRadius: 12,
    padding: 13,
    fontSize: 15,
    color: '#263238',
    borderWidth: 1,
    borderColor: '#dfe8ee',
    marginBottom: 14,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  timeGroup: {
    flex: 1,
  },
  textArea: {
    minHeight: 95,
  },
  submitButton: {
    marginTop: 10,
    backgroundColor: '#2f5d8a',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
});