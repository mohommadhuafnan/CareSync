import { create } from 'zustand';
import { NotificationItem } from '@/types';
import { apiClient } from '@/api/client';

interface NotificationStore {
  notifications: NotificationItem[];
  unreadCount: number;
  fetchNotifications: () => Promise<void>;
  addNotification: (item: Omit<NotificationItem, 'id' | 'created_at' | 'is_read'>) => void;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  fetchNotifications: async () => {
    try {
      const res = await apiClient.get('/notifications/me');
      const list: NotificationItem[] = res.data || [];
      const unread = list.filter((n) => !n.is_read).length;
      set({ notifications: list, unreadCount: unread });
    } catch {
      // Fallback if not authenticated or error
    }
  },
  addNotification: (item) => {
    const newNotif: NotificationItem = {
      ...item,
      id: 'notif-' + Math.random().toString(36).substring(7),
      is_read: false,
      created_at: new Date().toISOString(),
    };
    set((state) => ({
      notifications: [newNotif, ...state.notifications],
      unreadCount: state.unreadCount + 1,
    }));
  },
  markAsRead: async (id) => {
    set((state) => {
      const updated = state.notifications.map((n) =>
        n.id === id ? { ...n, is_read: true } : n
      );
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.is_read).length,
      };
    });
    try {
      await apiClient.patch(`/notifications/${id}/read`);
    } catch {
      // Ignore background error
    }
  },
  markAllAsRead: async () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, is_read: true })),
      unreadCount: 0,
    }));
    try {
      await apiClient.patch('/notifications/read-all');
    } catch {
      // Ignore background error
    }
  },
}));


