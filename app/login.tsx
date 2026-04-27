import React, { useState } from 'react';
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { loginApi } from '../_utils/api';
import { useAppContext } from '../_context/AppContext';

export default function LoginScreen() {
  const router = useRouter();
  const { setUser } = useAppContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const validateEmail = (value: string): string => {
    if (!value.trim()) return 'Email обязателен';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
      return 'Введите корректный email';
    }
    return '';
  };

  const validatePassword = (value: string): string => {
    if (!value.trim()) return 'Пароль обязателен';
    if (value.trim().length < 6) return 'Пароль должен содержать минимум 6 символов';
    return '';
  };

  const handleSubmit = async () => {
    const newEmailError = validateEmail(email);
    const newPasswordError = validatePassword(password);

    setEmailError(newEmailError);
    setPasswordError(newPasswordError);

    if (newEmailError || newPasswordError) return;

    try {
      const user = await loginApi(email.trim(), password.trim());

      if (user && user.id) {
        await AsyncStorage.setItem('current_user', JSON.stringify(user));
        setUser(user);

        Alert.alert('Успешно', `С возвращением, ${user.name}!`, [
          { text: 'OK', onPress: () => router.replace('/') },
        ]);
      } else {
        Alert.alert('Ошибка', 'Неверный email или пароль');
      }
    } catch (error) {
      console.error('Ошибка входа:', error);
      Alert.alert('Ошибка', 'Не удалось войти');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.headerCard}>
          <View style={styles.iconBox}>
            <Ionicons name="person-circle-outline" size={34} color="#ffffff" />
          </View>

          <Text style={styles.title}>Вход в аккаунт</Text>
          <Text style={styles.subtitle}>
            Войдите, чтобы подать заявку, передать показания и отслеживать обращения.
          </Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, emailError ? styles.inputError : null]}
            placeholder="email@example.com"
            placeholderTextColor="#8a8a8a"
            value={email}
            onChangeText={(value) => {
              setEmail(value);
              setEmailError(validateEmail(value));
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {emailError ? <Text style={styles.errorText}>{emailError}</Text> : null}

          <Text style={styles.label}>Пароль</Text>
          <TextInput
            style={[styles.input, passwordError ? styles.inputError : null]}
            placeholder="Введите пароль"
            placeholderTextColor="#8a8a8a"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setPasswordError(validatePassword(value));
            }}
            secureTextEntry
          />
          {passwordError ? <Text style={styles.errorText}>{passwordError}</Text> : null}

          <TouchableOpacity style={styles.button} onPress={handleSubmit}>
            <Text style={styles.buttonText}>Войти</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push('/register')}>
            <Text style={styles.link}>Нет аккаунта? Зарегистрироваться</Text>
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
    justifyContent: 'center',
    flexGrow: 1,
  },
  headerCard: {
    backgroundColor: '#2f5d8a',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
  },
  iconBox: {
    width: 62,
    height: 62,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    fontSize: 23,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
    color: '#ffffff',
  },
  subtitle: {
    fontSize: 14,
    color: '#eaf2f8',
    textAlign: 'center',
    lineHeight: 20,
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
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#607d8b',
    marginBottom: 7,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#f4f8fb',
    padding: 13,
    borderRadius: 12,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: '#dfe8ee',
    fontSize: 15,
    color: '#263238',
  },
  inputError: {
    borderColor: '#c62828',
  },
  errorText: {
    color: '#c62828',
    fontSize: 12,
    marginBottom: 8,
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#2f5d8a',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 18,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  link: {
    textAlign: 'center',
    color: '#2f5d8a',
    marginTop: 16,
    fontSize: 14,
    fontWeight: '700',
  },
});