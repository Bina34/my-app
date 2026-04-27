import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Linking,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../_context/AppContext';
import { deleteUserApi } from '../_utils/api';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useAppContext();

  const handleLogout = async () => {
    await logout();
    router.replace('/');
  };

  const handleDeleteAccount = async () => {
    if (!user?.id) {
      Alert.alert('Ошибка', 'Не удалось определить пользователя');
      return;
    }

    if (typeof window !== 'undefined') {
      const confirmDelete = window.confirm('Удалить аккаунт? Это действие нельзя отменить.');
      if (!confirmDelete) return;

      try {
        await deleteUserApi(Number(user.id));
        await logout();
        window.alert('Аккаунт удалён');
        router.replace('/');
      } catch (error) {
        console.error('Ошибка удаления аккаунта:', error);
        window.alert('Не удалось удалить аккаунт');
      }

      return;
    }

    Alert.alert(
      'Удалить аккаунт?',
      'Это действие нельзя отменить. Аккаунт и связанные данные будут удалены.',
      [
        { text: 'Отмена', style: 'cancel' },
        {
          text: 'Удалить',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteUserApi(Number(user.id));
              await logout();
              Alert.alert('Готово', 'Аккаунт удалён');
              router.replace('/');
            } catch (error) {
              console.error('Ошибка удаления аккаунта:', error);
              Alert.alert('Ошибка', 'Не удалось удалить аккаунт');
            }
          },
        },
      ]
    );
  };

  const getInitial = () => {
    if (!user?.name) return 'П';
    return user.name.charAt(0).toUpperCase();
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.guestContainer}>
          <View style={styles.guestIconBox}>
            <Ionicons name="person-outline" size={38} color="#2f5d8a" />
          </View>

          <Text style={styles.guestTitle}>Вы не авторизованы</Text>
          <Text style={styles.guestText}>
            Войдите в аккаунт или зарегистрируйтесь, чтобы пользоваться сервисом.
          </Text>

          <TouchableOpacity style={styles.button} onPress={() => router.push('/login')}>
            <Text style={styles.buttonText}>Войти</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={() => router.push('/register')}
          >
            <Text style={styles.buttonText}>Регистрация</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const profileRows = [
    { label: 'ФИО', value: user.name || '—' },
    { label: 'Email', value: user.email || '—' },
    { label: 'Телефон', value: user.phone || '—' },
    { label: 'Лицевой счёт', value: user.account_number || '—' },
  ];

  const addressRows = [
    { label: 'Адрес', value: user.address || '—' },
    { label: 'Квартира', value: user.apartment || '—' },
    { label: 'Подъезд', value: user.entrance || '—' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back-outline" size={26} color="#2f5d8a" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Профиль</Text>

          <View style={{ width: 38 }} />
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatarSection}>
            {user.photo && typeof user.photo === 'string' && user.photo.trim().length > 0 ? (
              <Image source={{ uri: user.photo }} style={styles.avatarImage} resizeMode="cover" />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{getInitial()}</Text>
              </View>
            )}

            <View style={styles.profileHeaderText}>
              <Text style={styles.userName}>{user.name || 'Без имени'}</Text>
              <Text style={styles.userSubtitle}>Личный кабинет жильца</Text>
            </View>
          </View>

          {user.photo &&
            typeof user.photo === 'string' &&
            user.photo.startsWith('http') && (
              <TouchableOpacity
                style={styles.photoLink}
                onPress={() => {
                  Alert.alert('Фото', 'Открыть фото в браузере?', [
                    { text: 'Отмена', style: 'cancel' },
                    { text: 'Открыть', onPress: () => Linking.openURL(user.photo!) },
                  ]);
                }}
              >
                <Ionicons name="image-outline" size={18} color="#2f5d8a" />
                <Text style={styles.photoLinkText}>Открыть фото</Text>
              </TouchableOpacity>
            )}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconBox}>
              <Ionicons name="person-outline" size={23} color="#2f5d8a" />
            </View>

            <View>
              <Text style={styles.cardTitle}>Личные данные</Text>
              <Text style={styles.cardSubtitle}>Информация аккаунта</Text>
            </View>
          </View>

          <View style={styles.infoBlock}>
            {profileRows.map((item) => (
              <View key={item.label} style={styles.infoRow}>
                <Text style={styles.label}>{item.label}</Text>
                <Text style={styles.value}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.iconBox}>
              <Ionicons name="home-outline" size={23} color="#2f5d8a" />
            </View>

            <View>
              <Text style={styles.cardTitle}>Адрес проживания</Text>
              <Text style={styles.cardSubtitle}>Данные для заявок и осмотров</Text>
            </View>
          </View>

          <View style={styles.infoBlock}>
            {addressRows.map((item) => (
              <View key={item.label} style={styles.infoRow}>
                <Text style={styles.label}>{item.label}</Text>
                <Text style={styles.value}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#ffffff" />
          <Text style={styles.logoutButtonText}>Выйти из аккаунта</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount}>
          <Ionicons name="trash-outline" size={20} color="#c62828" />
          <Text style={styles.deleteButtonText}>Удалить аккаунт</Text>
        </TouchableOpacity>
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
  profileCard: {
    backgroundColor: '#2f5d8a',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarImage: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: '#e0e0e0',
  },
  avatarPlaceholder: {
    width: 74,
    height: 74,
    borderRadius: 37,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 30,
    color: '#ffffff',
    fontWeight: '800',
  },
  profileHeaderText: {
    flex: 1,
    marginLeft: 14,
  },
  userName: {
    fontSize: 20,
    fontWeight: '800',
    color: '#ffffff',
    marginBottom: 5,
  },
  userSubtitle: {
    fontSize: 13,
    color: '#eaf2f8',
  },
  photoLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
    alignSelf: 'flex-start',
    gap: 7,
  },
  photoLinkText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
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
  label: {
    fontSize: 13,
    color: '#607d8b',
    flex: 1,
  },
  value: {
    fontSize: 13,
    color: '#263238',
    fontWeight: '800',
    flex: 1.3,
    textAlign: 'right',
  },
  logoutButton: {
    backgroundColor: '#2f5d8a',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  deleteButton: {
    backgroundColor: '#fff0f0',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
  },
  deleteButtonText: {
    color: '#c62828',
    fontSize: 15,
    fontWeight: '800',
  },
  guestContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  guestIconBox: {
    width: 78,
    height: 78,
    borderRadius: 22,
    backgroundColor: '#e4eef6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  guestTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 8,
    textAlign: 'center',
    color: '#263238',
  },
  guestText: {
    fontSize: 14,
    color: '#607d8b',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#2f5d8a',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
    minWidth: 210,
  },
  buttonSecondary: {
    backgroundColor: '#607d8b',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
});