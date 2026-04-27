// app/_utils/api.ts

import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'http://192.168.0.18:3000';

export type UserData = {
  id?: string;
  name: string;
  phone: string;
  email: string;
  password: string;
  address?: string;
  apartment?: string;
  entrance?: string;
  photo?: string | null;
  account_number?: string;
  is_verified?: boolean;
};


export type Application = {
  id?: number;
  user_id: number;
  applicant_name?: string;
  type: string;
  icon: string;
  description: string;
  visit_date: string;
  visit_time_from: string;
  visit_time_to: string;
  status: string;
  priority?: string;
  address: string;
  contact: string;
  photo?: string | null;
  rating?: number | null;
  created_at?: string;
  updated_at?: string;
};


export type MeterReading = {
  id?: number;
  user_id: number;
  meter_number?: string | null;
  cold_water?: string | null;
  hot_water?: string | null;
  electricity?: string | null;
  submitted_at?: string;
};

export const fetchMeterReadingsHistoryApi = async (
  userId: number
): Promise<MeterReading[]> => {
  const response = await fetch(
    `${API_URL}/meter-readings/history/${userId}`
  );

  if (!response.ok) {
    throw new Error('Не удалось загрузить историю показаний');
  }

  return await response.json();
};


export const fetchLatestMeterReadingsApi = async (
  userId: number
): Promise<MeterReading | null> => {
  const response = await fetch(`${API_URL}/meter-readings/latest/${userId}`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить последние показания');
  }

  return await response.json();
};

// ===== USERS =====
export const loginApi = async (email: string, password: string): Promise<UserData | null> => {
  const response = await fetch(`${API_URL}/users/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    return null;
  }

  return await response.json();
};

export const registerApi = async (userData: UserData): Promise<UserData> => {
  const response = await fetch(`${API_URL}/users/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Ошибка ответа сервера:', errorText);
    throw new Error('Ошибка регистрации');
  }

  return await response.json();
};

// ✅ ИСПРАВЛЕНО
export const logoutUser = async (): Promise<void> => {
  console.log('🗑️ logoutUser вызван');

  try {
    await AsyncStorage.removeItem('current_user');
    console.log('✅ current_user удалён из AsyncStorage');
  } catch (e) {
    console.error('Ошибка при logout:', e);
  }
};

// ===== APPLICATIONS =====
export const fetchApplications = async (): Promise<Application[]> => {
  const response = await fetch(`${API_URL}/applications`);
  return await response.json();
};

export const createApplication = async (data: Omit<Application, 'id'>): Promise<Application> => {
  console.log('📤 Отправка заявки:', data);
  
  const response = await fetch(`${API_URL}/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  
  const result = await response.json();
  console.log('📥 Ответ сервера:', result);
  return result;
};
export const deleteUserApi = async (id: number): Promise<void> => {
  const response = await fetch(`${API_URL}/users/${id}`, {
    method: 'DELETE',
  });

  const text = await response.text();
  console.log('Ответ сервера на DELETE:', text);

  if (!response.ok) {
    throw new Error(text || 'Не удалось удалить пользователя');
  }
};

export const deleteApplicationApi = async (
  applicationId: number,
  userId: number
): Promise<void> => {
  const response = await fetch(
    `${API_URL}/applications/${applicationId}?user_id=${userId}`,
    {
      method: 'DELETE',
    }
  );

  const text = await response.text();
  console.log('Ответ сервера на удаление заявки:', text);

  if (!response.ok) {
    throw new Error(text || 'Не удалось удалить заявку');
  }
};

export const fetchNotificationsApi = async () => {
  const response = await fetch(`${API_URL}/notifications`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить уведомления');
  }

  return await response.json();
};

export const markNotificationAsReadApi = async (id: number) => {
  const response = await fetch(`${API_URL}/notifications/${id}/read`, {
    method: 'PATCH',
  });

  if (!response.ok) {
    throw new Error('Не удалось отметить уведомление как прочитанное');
  }

  return await response.json();
};

export const markAllNotificationsAsReadApi = async (userId: number) => {
  const response = await fetch(`${API_URL}/notifications/read-all/${userId}`, {
    method: 'PATCH',
  });

  if (!response.ok) {
    throw new Error('Не удалось отметить все уведомления как прочитанные');
  }

  return await response.json();
};

export const cancelApplicationApi = async (
  applicationId: number,
  userId: number
) => {
  const response = await fetch(
    `${API_URL}/applications/${applicationId}/cancel?user_id=${userId}`,
    {
      method: 'PATCH',
    }
  );

  const text = await response.text();
  console.log('Ответ сервера на отмену заявки:', text);

  if (!response.ok) {
    throw new Error(text || 'Не удалось отменить заявку');
  }

  return JSON.parse(text);
};

export const rateApplicationApi = async (
  applicationId: number,
  userId: number,
  rating: number
) => {
  const response = await fetch(
    `${API_URL}/applications/${applicationId}/rate?user_id=${userId}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating }),
    }
  );

  const text = await response.text();
  console.log('Ответ сервера на оценку заявки:', text);

  if (!response.ok) {
    throw new Error(text || 'Не удалось оценить заявку');
  }

  return JSON.parse(text);
};

export const fetchServiceQualityApi = async () => {
  const response = await fetch(`${API_URL}/analytics/service-quality`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить индекс качества');
  }

  return await response.json();
};

export const fetchWorkloadAnalyticsApi = async () => {
  const response = await fetch(`${API_URL}/analytics/workload`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить анализ загруженности служб');
  }

  return await response.json();
};

export const fetchRecommendationsApi = async (userId: number) => {
  const response = await fetch(`${API_URL}/analytics/recommendations/${userId}`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить рекомендации');
  }

  return await response.json();
};

export const fetchTodayWorkloadAnalyticsApi = async () => {
  const response = await fetch(`${API_URL}/analytics/workload/today`);

  if (!response.ok) {
    throw new Error('Не удалось загрузить текущую загруженность служб');
  }

  return await response.json();
};