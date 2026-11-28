import { useEffect, useRef, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useNotificationStore } from '@/store/notificationStore';
import { useAuthStore } from '@/store/authStore';
import { toast } from 'sonner';

export interface WSMessage {
  type: string;
  data?: any;
  message?: string;
  title?: string;
  minutes?: number;
  appointment_id?: string;
}

export function useWebSocket() {
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<any>(null);
  const queryClient = useQueryClient();
  const { addNotification } = useNotificationStore();
  const { token, isAuthenticated } = useAuthStore();

  const connect = useCallback(() => {
    if (!isAuthenticated || !token) return;

    const baseWsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws';
    const url = `${baseWsUrl}?token=${token}`;

    try {
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        // Connected to WebSocket
      };

      ws.onmessage = (event) => {
        try {
          const payload: WSMessage = JSON.parse(event.data);
          const type = payload.type;

          if (type === 'delay_alert' || type === 'delay_update') {
            const mins = payload.minutes || payload.data?.minutes || 15;
            const notifTitle = payload.title || payload.data?.title || 'Doctor Delay Alert';
            const notifMsg = payload.message || payload.data?.message || `The doctor has reported a delay of ${mins} minutes. Expected consult times have been updated.`;
            toast.warning(`Clinic Delay Alert: Doctor is running ${mins} minutes delayed.`, {
              duration: 8000,
            });
            addNotification({
              title: notifTitle,
              message: notifMsg,
              type: 'delay',
              payload: payload.data,
            });
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            queryClient.invalidateQueries({ queryKey: ['queue'] });
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            queryClient.invalidateQueries({ queryKey: ['doctor-today'] });
            queryClient.invalidateQueries({ queryKey: ['admin-queue'] });
            queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });
          } else if (
            type === 'queue_update' ||
            type === 'consultation_started' ||
            type === 'consultation_completed' ||
            type === 'new_appointment' ||
            type === 'appointment_cancelled'
          ) {
            queryClient.invalidateQueries({ queryKey: ['appointments'] });
            queryClient.invalidateQueries({ queryKey: ['queue'] });
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
            queryClient.invalidateQueries({ queryKey: ['doctor-today'] });
            queryClient.invalidateQueries({ queryKey: ['admin-queue'] });
            queryClient.invalidateQueries({ queryKey: ['admin-dashboard'] });

            const notifTitle = payload.title || payload.data?.title;
            const notifMessage = payload.message || payload.data?.message;
            if (notifTitle && notifMessage) {
              addNotification({
                title: notifTitle,
                message: notifMessage,
                type: 'queue_update',
                payload: payload.data,
              });
            }
          } else if (type === 'notification' || type === 'slot_offer') {
            const notifTitle = payload.title || payload.data?.title || 'CareSync Alert';
            const notifMessage = payload.message || payload.data?.message || 'You have a new update.';
            addNotification({
              title: notifTitle,
              message: notifMessage,
              type: type === 'slot_offer' ? 'slot_offer' : 'general',
              payload: payload.data,
            });
            queryClient.invalidateQueries({ queryKey: ['notifications'] });
          }
        } catch {
          // Non-JSON WS frame
        }
      };

      ws.onclose = () => {
        // Attempt reconnection after 3 seconds
        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, 3000);
      };

      ws.onerror = () => {
        ws.close();
      };
    } catch {
      // WS error
    }
  }, [isAuthenticated, token, queryClient, addNotification]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [connect]);

  return { ws: wsRef.current };
}
