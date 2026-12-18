export type ScreenMode = 'live' | 'indirect' | 'off';

export type AppCategory = 'education' | 'video' | 'games' | 'social';

export type PairingStatus = 'draft' | 'pending' | 'approved' | 'rejected';

export type AlertType = 'pairing' | 'time' | 'distance' | 'screen';

export type AlertSeverity = 'info' | 'warning' | 'critical';

export type ViewTab =
  | 'overview'
  | 'pairing'
  | 'screen'
  | 'apps'
  | 'location'
  | 'alerts'
  | 'language';

export interface ChildApp {
  id: string;
  deviceId: string;
  name: string;
  category: AppCategory;
  usedMinutes: number;
  limitMinutes: number;
  isLocked: boolean;
  scheduleLabel: string;
  colorHex: string;
  updatedAt: string;
}

export interface ScreenSnapshot {
  id: string;
  deviceId: string;
  appName: string;
  capturedAt: string;
  note: string;
  accentColor: string;
}

export interface LocationPreset {
  id: string;
  label: string;
  lat: number;
  lng: number;
  description: string;
}

export interface MovementLog {
  id: string;
  deviceId: string;
  place: string;
  distanceMeters: number;
  timeLabel: string;
  durationMinutes: number;
}

export interface ChildDevice {
  id: string;
  name: string;
  deviceModel: string;
  age: number;
  avatarUrl: string;
  batteryPercent: number;
  isOnline: boolean;
  screenPaused: boolean;
  screenMode: ScreenMode;
  activeAppName: string;
  locationLabel: string;
  lat: number;
  lng: number;
  safeZoneRadiusMeters: number;
  dailyLimitMinutes: number;
  parentMessage: string;
  lastSeenText: string;
  createdAt: string;
  updatedAt: string;
}

export interface PairingRequest {
  id: string;
  code: string;
  childName: string;
  deviceModel: string;
  status: PairingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AlertItem {
  id: string;
  type: AlertType;
  severity: AlertSeverity;
  title: string;
  message: string;
  childName: string;
  isRead: boolean;
  createdAt: string;
}

export interface LanguagePack {
  id: string;
  name: string;
  direction: 'rtl' | 'ltr';
  entries: Record<string, string>;
  updatedAt: string;
}

export interface ParentProfile {
  displayName: string;
  activeLanguageId: string;
  parentLat: number;
  parentLng: number;
  parentLocationLabel: string;
  notificationsEnabled: boolean;
}
