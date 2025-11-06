export const API_URL = 'http://localhost:8080/api';

export async function getMasters(lat: number, lng: number, radius = 10000) {
  const url = `${API_URL}/masters?lat=${lat}&lng=${lng}&radius=${radius}`;
  console.log('📡 Fetching:', url);

  try {
    const res = await fetch(url);
    console.log('🔹 Response status:', res.status);

    const data = await res.json();
    console.log('📦 Data:', data);

    // если сервер вернул объект с массивом
    if (data && Array.isArray(data.masters)) {
      console.log('✅ Возвращаем массив мастеров:', data.masters.length);
      return data.masters;
    }

    // если сервер сразу вернул массив
    if (Array.isArray(data)) {
      console.log('✅ Возвращаем массив мастеров напрямую:', data.length);
      return data;
    }

    // fallback
    console.warn('⚠️ Непредвиденный формат ответа:', data);
    return [];
  } catch (err) {
    console.error('❌ Error fetching masters:', err);
    return [];
  }
}
