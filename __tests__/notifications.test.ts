import * as Notifications from 'expo-notifications';

import {
  cancelScheduledNotification,
  computeExpiryReminderDate,
  EXPIRY_CHANNEL_ID,
  scheduleExpiryNotification,
} from '@/services/notifications';

jest.mock('expo-notifications', () => ({
  AndroidImportance: { HIGH: 4 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn().mockResolvedValue(null),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  cancelScheduledNotificationAsync: jest.fn(),
}));

describe('notifications service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('schedules reminder at 9:00 AM one day before expiry when still in the future', () => {
    const now = new Date(2027, 4, 10, 8, 0, 0);
    const trigger = computeExpiryReminderDate('2027-05-15', now);

    expect(trigger).not.toBeNull();
    expect(trigger?.getFullYear()).toBe(2027);
    expect(trigger?.getMonth()).toBe(4);
    expect(trigger?.getDate()).toBe(14);
    expect(trigger?.getHours()).toBe(9);
  });

  it('falls back to a short delay when item expires tomorrow after 9:00 AM today', () => {
    const now = new Date(2027, 4, 10, 16, 30, 0);
    const trigger = computeExpiryReminderDate('2027-05-11', now);

    expect(trigger).not.toBeNull();
    expect(trigger?.getTime()).toBe(now.getTime() + 10_000);
  });

  it('returns null when expiry date is invalid or not in the future', () => {
    const now = new Date(2027, 4, 10, 12, 0, 0);
    expect(computeExpiryReminderDate('2027-05-10', now)).toBeNull();
    expect(computeExpiryReminderDate('invalid-date', now)).toBeNull();
  });

  it('schedules expiry notification when permission is granted', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({ status: 'granted' });
    (Notifications.scheduleNotificationAsync as jest.Mock).mockResolvedValueOnce('notif-123');

    const id = await scheduleExpiryNotification({
      itemName: '  Milk  ',
      quantity: 2,
      expiryDate: '2029-05-15',
    });

    expect(id).toBe('notif-123');
    expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({
          title: 'Pantry Expiry Reminder',
          body: 'Milk (Qty: 2) expires tomorrow (2029-05-15).',
        }),
        trigger: expect.objectContaining({
          type: 'date',
          ...(process.env.EXPO_OS === 'android' ? { channelId: EXPIRY_CHANNEL_ID } : {}),
        }),
      }),
    );
  });

  it('returns null without scheduling when notification permission is denied', async () => {
    (Notifications.getPermissionsAsync as jest.Mock).mockResolvedValueOnce({ status: 'denied' });
    (Notifications.requestPermissionsAsync as jest.Mock).mockResolvedValueOnce({
      status: 'denied',
    });

    const id = await scheduleExpiryNotification({
      itemName: 'Yogurt',
      quantity: 1,
      expiryDate: '2029-05-15',
    });

    expect(id).toBeNull();
    expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('cancels existing scheduled notifications and skips null IDs', async () => {
    await cancelScheduledNotification(null);
    expect(Notifications.cancelScheduledNotificationAsync).not.toHaveBeenCalled();

    await cancelScheduledNotification('notif-abc');
    expect(Notifications.cancelScheduledNotificationAsync).toHaveBeenCalledWith('notif-abc');
  });
});
