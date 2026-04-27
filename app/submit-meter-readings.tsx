import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../_context/AppContext';

const API_URL = 'http://192.168.0.18:3000';

export default function SubmitMeterReadingsScreen() {
  const router = useRouter();
  const { user } = useAppContext();

  const [meterNumber, setMeterNumber] = useState('');
  const [coldWater, setColdWater] = useState('');
  const [hotWater, setHotWater] = useState('');
  const [electricity, setElectricity] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!user?.id) {
      Alert.alert('Ошибка', 'Пользователь не авторизован');
      return;
    }

    if (!meterNumber.trim()) {
      Alert.alert('Ошибка', 'Введите номер счётчика');
      return;
    }

    if (!coldWater && !hotWater && !electricity) {
      Alert.alert('Ошибка', 'Введите хотя бы одно значение');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/meter-readings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: Number(user.id),
          meter_number: meterNumber.trim(),
          cold_water: coldWater.trim(),
          hot_water: hotWater.trim(),
          electricity: electricity.trim(),
        }),
      });

      if (!response.ok) {
        throw new Error('Ошибка отправки');
      }

      Alert.alert('Готово', 'Показания успешно переданы', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error) {
      console.error(error);
      Alert.alert('Ошибка', 'Не удалось отправить показания');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back-outline" size={26} color="#2f5d8a" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Передать показания</Text>

          <View style={{ width: 38 }} />
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoIconBox}>
            <Ionicons name="speedometer-outline" size={24} color="#ffffff" />
          </View>

          <View style={styles.infoContent}>
            <Text style={styles.infoTitle}>Показания счётчиков</Text>
            <Text style={styles.infoText}>
              Укажите номер счётчика и актуальные значения. Данные сохранятся в истории показаний.
            </Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Данные счётчика</Text>

          <Text style={styles.label}>Номер счётчика</Text>
          <TextInput
            style={styles.input}
            placeholder="Например: 345678"
            placeholderTextColor="#8a8a8a"
            value={meterNumber}
            onChangeText={setMeterNumber}
          />

          <Text style={styles.sectionTitle}>Показания</Text>

          <View style={styles.inputGroup}>
            <View style={styles.inputIconBox}>
              <Ionicons name="water-outline" size={20} color="#2f5d8a" />
            </View>
            <View style={styles.inputContent}>
              <Text style={styles.label}>Холодная вода</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={coldWater}
                onChangeText={setColdWater}
                placeholder="Введите значение"
                placeholderTextColor="#8a8a8a"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.inputIconBox}>
              <Ionicons name="water" size={20} color="#2f5d8a" />
            </View>
            <View style={styles.inputContent}>
              <Text style={styles.label}>Горячая вода</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={hotWater}
                onChangeText={setHotWater}
                placeholder="Введите значение"
                placeholderTextColor="#8a8a8a"
              />
            </View>
          </View>

          <View style={styles.inputGroup}>
            <View style={styles.inputIconBox}>
              <Ionicons name="flash-outline" size={20} color="#2f5d8a" />
            </View>
            <View style={styles.inputContent}>
              <Text style={styles.label}>Электроэнергия</Text>
              <TextInput
                style={styles.input}
                keyboardType="numeric"
                value={electricity}
                onChangeText={setElectricity}
                placeholder="Введите значение"
                placeholderTextColor="#8a8a8a"
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? 'Отправка...' : 'Передать показания'}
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
  content: {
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
  formCard: {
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
    marginBottom: 7,
    fontSize: 13,
    color: '#607d8b',
    fontWeight: '700',
  },
  input: {
    backgroundColor: '#f4f8fb',
    padding: 13,
    borderRadius: 12,
    fontSize: 15,
    color: '#263238',
    borderWidth: 1,
    borderColor: '#dfe8ee',
  },
  inputGroup: {
    flexDirection: 'row',
    marginBottom: 14,
    alignItems: 'flex-start',
  },
  inputIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#e4eef6',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 25,
  },
  inputContent: {
    flex: 1,
  },
  button: {
    marginTop: 20,
    backgroundColor: '#2f5d8a',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#9db6ca',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
});