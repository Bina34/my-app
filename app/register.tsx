import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Alert,
  Image,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { registerApi } from '../_utils/api';
import { useAppContext } from '../_context/AppContext';

export default function RegisterScreen() {
  const router = useRouter();
  const { setUser } = useAppContext();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('+7 (');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [entrance, setEntrance] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);

  const [nameError, setNameError] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [addressError, setAddressError] = useState('');
  const [apartmentError, setApartmentError] = useState('');
  const [entranceError, setEntranceError] = useState('');
  const [accountNumberError, setAccountNumberError] = useState('');

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('Нужен доступ', 'Разрешите доступ к галерее в настройках');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets?.[0]?.uri) {
      setPhoto(result.assets[0].uri);
    }
  };

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '');

    let normalized = digits;
    if (normalized.startsWith('8')) normalized = '7' + normalized.slice(1);
    if (!normalized.startsWith('7')) normalized = '7' + normalized;

    const only = normalized.slice(0, 11);

    let result = '+7';
    if (only.length > 1) result += ` (${only.slice(1, 4)}`;
    if (only.length >= 4) result += ')';
    if (only.length > 4) result += ` ${only.slice(4, 7)}`;
    if (only.length > 7) result += `-${only.slice(7, 9)}`;
    if (only.length > 9) result += `-${only.slice(9, 11)}`;

    return result;
  };

  const validateName = (value: string) => {
    if (!value.trim()) return 'ФИО обязательно';
    if (value.trim().length < 2) return 'Минимум 2 символа';
    return '';
  };

  const validatePhone = (value: string) => {
    const phoneRegex = /^\+7\s\(\d{3}\)\s\d{3}-\d{2}-\d{2}$/;
    if (!value.trim()) return 'Телефон обязателен';
    if (!phoneRegex.test(value.trim())) return 'Формат: +7 (999) 123-45-67';
    return '';
  };

  const validateEmail = (value: string) => {
    if (!value.trim()) return 'Email обязателен';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
      return 'Введите корректный email';
    }
    return '';
  };

  const validatePassword = (value: string) => {
    if (!value.trim()) return 'Пароль обязателен';
    if (value.trim().length < 6) return 'Пароль должен содержать минимум 6 символов';
    return '';
  };

  const validateRequired = (value: string, message: string) => {
    if (!value.trim()) return message;
    return '';
  };

  const validateAccountNumber = (value: string) => {
    if (!value.trim()) return 'Лицевой счёт обязателен';
    if (value.trim().length < 4) return 'Введите корректный лицевой счёт';
    return '';
  };

  const handleSubmit = async () => {
    const newNameError = validateName(name);
    const newPhoneError = validatePhone(phone);
    const newEmailError = validateEmail(email);
    const newPasswordError = validatePassword(password);
    const newAddressError = validateRequired(address, 'Адрес обязателен');
    const newApartmentError = validateRequired(apartment, 'Квартира обязательна');
    const newEntranceError = validateRequired(entrance, 'Подъезд обязателен');
    const newAccountNumberError = validateAccountNumber(accountNumber);

    setNameError(newNameError);
    setPhoneError(newPhoneError);
    setEmailError(newEmailError);
    setPasswordError(newPasswordError);
    setAddressError(newAddressError);
    setApartmentError(newApartmentError);
    setEntranceError(newEntranceError);
    setAccountNumberError(newAccountNumberError);

    if (
      newNameError ||
      newPhoneError ||
      newEmailError ||
      newPasswordError ||
      newAddressError ||
      newApartmentError ||
      newEntranceError ||
      newAccountNumberError
    ) {
      return;
    }

    try {
      const userData = {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password: password.trim(),
        photo: photo || null,
        address: address.trim(),
        apartment: apartment.trim(),
        entrance: entrance.trim(),
        account_number: accountNumber.trim(),
      };

      const user = await registerApi(userData);

      if (user && user.id) {
        const userWithPhoto = { ...user, photo: user.photo || photo };

        await AsyncStorage.setItem('current_user', JSON.stringify(userWithPhoto));
        setUser(userWithPhoto);

        Alert.alert('Успешно', 'Регистрация завершена', [
          { text: 'OK', onPress: () => router.replace('/') },
        ]);
      }
    } catch (error) {
      console.error('Ошибка регистрации:', error);
      Alert.alert(
        'Ошибка',
        'Не удалось зарегистрироваться. Проверьте адрес, квартиру и лицевой счёт.'
      );
    }
  };

  const renderInput = (
    label: string,
    value: string,
    onChangeText: (value: string) => void,
    error: string,
    placeholder: string,
    options?: {
      keyboardType?: 'default' | 'email-address' | 'phone-pad' | 'number-pad';
      secureTextEntry?: boolean;
      autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
      autoCorrect?: boolean;
    }
  ) => (
    <>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={[styles.input, error ? styles.inputError : null]}
        placeholder={placeholder}
        placeholderTextColor="#8a8a8a"
        value={value}
        onChangeText={onChangeText}
        keyboardType={options?.keyboardType || 'default'}
        secureTextEntry={options?.secureTextEntry}
        autoCapitalize={options?.autoCapitalize}
        autoCorrect={options?.autoCorrect}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back-outline" size={26} color="#2f5d8a" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Регистрация</Text>

          <View style={{ width: 38 }} />
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoIconBox}>
            <Ionicons name="person-add-outline" size={24} color="#ffffff" />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Создание аккаунта</Text>
            <Text style={styles.infoText}>
              Данные нужны для привязки профиля к адресу и проверки лицевого счёта.
            </Text>
          </View>
        </View>

        <View style={styles.form}>
          <View style={styles.photoSection}>
            <TouchableOpacity style={styles.photoButton} onPress={pickImage}>
              {photo ? (
                <Image source={{ uri: photo }} style={styles.photoPreview} resizeMode="cover" />
              ) : (
                <View style={styles.photoPlaceholder}>
                  <Ionicons name="camera-outline" size={30} color="#2f5d8a" />
                  <Text style={styles.photoPlaceholderText}>Фото профиля</Text>
                </View>
              )}
            </TouchableOpacity>

            {photo ? (
              <TouchableOpacity onPress={() => setPhoto(null)}>
                <Text style={styles.photoRemove}>Удалить фото</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <Text style={styles.sectionTitle}>Личные данные</Text>

          {renderInput('ФИО', name, (value) => {
            setName(value);
            setNameError(validateName(value));
          }, nameError, 'Введите полное имя')}

          {renderInput('Телефон', phone, (value) => {
            const formatted = formatPhone(value);
            setPhone(formatted);
            setPhoneError(validatePhone(formatted));
          }, phoneError, '+7 (999) 123-45-67', { keyboardType: 'phone-pad' })}

          {renderInput('Email', email, (value) => {
            setEmail(value);
            setEmailError(validateEmail(value));
          }, emailError, 'email@example.com', {
            keyboardType: 'email-address',
            autoCapitalize: 'none',
            autoCorrect: false,
          })}

          {renderInput('Пароль', password, (value) => {
            setPassword(value);
            setPasswordError(validatePassword(value));
          }, passwordError, 'Минимум 6 символов', { secureTextEntry: true })}

          <Text style={styles.sectionTitle}>Адрес и верификация</Text>

          {renderInput('Адрес', address, (value) => {
            setAddress(value);
            setAddressError(validateRequired(value, 'Адрес обязателен'));
          }, addressError, 'Например: г. Казань, ул. Яруллина, д. 4')}

          {renderInput('Квартира', apartment, (value) => {
            setApartment(value);
            setApartmentError(validateRequired(value, 'Квартира обязательна'));
          }, apartmentError, 'Например: 502', { keyboardType: 'number-pad' })}

          {renderInput('Подъезд', entrance, (value) => {
            setEntrance(value);
            setEntranceError(validateRequired(value, 'Подъезд обязателен'));
          }, entranceError, 'Например: 2', { keyboardType: 'number-pad' })}

          {renderInput('Лицевой счёт', accountNumber, (value) => {
            setAccountNumber(value);
            setAccountNumberError(validateAccountNumber(value));
          }, accountNumberError, 'Введите лицевой счёт', { keyboardType: 'number-pad' })}

          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitButtonText}>Зарегистрироваться</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/login')}>
            <Text style={styles.loginLink}>Уже есть аккаунт? Войти</Text>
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
  label: {
    fontSize: 13,
    color: '#607d8b',
    fontWeight: '700',
    marginBottom: 7,
  },
  input: {
    backgroundColor: '#f4f8fb',
    padding: 13,
    borderRadius: 12,
    fontSize: 15,
    color: '#263238',
    borderWidth: 1,
    borderColor: '#dfe8ee',
    marginBottom: 5,
  },
  inputError: {
    borderColor: '#c62828',
  },
  errorText: {
    color: '#c62828',
    fontSize: 12,
    marginBottom: 6,
    fontWeight: '600',
  },
  photoSection: {
    alignItems: 'center',
    marginBottom: 8,
  },
  photoButton: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#e4eef6',
    marginBottom: 10,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPreview: {
    width: 112,
    height: 112,
    borderRadius: 56,
  },
  photoPlaceholder: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: '#e4eef6',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  photoPlaceholderText: {
    color: '#2f5d8a',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 6,
    fontWeight: '700',
  },
  photoRemove: {
    color: '#c62828',
    fontSize: 13,
    marginTop: 2,
    textAlign: 'center',
    fontWeight: '700',
  },
  submitButton: {
    backgroundColor: '#2f5d8a',
    padding: 15,
    borderRadius: 12,
    marginTop: 24,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  loginLink: {
    textAlign: 'center',
    color: '#2f5d8a',
    marginTop: 15,
    fontSize: 14,
    fontWeight: '700',
  },
});