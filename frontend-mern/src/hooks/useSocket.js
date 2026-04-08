import { useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { eventsApi, metricsApi } from '../services/api';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'https://soc-backend-aedh.onrender.com';

export function useSocket() {
  const socketRef = useRef(null);
  const [events, setEvents] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [eventsRes, metricsRes] = await Promise.all([
        eventsApi.getAll({ limit: 50 }),
        metricsApi.getDashboard()
      ]);

      if (eventsRes.data?.data) {
        setEvents(eventsRes.data.data);
      }

      if (metricsRes.data?.data) {
        setMetrics(metricsRes.data.data);
      }
    } catch (err) {
      console.error('Error fetching initial data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInitialData();

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5
    });
    
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to backend');
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from backend');
    });

    socket.on('connect_error', (err) => {
      console.error('Socket connection error:', err);
      setIsConnected(false);
    });

    socket.on('new_event', (event) => {
      setEvents(prev => {
        const newEvents = [event, ...prev];
        return newEvents.slice(0, 100);
      });
    });

    socket.on('new_alert', (alert) => {
      setEvents(prev => {
        const newEvents = [{
          ...alert,
          type: 'alert',
          createdAt: new Date().toISOString()
        }, ...prev];
        return newEvents.slice(0, 100);
      });
    });

    socket.on('metrics_update', (newMetrics) => {
      setMetrics(prev => ({ ...prev, ...newMetrics }));
    });

    socket.on('incident_update', (incident) => {
      setEvents(prev => {
        const newEvents = [{
          ...incident,
          type: 'incident',
          createdAt: new Date().toISOString()
        }, ...prev];
        return newEvents.slice(0, 100);
      });
    });

    return () => {
      socket.disconnect();
    };
  }, [fetchInitialData]);

  const refreshData = useCallback(async () => {
    await fetchInitialData();
  }, [fetchInitialData]);

  return { 
    socket: socketRef.current,
    events, 
    metrics, 
    isConnected, 
    loading, 
    error,
    refreshData 
  };
}
