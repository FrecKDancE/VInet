import { SERVER_URL } from '../constants/config';

export async function fetchWorksYear(year) {
  const response = await fetch(`${SERVER_URL}/api/works/${year}`);
  if (!response.ok) throw new Error('Ошибка сети');
  return response.json();
}

export async function saveWorksYear(year, data) {
  await fetch(`${SERVER_URL}/api/works/${year}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
}

// Пинг сервера: возвращает задержку в мс или бросает ошибку
export async function pingServer(timeoutMs = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();

  try {
    const response = await fetch(`${SERVER_URL}/api/health`, {
      method: 'GET',
      signal: controller.signal,
      cache: 'no-store',
    });
    const latency = Date.now() - started;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { ok: true, latency };
  } catch (e) {
    throw new Error(e?.name === 'AbortError' ? 'timeout' : 'offline');
  } finally {
    clearTimeout(timer);
  }
}