import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppContext } from '../_context/AppContext';
import {
  fetchMeterReadingsHistoryApi,
  type MeterReading,
} from '../_utils/api';

export default function MeterReadingsScreen() {
  const router = useRouter();
  const { user } = useAppContext();

  const [loading, setLoading] = useState(true);
  const [readings, setReadings] = useState<MeterReading[]>([]);

  const loadMeterReadings = async () => {
    if (!user?.id) {
      setReadings([]);
      setLoading(false);
      return;
    }

    try {
      const data = await fetchMeterReadingsHistoryApi(Number(user.id));
      setReadings(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Ошибка загрузки показаний:', error);
      setReadings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMeterReadings();
  }, [user?.id]);

  const formatDate = (value?: string) => {
    if (!value) return '—';

    const date = new Date(value);
    if (isNaN(date.getTime())) return value;

    return date.toLocaleString('ru-RU');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <Ionicons name="chevron-back-outline" size={26} color="#2f5d8a" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Показания счетчиков</Text>

          <View style={{ width: 38 }} />
        </View>

        {loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#2f5d8a" />
            <Text style={styles.loadingText}>Загрузка показаний...</Text>
          </View>
        ) : readings.length > 0 ? (
          readings.map((item) => (
            <View key={item.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.iconBox}>
                  <Ionicons name="speedometer-outline" size={23} color="#2f5d8a" />
                </View>

                <View style={styles.cardHeaderText}>
                  <Text style={styles.cardTitle}>Переданные показания</Text>
                  <Text style={styles.cardDate}>{formatDate(item.submitted_at)}</Text>
                </View>
              </View>

              <View style={styles.infoBlock}>
                <View style={styles.row}>
                  <Text style={styles.label}>Номер счетчика</Text>
                  <Text style={styles.value}>{item.meter_number || '—'}</Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>Холодная вода</Text>
                  <Text style={styles.value}>{item.cold_water || '—'}</Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>Горячая вода</Text>
                  <Text style={styles.value}>{item.hot_water || '—'}</Text>
                </View>

                <View style={styles.row}>
                  <Text style={styles.label}>Электроэнергия</Text>
                  <Text style={styles.value}>{item.electricity || '—'}</Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyBox}>
            <View style={styles.emptyIconBox}>
              <Ionicons name="speedometer-outline" size={34} color="#2f5d8a" />
            </View>

            <Text style={styles.emptyTitle}>Показаний пока нет</Text>
            <Text style={styles.emptyText}>
              После передачи показаний здесь появится история отправленных данных.
            </Text>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push('/submit-meter-readings')}
            >
              <Text style={styles.primaryButtonText}>Передать показания</Text>
            </TouchableOpacity>
          </View>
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
  loadingBox: {
    alignItems: 'center',
    marginTop: 40,
  },
  loadingText: {
    marginTop: 10,
    color: '#607d8b',
    fontSize: 15,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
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
  cardDate: {
    fontSize: 13,
    color: '#607d8b',
  },
  infoBlock: {
    backgroundColor: '#f7fafc',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  row: {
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
    flex: 1,
    textAlign: 'right',
  },
  emptyBox: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 26,
    alignItems: 'center',
    marginTop: 30,
  },
  emptyIconBox: {
    width: 66,
    height: 66,
    borderRadius: 18,
    backgroundColor: '#e4eef6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#263238',
    marginBottom: 8,
  },
  emptyText: {
    color: '#607d8b',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 18,
  },
  primaryButton: {
    backgroundColor: '#2f5d8a',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 10,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
});