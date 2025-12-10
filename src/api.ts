import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Base URL pointing to your backend index.php
const BASE_URL = 'https://cohsmobile.wasmer.app/index.php';

/**
 * Save token to AsyncStorage
 */
export async function setToken(token: string) {
  await AsyncStorage.setItem('token', token);
}

/**
 * Retrieve token from AsyncStorage
 */
export async function getToken() {
  return AsyncStorage.getItem('token');
}

/**
 * Axios client with Authorization header if token exists
 */
async function client() {
  const token = await getToken();
  console.log("DEBUG client token:", token); // ✅ Debug log
  const headers: any = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return axios.create({
    baseURL: BASE_URL,
    headers,
  });
}

/**
 * Student login
 * - student_number required
 * - password optional (set on first login if null in DB)
 * - avatar_id optional (set on first login if null in DB)
 */
export async function studentLogin(
  student_number: string,
  password?: string,
  avatar_id?: string
) {
  const res = await axios.post(BASE_URL, {
    student_number,
    password,
    avatar_id,
  }, {
    params: { action: 'student_login' }
  });
  const data = res.data;

  // ✅ Save token immediately so subsequent calls have Authorization header
  await setToken(data.token);
  console.log("DEBUG studentLogin response:", data); // ✅ Debug log

  return data;
}

/**
 * Fetch student profile
 */
export async function fetchProfile() {
  const c = await client();
  const res = await c.get('', { params: { action: 'student_profile' } });
  console.log("DEBUG fetchProfile response:", res.data); // ✅ Debug log
  return res.data.profile;
}

/**
 * Fetch all modules
 */
export async function fetchModules() {
  const c = await client();
  const res = await c.get('', { params: { action: 'student_modules' } });
  console.log("DEBUG fetchModules response:", res.data); // ✅ Debug log
  return res.data.modules;
}

/**
 * Fetch results by date (optionally filter by module_id)
 */
export async function fetchResultsByDate(date: string, module_id?: number) {
  const c = await client();
  const params: any = { action: 'results_by_date', date };
  if (module_id) params.module_id = module_id;
  const res = await c.get('', { params });
  console.log("DEBUG fetchResultsByDate response:", res.data); // ✅ Debug log
  return res.data.results;
}

/**
 * Fetch notifications
 */
export async function fetchNotifications() {
  const c = await client();
  const res = await c.get('', { params: { action: 'notifications' } });
  console.log("DEBUG fetchNotifications response:", res.data); // ✅ Debug log
  return res.data.notifications;
}

/**
 * Fetch latest results (most recent 5)
 */
export async function fetchLatestResults() {
  const c = await client();
  const res = await c.get('', { params: { action: 'latest_results' } });
  console.log("DEBUG fetchLatestResults response:", res.data); // ✅ Debug log
  return res.data.results;
}


/**
 * Mark a notification as read
 */
export async function markNotificationRead(id: number) {
  const c = await client();
  const res = await c.post('', { id }, { params: { action: 'notifications_mark_read' } });
  console.log("DEBUG markNotificationRead response:", res.data); // ✅ Debug log
  return res.data;
}
