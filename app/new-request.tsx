import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  TextInput,
  Keyboard,
  Alert,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../_context/AppContext';
import {
  createApplication,
  fetchTodayWorkloadAnalyticsApi,
} from '../_utils/api';
import * as ImagePicker from 'expo-image-picker';
import {
  sendNotification,
  scheduleNotification,
  requestNotificationPermissions,
} from '../_utils/notifications';

type TodayWorkloadData = {
  total: number;
  workload: {
    type: string;
    count: number;
    percent: number;
  }[];
  topService: {
    type: string;
    count: number;
    percent: number;
  } | null;
  conclusion: string;
  delayMessage: string | null;
};

type ServiceOption = {
  type: string;
  icon: string;
  title: string;
  description: string;
  iconName: keyof typeof Ionicons.glyphMap;
};

export default function NewRequestScreen() {
  const router = useRouter();
  const { applications, setApplications, user } = useAppContext();

  const [todayWorkload, setTodayWorkload] = useState<TodayWorkloadData | null>(null);
  const [serviceType, setServiceType] = useState('');
  const [description, setDescription] = useState('');
  const [visitDate, setVisitDate] = useState('');
  const [visitTimeFrom, setVisitTimeFrom] = useState('');
  const [visitTimeTo, setVisitTimeTo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);

  const serviceTypeMap: Record<string, ServiceOption> = {
    plumber: {
      type: 'Сантехник',
      icon: '',
      title: 'Сантехнические работы',
      description: 'Протечки, засоры, слабый напор воды',
      iconName: 'water-outline',
    },
    electrician: {
      type: 'Электрик',
      icon: '',
      title: 'Электромонтажные работы',
      description: 'Розетки, освещение, проблемы с проводкой',
      iconName: 'flash-outline',
    },
    emergency: {
      type: 'Аварийная служба',
      icon: '',
      title: 'Аварийное обслуживание',
      description: 'Срочные ситуации, требующие быстрого реагирования',
      iconName: 'warning-outline',
    },
  };

  const convertToBase64 = async (uri: string): Promise<string> => {
    const response = await fetch(uri);
    const blob = await response.blob();

    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('Ошибка', 'Нужен доступ к галерее для выбора фото');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.5,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      try {
        const base64 = await convertToBase64(result.assets[0].uri);
        setPhoto(base64);
      } catch (error) {
        console.error('Ошибка конвертации фото:', error);
        Alert.alert('Ошибка', 'Не удалось обработать фото');
      }
    }
  };

  const loadTodayWorkload = async () => {
    try {
      const data = await fetchTodayWorkloadAnalyticsApi();
      setTodayWorkload(data);
    } catch (error) {
      console.error('Ошибка загрузки текущей загруженности:', error);
      setTodayWorkload(null);
    }
  };

  useEffect(() => {
    loadTodayWorkload();
  }, []);

  const validateDescription = (value: string): string => {
    if (!value.trim()) return 'Описание обязательно';
    if (value.trim().length < 10) return 'Минимум 10 символов';
    return '';
  };

  const validateDate = (value: string): string => {
    if (!value.trim()) return 'Дата визита обязательна';
    const dateRegex = /^(\d{2})\.(\d{2})\.(\d{4})$/;
    if (!dateRegex.test(value)) return 'Формат даты: ДД.ММ.ГГГГ';
    return '';
  };

  const validateTime = (value: string): string => {
    if (!value.trim()) return 'Время обязательно';
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(value)) return 'Формат времени: ЧЧ:ММ';
    return '';
  };

  const compareTimes = (from: string, to: string): boolean => {
    const [fromH, fromM] = from.split(':').map(Number);
    const [toH, toM] = to.split(':').map(Number);

    return fromH * 60 + fromM < toH * 60 + toM;
  };

  const validateForm = (): boolean => {
    if (!serviceType) {
      Alert.alert('Ошибка', 'Выберите тип услуги');
      return false;
    }

    const descError = validateDescription(description);
    if (descError) {
      Alert.alert('Ошибка', descError);
      return false;
    }

    const dateError = validateDate(visitDate);
    if (dateError) {
      Alert.alert('Ошибка', dateError);
      return false;
    }

    const timeFromError = validateTime(visitTimeFrom);
    if (timeFromError) {
      Alert.alert('Ошибка', `Время "с": ${timeFromError}`);
      return false;
    }

    const timeToError = validateTime(visitTimeTo);
    if (timeToError) {
      Alert.alert('Ошибка', `Время "до": ${timeToError}`);
      return false;
    }

    if (!compareTimes(visitTimeFrom, visitTimeTo)) {
      Alert.alert('Ошибка', 'Время начала должно быть меньше времени окончания');
      return false;
    }

    return true;
  };

  const formatDate = (value: string): string => {
    const digits = value.replace(/\D/g, '').slice(0, 8);

    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
    return `${digits.slice(0, 2)}.${digits.slice(2, 4)}.${digits.slice(4, 8)}`;
  };

  const formatTime = (value: string): string => {
    const digits = value.replace(/\D/g, '').slice(0, 4);

    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}:${digits.slice(2, 4)}`;
  };

  const getReminderDate = (dateStr: string, timeFrom: string): Date | null => {
    try {
      const [day, month, year] = dateStr.split('.').map(Number);
      const [hours, minutes] = timeFrom.split(':').map(Number);

      const visitDate = new Date(year, month - 1, day, hours, minutes, 0);
      const reminderDate = new Date(visitDate.getTime() - 60 * 60 * 1000);

      if (isNaN(reminderDate.getTime())) return null;
      return reminderDate;
    } catch {
      return null;
    }
  };

  const handleSubmit = async () => {
    Keyboard.dismiss();

    if (!validateForm()) return;

    if (!user?.id) {
      Alert.alert('Ошибка', 'Пользователь не авторизован');
      return;
    }

    setIsSubmitting(true);

    try {
      const service = serviceTypeMap[serviceType];

      if (!service) {
        Alert.alert('Ошибка', 'Неверный тип услуги');
        return;
      }

      const fullAddress = [
        user.address,
        user.apartment ? `кв. ${user.apartment}` : '',
        user.entrance ? `подъезд ${user.entrance}` : '',
      ]
        .filter(Boolean)
        .join(', ');

      const newApplication = {
        user_id: Number(user.id),
        applicant_name: user.name,
        type: service.type,
        icon: service.icon,
        description: description.trim(),
        visit_date: visitDate,
        visit_time_from: visitTimeFrom,
        visit_time_to: visitTimeTo,
        status: 'В обработке',
        priority: serviceType === 'emergency' ? 'Высокий' : 'Обычный',
        address: fullAddress || 'Адрес не указан',
        contact: user.phone || user.email,
        photo: photo ?? null,
      };

      const createdApp = await createApplication(newApplication);

      if (createdApp && createdApp.id) {
        setApplications([createdApp, ...applications]);

        await requestNotificationPermissions();

        await sendNotification(
          'Заявка принята',
          'Ваша заявка зарегистрирована и принята в обработку',
          { applicationId: createdApp.id, type: 'application_created' }
        );

        const reminderDate = getReminderDate(visitDate, visitTimeFrom);

        if (reminderDate && reminderDate.getTime() > Date.now()) {
          await scheduleNotification(
            'Напоминание о визите',
            'Через 1 час ожидается визит мастера',
            reminderDate,
            { applicationId: createdApp.id, type: 'visit_reminder' }
          );
        }

        Alert.alert('Заявка создана', 'Данные успешно сохранены.', [
          {
            text: 'OK',
            onPress: () => {
              setDescription('');
              setVisitDate('');
              setVisitTimeFrom('');
              setVisitTimeTo('');
              setServiceType('');
              setPhoto(null);
              router.push('/applications');
            },
          },
        ]);
      }
    } catch (error) {
      console.error('Ошибка создания заявки:', error);
      Alert.alert('Ошибка', 'Не удалось создать заявку');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back-outline" size={26} color="#2f5d8a" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Новая заявка</Text>

          <View style={{ width: 38 }} />
        </View>

        {todayWorkload && (
          <View style={styles.workloadWarningBox}>
            <View style={styles.warningHeader}>
              <Ionicons name="time-outline" size={20} color="#8a5a00" />
              <Text style={styles.workloadWarningTitle}>Текущая загруженность служб</Text>
            </View>

            <Text style={styles.workloadWarningText}>{todayWorkload.conclusion}</Text>

            {todayWorkload.delayMessage && (
              <Text style={styles.workloadWarningText}>{todayWorkload.delayMessage}</Text>
            )}
          </View>
        )}

        <View style={styles.form}>
          <Text style={styles.sectionTitle}>Тип услуги</Text>

          {Object.entries(serviceTypeMap).map(([key, service]) => {
            const isActive = serviceType === key;

            return (
              <TouchableOpacity
                key={key}
                style={[styles.serviceButton, isActive && styles.serviceButtonActive]}
                onPress={() => setServiceType(key)}
              >
                <View style={[styles.serviceIconBox, isActive && styles.serviceIconBoxActive]}>
                  <Ionicons
                    name={service.iconName}
                    size={22}
                    color={isActive ? '#ffffff' : '#2f5d8a'}
                  />
                </View>

                <View style={styles.serviceContent}>
                  <Text style={[styles.serviceText, isActive && styles.serviceTextActive]}>
                    {service.title}
                  </Text>
                  <Text
                    style={[
                      styles.serviceDescription,
                      isActive && styles.serviceDescriptionActive,
                    ]}
                  >
                    {service.description}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })}

          <Text style={styles.sectionTitle}>Описание проблемы</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Кратко опишите проблему"
            placeholderTextColor="#8a8a8a"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />

          <Text style={styles.sectionTitle}>Фото проблемы</Text>
          <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
            {photo ? (
              <Image source={{ uri: photo }} style={styles.photoPreview} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="camera-outline" size={30} color="#2f5d8a" />
                <Text style={styles.photoText}>Добавить фото</Text>
              </View>
            )}
          </TouchableOpacity>

          {photo && (
            <TouchableOpacity onPress={() => setPhoto(null)} style={styles.removePhotoBtn}>
              <Text style={styles.removePhotoText}>Удалить фото</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.sectionTitle}>Дата визита мастера</Text>
          <TextInput
            style={styles.dateTimeInput}
            placeholder="ДД.ММ.ГГГГ"
            placeholderTextColor="#8a8a8a"
            value={visitDate}
            onChangeText={(value) => setVisitDate(formatDate(value))}
            keyboardType="number-pad"
          />

          <Text style={styles.sectionTitle}>Время визита мастера</Text>
          <View style={styles.dateTimeContainer}>
            <View style={styles.dateTimeGroup}>
              <Text style={styles.dateTimeLabel}>С</Text>
              <TextInput
                style={styles.dateTimeInput}
                placeholder="13:00"
                placeholderTextColor="#8a8a8a"
                value={visitTimeFrom}
                onChangeText={(value) => setVisitTimeFrom(formatTime(value))}
                keyboardType="number-pad"
              />
            </View>

            <View style={styles.dateTimeGroup}>
              <Text style={styles.dateTimeLabel}>До</Text>
              <TextInput
                style={styles.dateTimeInput}
                placeholder="17:00"
                placeholderTextColor="#8a8a8a"
                value={visitTimeTo}
                onChangeText={(value) => setVisitTimeTo(formatTime(value))}
                keyboardType="number-pad"
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Отправка...' : 'Подать заявку'}
            </Text>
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
  workloadWarningBox: {
    backgroundColor: '#fff7df',
    borderColor: '#efd48a',
    borderWidth: 1,
    borderRadius: 14,
    padding: 15,
    marginBottom: 16,
  },
  warningHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 7,
  },
  workloadWarningTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#8a5a00',
    marginLeft: 8,
  },
  workloadWarningText: {
    fontSize: 14,
    color: '#6f4a00',
    lineHeight: 20,
    marginTop: 3,
  },
  form: {
    backgroundColor: '#ffffff',
    padding: 18,
    borderRadius: 16,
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
    marginTop: 16,
  },
  serviceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#f4f8fb',
    borderRadius: 13,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#dfe8ee',
  },
  serviceButtonActive: {
    backgroundColor: '#2f5d8a',
    borderColor: '#2f5d8a',
  },
  serviceIconBox: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#e4eef6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 13,
  },
  serviceIconBoxActive: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  serviceContent: {
    flex: 1,
  },
  serviceText: {
    fontSize: 15,
    color: '#263238',
    fontWeight: '800',
    marginBottom: 4,
  },
  serviceTextActive: {
    color: '#ffffff',
  },
  serviceDescription: {
    fontSize: 13,
    color: '#607d8b',
    lineHeight: 18,
  },
  serviceDescriptionActive: {
    color: '#eaf2f8',
  },
  textInput: {
    backgroundColor: '#f4f8fb',
    padding: 13,
    borderRadius: 12,
    fontSize: 15,
    color: '#263238',
    minHeight: 105,
    borderWidth: 1,
    borderColor: '#dfe8ee',
  },
  photoButton: {
    backgroundColor: '#f4f8fb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#dfe8ee',
    overflow: 'hidden',
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  photoPreview: {
    width: 112,
    height: 112,
    borderRadius: 12,
  },
  photoPlaceholder: {
    width: 112,
    height: 112,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f4f8fb',
  },
  photoText: {
    fontSize: 13,
    color: '#607d8b',
    marginTop: 7,
    fontWeight: '600',
  },
  removePhotoBtn: {
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  removePhotoText: {
    fontSize: 13,
    color: '#c62828',
    fontWeight: '700',
  },
  dateTimeContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  dateTimeGroup: {
    flex: 1,
  },
  dateTimeLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#455a64',
    marginBottom: 6,
  },
  dateTimeInput: {
    backgroundColor: '#f4f8fb',
    padding: 13,
    borderRadius: 12,
    fontSize: 15,
    color: '#263238',
    borderWidth: 1,
    borderColor: '#dfe8ee',
  },
  submitButton: {
    backgroundColor: '#2f5d8a',
    padding: 16,
    borderRadius: 12,
    marginTop: 26,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#9db6ca',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
});