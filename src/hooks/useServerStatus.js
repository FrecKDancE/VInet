import { useCallback, useEffect, useRef, useState } from 'react';
import { pingServer } from '../api/worksApi';

const REFRESH_MS = 30000;

export function useServerStatus() {
  const [status, setStatus] = useState('checking'); // 'checking' | 'online' | 'offline'
  const [latency, setLatency] = useState(null);
  const mounted = useRef(true);

  const check = useCallback(async () => {
    setStatus((prev) => (prev === 'checking' ? 'checking' : prev));
    try {
      const { latency: ms } = await pingServer(5000);
      if (!mounted.current) return;
      setLatency(ms);
      setStatus('online');
    } catch (e) {
      if (!mounted.current) return;
      setLatency(null);
      setStatus('offline');
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    check();
    const id = setInterval(check, REFRESH_MS);
    return () => {
      mounted.current = false;
      clearInterval(id);
    };
  }, [check]);

  return { status, latency, refresh: check };
}