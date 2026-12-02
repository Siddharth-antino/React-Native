import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { parseDateString } from '@/utils/pantryValidation';

export const EXPIRY_CHANNEL_ID = 'expiry-reminders';
const DEFAULT_REMINDER_HOUR = 9;
const IMMEDIATE_REMINDER_DELAY_MS = 10_000;

type ScheduleExpiryInput = {
  itemName: string;
  quantity: number;
  expiryDate: string;
};

export function configureNotificationHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export function computeExpiryReminderDate(
  expiryDate: string,
  now: Date = new Date(),
): Date | null {
  const expiryStart = parseDateString(expiryDate);
  if (!expiryStart) {
    return null;
  }

  const reminderDate = new Date(
    expiryStart.getFullYear(),
    expiryStart.getMonth(),
    expiryStart.getDate() - 1,
    DEFAULT_REMINDER_HOUR,
    0,
    0,
    0,
  );

  if (reminderDate.getTime() > now.getTime()) {
    return reminderDate;
  }

  if (expiryStart.getTime() > now.getTime()) {
    return new Date(now.getTime() + IMMEDIATE_REMINDER_DELAY_MS);
  }

  return null;
}

export async function ensureNotificationPermissionAndChannel(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(EXPIRY_CHANNEL_ID, {
      name: 'Pantry Expiry Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.status === 'granted';
}

export async function scheduleExpiryNotification({
  itemName,
  quantity,
  expiryDate,
}: ScheduleExpiryInput): Promise<string | null> {
  try {
    const triggerDate = computeExpiryReminderDate(expiryDate);
    if (!triggerDate) {
      return null;
    }

    const granted = await ensureNotificationPermissionAndChannel();
    if (!granted) {
      return null;
    }

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Pantry Expiry Reminder',
        body: `${itemName.trim()} (Qty: ${quantity}) expires tomorrow (${expiryDate}).`,
        sound: true,
        data: { itemName: itemName.trim(), expiryDate },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        ...(Platform.OS === 'android' ? { channelId: EXPIRY_CHANNEL_ID } : {}),
      },
    });

    return notificationId;
  } catch (error) {
    console.warn('Could not schedule expiry notification:', error);
    return null;
  }
}

export async function cancelScheduledNotification(notificationId?: string | null): Promise<void> {
  if (!notificationId) {
    return;
  }

  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch (error) {
    console.warn('Could not cancel scheduled notification:', error);
  }
}
