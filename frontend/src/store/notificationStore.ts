import { create } from 'zustand';
import { NotificationItem } from '@/types';

interface NotificationStore {
  notifications: NotificationItem[];
  unreadCount: number;
  addNotification: (item: Omit<NotificationItem, 'id' | 'created_at' | 'is_read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
}

export const useNotificationStore = create<NotificationStore>((set, get) => ({
  notifications: [
    {
      id: 'notif-1',
      title: 'Queue Position Advanced',
      message: 'Token #6 with Dr. Anura Bandara is now 2nd in line. Estimated wait: 14 mins.',
      type: 'queue_update',
      is_read: false,
      created_at: new Date(Date.now() - 5 * 60000).toISOString(),
    },
    {
      id: 'notif-2',
      title: 'Clinic on Schedule',
      message: 'Asiri Central Cardiology Clinic is running smoothly with 0 min delay.',
      type: 'general',
      is_read: true,
      created_at: new Date(Date.now() - 35 * 60000).toISOString(),
    },
  ],
  unreadCount: 1,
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
  markAsRead: (id) => {
    set((state) => {
      const updated = state.notifications.map((n) =>
        n.id === id ? { ...n, is_read: true } : n
      );
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.is_read).length,
      };
    });
  },
  markAllAsRead: () => {
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, is_read: true })),
      unreadCount: 0,
    }));
  },
}));
