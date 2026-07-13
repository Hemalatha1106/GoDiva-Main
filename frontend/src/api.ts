import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { UserProfile, DailyLog, PeriodLog, DashboardState, InsightsData, Restroom, NearbyPlace } from './types';

const BASE_URL = Platform.select({
  android: 'http://192.168.29.121:8000',
  ios: 'http://192.168.29.121:8000',
  default: 'http://192.168.29.121:8000',
});

const TOKEN_KEY = 'godiva_jwt_token';
let cachedToken: string | null = null;

export const authStorage = {
  init: async () => {
    try {
      if (Platform.OS === 'web') {
        cachedToken = localStorage.getItem(TOKEN_KEY);
      } else {
        cachedToken = await SecureStore.getItemAsync(TOKEN_KEY);
      }
    } catch {
      cachedToken = null;
    }
  },
  setToken: async (token: string) => {
    cachedToken = token;
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        await SecureStore.setItemAsync(TOKEN_KEY, token);
      }
    } catch (e) {
      console.error('Failed to write secure token', e);
    }
  },
  getToken: () => cachedToken,
  removeToken: async () => {
    cachedToken = null;
    try {
      if (Platform.OS === 'web') {
        localStorage.removeItem(TOKEN_KEY);
      } else {
        await SecureStore.deleteItemAsync(TOKEN_KEY);
      }
    } catch (e) {
      console.error('Failed to remove secure token', e);
    }
  },
  isLoggedIn: () => !!cachedToken,
};

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = authStorage.getToken();
  
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const url = `${BASE_URL}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = 'API Request Failed';
    try {
      const errJson = await response.json();
      errorDetail = errJson.detail || errorDetail;
    } catch {
      // ignore
    }
    
    if (response.status === 401) {
      await authStorage.removeToken();
    }
    
    throw new Error(errorDetail);
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json() as Promise<T>;
}

export const api = {
  // Auth
  register: async (username: string, password: string): Promise<any> => {
    return apiFetch<any>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  login: async (username: string, password: string): Promise<{ access_token: string; token_type: string }> => {
    const data = await apiFetch<{ access_token: string; token_type: string }>('/api/auth/login-json', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    await authStorage.setToken(data.access_token);
    return data;
  },

  logout: async () => {
    await authStorage.removeToken();
  },

  // Profile (Onboarding)
  getProfile: async (): Promise<UserProfile> => {
    return apiFetch<UserProfile>('/api/profile');
  },

  saveProfile: async (profile: UserProfile): Promise<UserProfile> => {
    return apiFetch<UserProfile>('/api/profile', {
      method: 'POST',
      body: JSON.stringify(profile),
    });
  },

  // Dashboard
  getDashboard: async (today: string): Promise<DashboardState> => {
    return apiFetch<DashboardState>(`/api/dashboard?today=${today}`);
  },

  // Trackers
  getDailyLog: async (date: string): Promise<DailyLog> => {
    return apiFetch<DailyLog>(`/api/tracker/today?date=${date}`);
  },

  saveDailyLog: async (log: Omit<DailyLog, 'id' | 'user_id'>): Promise<DailyLog> => {
    return apiFetch<DailyLog>('/api/tracker/log', {
      method: 'POST',
      body: JSON.stringify(log),
    });
  },

  getPeriods: async (): Promise<PeriodLog[]> => {
    return apiFetch<PeriodLog[]>('/api/tracker/periods');
  },

  addPeriod: async (start_date: string, end_date: string | null = null): Promise<PeriodLog> => {
    return apiFetch<PeriodLog>('/api/tracker/period', {
      method: 'POST',
      body: JSON.stringify({ start_date, end_date }),
    });
  },

  updatePeriod: async (id: number, start_date: string, end_date: string | null): Promise<PeriodLog> => {
    return apiFetch<PeriodLog>(`/api/tracker/period/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ start_date, end_date }),
    });
  },

  deletePeriod: async (id: number): Promise<void> => {
    return apiFetch<void>(`/api/tracker/period/${id}`, {
      method: 'DELETE',
    });
  },

  // Restrooms
  getRestrooms: async (
    lat: number = 28.6304,
    lng: number = 77.2177,
    radius: number = 3000,
    category?: string
  ): Promise<NearbyPlace[]> => {
    let url = `/api/restrooms?lat=${lat}&lng=${lng}&radius=${radius}`;
    if (category) {
      url += `&category=${encodeURIComponent(category)}`;
    }
    return apiFetch<NearbyPlace[]>(url);
  },

  getRestroomDetails: async (placeId: string): Promise<NearbyPlace> => {
    return apiFetch<NearbyPlace>(`/api/restrooms/${placeId}`);
  },

  // Insights
  getInsights: async (): Promise<InsightsData> => {
    return apiFetch<InsightsData>('/api/insights');
  },
};
