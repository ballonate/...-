import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { Bell, LogIn, LogOut, Menu, X } from 'lucide-react';
import { AlertsCenter } from './components/AlertsCenter';
import { AppsControl } from './components/AppsControl';
import { ChildSimulatorModal } from './components/ChildSimulatorModal';
import { DashboardOverview } from './components/DashboardOverview';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LanguageEditor } from './components/LanguageEditor';
import { LocationTracker } from './components/LocationTracker';
import { PairingPanel } from './components/PairingPanel';
import { ScreenMonitor } from './components/ScreenMonitor';
import { Sidebar } from './components/Sidebar';
import {
  DEFAULT_ARABIC_ENTRIES,
  DEFAULT_CUSTOM_PACK,
} from './data/defaultLanguage';
import {
  ASSETS,
  DEFAULT_PARENT_PROFILE,
  INITIAL_ALERTS,
  INITIAL_APPS,
  INITIAL_DEVICES,
  INITIAL_MOVEMENTS,
  INITIAL_PAIRING_REQUESTS,
  INITIAL_SNAPSHOTS,
} from './data/seedData';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutParent,
} from './firebase';
import {
  AlertItem,
  AlertSeverity,
  AlertType,
  ChildApp,
  ChildDevice,
  LanguagePack,
  LocationPreset,
  MovementLog,
  PairingRequest,
  ParentProfile,
  ScreenMode,
  ScreenSnapshot,
  ViewTab,
} from './types/models';
import {
  calculateDistanceMeters,
  formatDistance,
  generatePairingCode,
  makeSafeId,
} from './utils/geo';

const STORAGE_KEY = 'qitti_guardian_state_v1';

interface LocalStore {
  parentProfile: ParentProfile;
  devices: ChildDevice[];
  apps: ChildApp[];
  pairingRequests: PairingRequest[];
  alerts: AlertItem[];
  snapshots: ScreenSnapshot[];
  movements: MovementLog[];
  customPack: LanguagePack;
  activeLanguageId: 'ar' | 'custom';
}

function loadLocalStore(): LocalStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalStore>;
      if (parsed.devices && parsed.apps) {
        return {
          parentProfile: parsed.parentProfile ?? DEFAULT_PARENT_PROFILE,
          devices: parsed.devices,
          apps: parsed.apps,
          pairingRequests: parsed.pairingRequests ?? INITIAL_PAIRING_REQUESTS,
          alerts: parsed.alerts ?? INITIAL_ALERTS,
          snapshots: parsed.snapshots ?? INITIAL_SNAPSHOTS,
          movements: parsed.movements ?? INITIAL_MOVEMENTS,
          customPack: parsed.customPack ?? DEFAULT_CUSTOM_PACK,
          activeLanguageId:
            parsed.activeLanguageId === 'custom' ? 'custom' : 'ar',
        };
      }
    }
  } catch {
    // Fallback to initial defaults
  }
  return {
    parentProfile: DEFAULT_PARENT_PROFILE,
    devices: INITIAL_DEVICES,
    apps: INITIAL_APPS,
    pairingRequests: INITIAL_PAIRING_REQUESTS,
    alerts: INITIAL_ALERTS,
    snapshots: INITIAL_SNAPSHOTS,
    movements: INITIAL_MOVEMENTS,
    customPack: DEFAULT_CUSTOM_PACK,
    activeLanguageId: 'ar',
  };
}

function MainApp() {
  const initial = useMemo(() => loadLocalStore(), []);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [cloudSynced, setCloudSynced] = useState(false);

  const [activeTab, setActiveTab] = useState<ViewTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [childSimulatorOpen, setChildSimulatorOpen] = useState(false);

  const [parentProfile, setParentProfile] = useState<ParentProfile>(
    initial.parentProfile
  );
  const [devices, setDevices] = useState<ChildDevice[]>(initial.devices);
  const [apps, setApps] = useState<ChildApp[]>(initial.apps);
  const [pairingRequests, setPairingRequests] = useState<PairingRequest[]>(
    initial.pairingRequests
  );
  const [alerts, setAlerts] = useState<AlertItem[]>(initial.alerts);
  const [snapshots, setSnapshots] = useState<ScreenSnapshot[]>(
    initial.snapshots
  );
  const [movements, setMovements] = useState<MovementLog[]>(initial.movements);
  const [customPack, setCustomPack] = useState<LanguagePack>(initial.customPack);
  const [activeLanguageId, setActiveLanguageId] = useState<'ar' | 'custom'>(
    initial.activeLanguageId
  );

  const [selectedDeviceId, setSelectedDeviceId] = useState<string>(
    initial.devices[0]?.id ?? ''
  );
  const [activePairingCode, setActivePairingCode] = useState<string>(() =>
    generatePairingCode()
  );
  const [toast, setToast] = useState<{ title: string; body: string } | null>(
    null
  );
  const toastTimerRef = useRef<number | null>(null);
  const langSaveTimerRef = useRef<number | null>(null);

  const showToast = useCallback((title: string, body: string) => {
    setToast({ title, body });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 4200);
    if (
      typeof Notification !== 'undefined' &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification(title, { body });
      } catch {
        // Ignore notification errors in restricted frames
      }
    }
  }, []);

  // Language translation function
  const t = useCallback(
    (key: string) => {
      if (activeLanguageId === 'custom') {
        const customVal = customPack.entries[key];
        if (customVal && customVal.trim().length > 0) return customVal;
      }
      return DEFAULT_ARABIC_ENTRIES[key] ?? key;
    },
    [activeLanguageId, customPack.entries]
  );

  // Sync HTML direction and language attribute
  useEffect(() => {
    const dir = activeLanguageId === 'custom' ? customPack.direction : 'rtl';
    document.documentElement.dir = dir;
    document.documentElement.lang = activeLanguageId === 'custom' ? 'x-custom' : 'ar';
  }, [activeLanguageId, customPack.direction]);

  // Persist local backup state
  useEffect(() => {
    try {
      const payload: LocalStore = {
        parentProfile,
        devices,
        apps,
        pairingRequests,
        alerts,
        snapshots,
        movements,
        customPack,
        activeLanguageId,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [
    parentProfile,
    devices,
    apps,
    pairingRequests,
    alerts,
    snapshots,
    movements,
    customPack,
    activeLanguageId,
  ]);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      if (!u) setCloudSynced(false);
    });
    return unsub;
  }, []);

  // Seed initial cloud workspace once if empty on sign-in
  const seedCloudIfEmpty = useCallback(async (uid: string, displayName: string) => {
    const userRef = doc(db, 'users', uid);
    try {
      const devSnap = await getDocs(
        query(collection(db, 'users', uid, 'devices'), where('ownerId', '==', uid), limit(1))
      );
      if (!devSnap.empty) {
        setCloudSynced(true);
        return;
      }
      const batch = writeBatch(db);
      batch.set(userRef, {
        ownerId: uid,
        displayName: (displayName || 'ولي الأمر').slice(0, 80),
        activeLanguageId: 'ar',
        parentLat: DEFAULT_PARENT_PROFILE.parentLat,
        parentLng: DEFAULT_PARENT_PROFILE.parentLng,
        parentLocationLabel: DEFAULT_PARENT_PROFILE.parentLocationLabel,
        notificationsEnabled: true,
        updatedAt: serverTimestamp(),
      });

      for (const dev of INITIAL_DEVICES) {
        batch.set(doc(db, 'users', uid, 'devices', dev.id), {
          ownerId: uid,
          name: dev.name,
          deviceModel: dev.deviceModel,
          age: dev.age,
          avatarUrl: dev.avatarUrl,
          batteryPercent: dev.batteryPercent,
          isOnline: dev.isOnline,
          screenPaused: dev.screenPaused,
          screenMode: dev.screenMode,
          activeAppName: dev.activeAppName,
          locationLabel: dev.locationLabel,
          lat: dev.lat,
          lng: dev.lng,
          safeZoneRadiusMeters: dev.safeZoneRadiusMeters,
          dailyLimitMinutes: dev.dailyLimitMinutes,
          parentMessage: dev.parentMessage,
          lastSeenText: dev.lastSeenText,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const req of INITIAL_PAIRING_REQUESTS) {
        batch.set(doc(db, 'users', uid, 'pairingRequests', req.id), {
          ownerId: uid,
          code: req.code,
          childName: req.childName,
          deviceModel: req.deviceModel,
          status: req.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      for (const alt of INITIAL_ALERTS.slice(0, 4)) {
        batch.set(doc(db, 'users', uid, 'alerts', alt.id), {
          ownerId: uid,
          type: alt.type,
          severity: alt.severity,
          title: alt.title,
          message: alt.message,
          childName: alt.childName,
          isRead: alt.isRead,
          createdAt: serverTimestamp(),
        });
      }

      batch.set(doc(db, 'users', uid, 'languagePacks', DEFAULT_CUSTOM_PACK.id), {
        ownerId: uid,
        name: DEFAULT_CUSTOM_PACK.name,
        direction: DEFAULT_CUSTOM_PACK.direction,
        entries: DEFAULT_CUSTOM_PACK.entries,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();

      // Seed apps subcollection (after parent devices exist for Master Gate rule)
      const appBatch = writeBatch(db);
      for (const appItem of INITIAL_APPS) {
        appBatch.set(
          doc(db, 'users', uid, 'devices', appItem.deviceId, 'apps', appItem.id),
          {
            ownerId: uid,
            deviceId: appItem.deviceId,
            name: appItem.name,
            category: appItem.category,
            usedMinutes: appItem.usedMinutes,
            limitMinutes: appItem.limitMinutes,
            isLocked: appItem.isLocked,
            scheduleLabel: appItem.scheduleLabel,
            colorHex: appItem.colorHex,
            updatedAt: serverTimestamp(),
          }
        );
      }
      await appBatch.commit();
      setCloudSynced(true);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    }
  }, []);

  // Attach Firestore real-time listeners when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    const uid = user.uid;

    void seedCloudIfEmpty(uid, user.displayName ?? 'ولي الأمر');

    const unsubDevices = onSnapshot(
      query(
        collection(db, 'users', uid, 'devices'),
        where('ownerId', '==', uid),
        limit(20)
      ),
      (snap) => {
        if (!snap.empty) {
          const list: ChildDevice[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              name: String(data.name ?? ''),
              deviceModel: String(data.deviceModel ?? ''),
              age: Number(data.age ?? 10),
              avatarUrl: String(data.avatarUrl ?? ASSETS.avatarBoy),
              batteryPercent: Number(data.batteryPercent ?? 80),
              isOnline: Boolean(data.isOnline),
              screenPaused: Boolean(data.screenPaused),
              screenMode: (data.screenMode as ScreenMode) ?? 'indirect',
              activeAppName: String(data.activeAppName ?? 'الشاشة الرئيسية'),
              locationLabel: String(data.locationLabel ?? 'المنزل'),
              lat: Number(data.lat ?? DEFAULT_PARENT_PROFILE.parentLat),
              lng: Number(data.lng ?? DEFAULT_PARENT_PROFILE.parentLng),
              safeZoneRadiusMeters: Number(data.safeZoneRadiusMeters ?? 1000),
              dailyLimitMinutes: Number(data.dailyLimitMinutes ?? 180),
              parentMessage: String(data.parentMessage ?? ''),
              lastSeenText: String(data.lastSeenText ?? 'نشط الآن'),
              createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
              updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
            };
          });
          setDevices(list);
          setCloudSynced(true);
        }
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/devices`)
    );

    const unsubPairing = onSnapshot(
      query(
        collection(db, 'users', uid, 'pairingRequests'),
        where('ownerId', '==', uid),
        limit(30)
      ),
      (snap) => {
        const list: PairingRequest[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            code: String(data.code ?? ''),
            childName: String(data.childName ?? ''),
            deviceModel: String(data.deviceModel ?? ''),
            status: (data.status as PairingRequest['status']) ?? 'pending',
            createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
            updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
          };
        });
        setPairingRequests(list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      },
      (err) =>
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/pairingRequests`)
    );

    const unsubAlerts = onSnapshot(
      query(
        collection(db, 'users', uid, 'alerts'),
        where('ownerId', '==', uid),
        limit(50)
      ),
      (snap) => {
        const list: AlertItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            type: (data.type as AlertType) ?? 'screen',
            severity: (data.severity as AlertSeverity) ?? 'info',
            title: String(data.title ?? ''),
            message: String(data.message ?? ''),
            childName: String(data.childName ?? ''),
            isRead: Boolean(data.isRead),
            createdAt: data.createdAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
          };
        });
        setAlerts(list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      },
      (err) => handleFirestoreError(err, OperationType.LIST, `users/${uid}/alerts`)
    );

    const unsubLang = onSnapshot(
      query(
        collection(db, 'users', uid, 'languagePacks'),
        where('ownerId', '==', uid),
        limit(5)
      ),
      (snap) => {
        if (!snap.empty) {
          const d = snap.docs[0];
          const data = d.data();
          setCustomPack({
            id: d.id,
            name: String(data.name ?? DEFAULT_CUSTOM_PACK.name),
            direction: data.direction === 'ltr' ? 'ltr' : 'rtl',
            entries: {
              ...DEFAULT_ARABIC_ENTRIES,
              ...((data.entries as Record<string, string>) ?? {}),
            },
            updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
          });
        }
      },
      (err) =>
        handleFirestoreError(err, OperationType.LIST, `users/${uid}/languagePacks`)
    );

    return () => {
      unsubDevices();
      unsubPairing();
      unsubAlerts();
      unsubLang();
    };
  }, [authReady, user, seedCloudIfEmpty]);

  // Keep selectedDeviceId valid
  useEffect(() => {
    if (!devices.some((d) => d.id === selectedDeviceId)) {
      setSelectedDeviceId(devices[0]?.id ?? '');
    }
  }, [devices, selectedDeviceId]);

  const selectedDevice = useMemo(
    () => devices.find((d) => d.id === selectedDeviceId) ?? devices[0] ?? null,
    [devices, selectedDeviceId]
  );

  // Subscribe to apps subcollection for the selected device when authenticated
  useEffect(() => {
    if (!authReady || !user || !selectedDevice?.id) return;
    const uid = user.uid;
    const devId = selectedDevice.id;
    const unsubApps = onSnapshot(
      query(
        collection(db, 'users', uid, 'devices', devId, 'apps'),
        where('ownerId', '==', uid),
        limit(50)
      ),
      (snap) => {
        if (!snap.empty) {
          const fetched: ChildApp[] = snap.docs.map((d) => {
            const data = d.data();
            return {
              id: d.id,
              deviceId: devId,
              name: String(data.name ?? ''),
              category: (data.category as ChildApp['category']) ?? 'education',
              usedMinutes: Number(data.usedMinutes ?? 0),
              limitMinutes: Number(data.limitMinutes ?? 60),
              isLocked: Boolean(data.isLocked),
              scheduleLabel: String(data.scheduleLabel ?? ''),
              colorHex: String(data.colorHex ?? '#4285F4'),
              updatedAt: data.updatedAt?.toDate?.()?.toISOString?.() ?? new Date().toISOString(),
            };
          });
          setApps((prev) => [
            ...prev.filter((a) => a.deviceId !== devId),
            ...fetched,
          ]);
        }
      },
      (err) =>
        handleFirestoreError(
          err,
          OperationType.LIST,
          `users/${uid}/devices/${devId}/apps`
        )
    );
    return unsubApps;
  }, [authReady, user, selectedDevice?.id]);

  // Add alert helper
  const pushAlert = useCallback(
    async (
      type: AlertType,
      severity: AlertSeverity,
      title: string,
      message: string,
      childName: string
    ) => {
      const id = makeSafeId('alt');
      const newAlert: AlertItem = {
        id,
        type,
        severity,
        title,
        message,
        childName,
        isRead: false,
        createdAt: new Date().toISOString(),
      };
      setAlerts((prev) => [newAlert, ...prev]);
      showToast(title, message);

      if (user) {
        try {
          await setDoc(doc(db, 'users', user.uid, 'alerts', id), {
            ownerId: user.uid,
            type,
            severity,
            title: title.slice(0, 100),
            message: message.slice(0, 280),
            childName: childName.slice(0, 60),
            isRead: false,
            createdAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/alerts/${id}`);
        }
      }
    },
    [showToast, user]
  );

  // Handlers
  const handleTogglePauseScreen = async (deviceId: string) => {
    const target = devices.find((d) => d.id === deviceId);
    if (!target) return;
    const nextPaused = !target.screenPaused;
    setDevices((prev) =>
      prev.map((d) => (d.id === deviceId ? { ...d, screenPaused: nextPaused } : d))
    );
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'devices', deviceId), {
          screenPaused: nextPaused,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${user.uid}/devices/${deviceId}`
        );
      }
    }
    void pushAlert(
      'screen',
      nextPaused ? 'warning' : 'info',
      nextPaused ? `تم إيقاف شاشة ${target.name}` : `تم استئناف شاشة ${target.name}`,
      nextPaused
        ? 'تم تعليق جميع التطبيقات على الجهاز مؤقتاً من لوحة الأب.'
        : 'أصبح بإمكان الطفل استخدام التطبيقات المسموحة مجدداً.',
      target.name
    );
  };

  const handleChangeScreenMode = async (deviceId: string, mode: ScreenMode) => {
    setDevices((prev) =>
      prev.map((d) => (d.id === deviceId ? { ...d, screenMode: mode } : d))
    );
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'devices', deviceId), {
          screenMode: mode,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${user.uid}/devices/${deviceId}`
        );
      }
    }
  };

  const handleCaptureSnapshot = (device: ChildDevice) => {
    const activeAppObj = apps.find(
      (a) => a.deviceId === device.id && a.name === device.activeAppName
    );
    const snap: ScreenSnapshot = {
      id: makeSafeId('snap'),
      deviceId: device.id,
      appName: device.activeAppName,
      capturedAt: new Date().toISOString(),
      note: device.screenPaused
        ? 'تم الالتقاط أثناء إيقاف الشاشة'
        : `لقطة يدوية · ${device.locationLabel}`,
      accentColor: activeAppObj?.colorHex ?? '#4285F4',
    };
    setSnapshots((prev) => [snap, ...prev]);
    showToast('تم التقاط لقطة شاشة', `حُفظت لقطة جهاز ${device.name} في السجل.`);
  };

  const handleSendMessage = async (deviceId: string, message: string) => {
    const target = devices.find((d) => d.id === deviceId);
    if (!target) return;
    setDevices((prev) =>
      prev.map((d) => (d.id === deviceId ? { ...d, parentMessage: message } : d))
    );
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'devices', deviceId), {
          parentMessage: message.slice(0, 240),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${user.uid}/devices/${deviceId}`
        );
      }
    }
    void pushAlert(
      'screen',
      'info',
      `أُرسلت رسالة إلى ${target.name}`,
      message,
      target.name
    );
  };

  const handleToggleAppLock = async (appId: string) => {
    const target = apps.find((a) => a.id === appId);
    if (!target) return;
    const nextLocked = !target.isLocked;
    setApps((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, isLocked: nextLocked } : a))
    );
    const dev = devices.find((d) => d.id === target.deviceId);
    if (user) {
      try {
        await updateDoc(
          doc(db, 'users', user.uid, 'devices', target.deviceId, 'apps', appId),
          { isLocked: nextLocked, updatedAt: serverTimestamp() }
        );
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${user.uid}/devices/${target.deviceId}/apps/${appId}`
        );
      }
    }
    showToast(
      nextLocked ? `تم إغلاق ${target.name}` : `تم إتاحة ${target.name}`,
      `على جهاز ${dev?.name ?? ''}`
    );
  };

  const handleUpdateAppLimit = async (appId: string, minutes: number) => {
    const target = apps.find((a) => a.id === appId);
    if (!target) return;
    setApps((prev) =>
      prev.map((a) => (a.id === appId ? { ...a, limitMinutes: minutes } : a))
    );
    if (user) {
      try {
        await updateDoc(
          doc(db, 'users', user.uid, 'devices', target.deviceId, 'apps', appId),
          { limitMinutes: minutes, updatedAt: serverTimestamp() }
        );
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${user.uid}/devices/${target.deviceId}/apps/${appId}`
        );
      }
    }
  };

  const handleApplyPreset = async (
    deviceId: string,
    preset: 'study' | 'bedtime' | 'open'
  ) => {
    const dev = devices.find((d) => d.id === deviceId);
    const updatedApps = apps.map((a) => {
      if (a.deviceId !== deviceId) return a;
      if (preset === 'study') {
        return { ...a, isLocked: a.category === 'games' || a.category === 'video' };
      }
      if (preset === 'bedtime') {
        return { ...a, isLocked: a.category !== 'social' };
      }
      return { ...a, isLocked: false };
    });
    setApps(updatedApps);

    if (user) {
      try {
        const batch = writeBatch(db);
        updatedApps
          .filter((a) => a.deviceId === deviceId)
          .forEach((a) => {
            batch.update(
              doc(db, 'users', user.uid, 'devices', deviceId, 'apps', a.id),
              { isLocked: a.isLocked, updatedAt: serverTimestamp() }
            );
          });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.WRITE,
          `users/${user.uid}/devices/${deviceId}/apps`
        );
      }
    }
    const label =
      preset === 'study'
        ? 'وضع المذاكرة'
        : preset === 'bedtime'
        ? 'وقت النوم'
        : 'إتاحة جميع التطبيقات';
    void pushAlert(
      'time',
      'info',
      `تم تفعيل ${label}`,
      `طُبق الوضع على جهاز ${dev?.name ?? ''}.`,
      dev?.name ?? ''
    );
  };

  const handleSubmitPairingRequest = async (
    code: string,
    childName: string,
    deviceModel: string
  ) => {
    const id = makeSafeId('pair');
    const req: PairingRequest = {
      id,
      code,
      childName,
      deviceModel,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setPairingRequests((prev) => [req, ...prev]);
    if (user) {
      try {
        await setDoc(doc(db, 'users', user.uid, 'pairingRequests', id), {
          ownerId: user.uid,
          code,
          childName: childName.slice(0, 60),
          deviceModel: deviceModel.slice(0, 80),
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.CREATE,
          `users/${user.uid}/pairingRequests/${id}`
        );
      }
    }
    void pushAlert(
      'pairing',
      'warning',
      'طلب اقتران جديد ينتظر موافقتك',
      `أدخل جهاز ${childName} الرمز ${code} ويحتاج موافقتك.`,
      childName
    );
  };

  const handleApproveRequest = async (req: PairingRequest) => {
    const newDevId = makeSafeId('dev');
    const avatar =
      devices.length % 2 === 0 ? ASSETS.avatarBoy : ASSETS.avatarGirl;
    const newDevice: ChildDevice = {
      id: newDevId,
      name: req.childName,
      deviceModel: req.deviceModel,
      age: 9,
      avatarUrl: avatar,
      batteryPercent: 91,
      isOnline: true,
      screenPaused: false,
      screenMode: 'indirect',
      activeAppName: 'منصة القراءة',
      locationLabel: 'المنزل',
      lat: parentProfile.parentLat + 0.0004,
      lng: parentProfile.parentLng + 0.0003,
      safeZoneRadiusMeters: 1000,
      dailyLimitMinutes: 150,
      parentMessage: '',
      lastSeenText: 'نشط الآن',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const starterApps: ChildApp[] = [
      {
        id: makeSafeId('app'),
        deviceId: newDevId,
        name: 'منصة القراءة',
        category: 'education',
        usedMinutes: 12,
        limitMinutes: 90,
        isLocked: false,
        scheduleLabel: 'متاح طوال اليوم',
        colorHex: '#34A853',
        updatedAt: new Date().toISOString(),
      },
      {
        id: makeSafeId('app'),
        deviceId: newDevId,
        name: 'يوتيوب كيدز',
        category: 'video',
        usedMinutes: 8,
        limitMinutes: 45,
        isLocked: false,
        scheduleLabel: 'حتى 8:00 م',
        colorHex: '#FBBC05',
        updatedAt: new Date().toISOString(),
      },
    ];

    setPairingRequests((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, status: 'approved' } : r))
    );
    setDevices((prev) => [...prev, newDevice]);
    setApps((prev) => [...prev, ...starterApps]);
    setSelectedDeviceId(newDevId);
    setActivePairingCode(generatePairingCode());

    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'pairingRequests', req.id), {
          status: 'approved',
          updatedAt: serverTimestamp(),
        });
        await setDoc(doc(db, 'users', user.uid, 'devices', newDevId), {
          ownerId: user.uid,
          name: newDevice.name,
          deviceModel: newDevice.deviceModel,
          age: newDevice.age,
          avatarUrl: newDevice.avatarUrl,
          batteryPercent: newDevice.batteryPercent,
          isOnline: true,
          screenPaused: false,
          screenMode: 'indirect',
          activeAppName: newDevice.activeAppName,
          locationLabel: newDevice.locationLabel,
          lat: newDevice.lat,
          lng: newDevice.lng,
          safeZoneRadiusMeters: newDevice.safeZoneRadiusMeters,
          dailyLimitMinutes: newDevice.dailyLimitMinutes,
          parentMessage: '',
          lastSeenText: newDevice.lastSeenText,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const batch = writeBatch(db);
        for (const a of starterApps) {
          batch.set(
            doc(db, 'users', user.uid, 'devices', newDevId, 'apps', a.id),
            {
              ownerId: user.uid,
              deviceId: newDevId,
              name: a.name,
              category: a.category,
              usedMinutes: a.usedMinutes,
              limitMinutes: a.limitMinutes,
              isLocked: a.isLocked,
              scheduleLabel: a.scheduleLabel,
              colorHex: a.colorHex,
              updatedAt: serverTimestamp(),
            }
          );
        }
        await batch.commit();
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.WRITE,
          `users/${user.uid}/devices/${newDevId}`
        );
      }
    }
    void pushAlert(
      'pairing',
      'info',
      `تمت الموافقة على جهاز ${req.childName}`,
      'أصبح الجهاز مرتبطاً الآن ويمكنك متابعة شاشته وتطبيقاته.',
      req.childName
    );
  };

  const handleRejectRequest = async (req: PairingRequest) => {
    setPairingRequests((prev) =>
      prev.map((r) => (r.id === req.id ? { ...r, status: 'rejected' } : r))
    );
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'pairingRequests', req.id), {
          status: 'rejected',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${user.uid}/pairingRequests/${req.id}`
        );
      }
    }
    showToast('تم رفض طلب الاقتران', `لم يُربط جهاز ${req.childName}.`);
  };

  const handleUnlinkDevice = async (deviceId: string) => {
    const dev = devices.find((d) => d.id === deviceId);
    setDevices((prev) => prev.filter((d) => d.id !== deviceId));
    setApps((prev) => prev.filter((a) => a.deviceId !== deviceId));
    if (user) {
      try {
        await deleteDoc(doc(db, 'users', user.uid, 'devices', deviceId));
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.DELETE,
          `users/${user.uid}/devices/${deviceId}`
        );
      }
    }
    showToast('تم فصل الجهاز', `أُزيل جهاز ${dev?.name ?? ''} من القائمة.`);
  };

  const handleMoveChild = async (deviceId: string, preset: LocationPreset) => {
    const dev = devices.find((d) => d.id === deviceId);
    if (!dev) return;
    const dist = calculateDistanceMeters(
      parentProfile.parentLat,
      parentProfile.parentLng,
      preset.lat,
      preset.lng
    );
    setDevices((prev) =>
      prev.map((d) =>
        d.id === deviceId
          ? {
              ...d,
              lat: preset.lat,
              lng: preset.lng,
              locationLabel: preset.label,
              lastSeenText: 'نشط الآن',
            }
          : d
      )
    );
    setMovements((prev) => [
      {
        id: makeSafeId('mov'),
        deviceId,
        place: preset.label,
        distanceMeters: dist,
        timeLabel: 'الآن',
        durationMinutes: 5,
      },
      ...prev,
    ]);
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'devices', deviceId), {
          lat: preset.lat,
          lng: preset.lng,
          locationLabel: preset.label,
          lastSeenText: 'نشط الآن',
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${user.uid}/devices/${deviceId}`
        );
      }
    }

    const formatted = formatDistance(
      dist,
      t('location.unitMeter'),
      t('location.unitKm')
    );
    if (dist > dev.safeZoneRadiusMeters) {
      void pushAlert(
        'distance',
        'critical',
        `${dev.name} خارج نطاق الأمان`,
        `يبعد حالياً ${formatted} عن موقعك (${preset.label}).`,
        dev.name
      );
    } else {
      void pushAlert(
        'distance',
        'info',
        `تحديث موقع ${dev.name}`,
        `يتواجد في ${preset.label} على بُعد ${formatted} منك.`,
        dev.name
      );
    }
  };

  const handleUpdateSafeRadius = async (deviceId: string, radius: number) => {
    setDevices((prev) =>
      prev.map((d) =>
        d.id === deviceId ? { ...d, safeZoneRadiusMeters: radius } : d
      )
    );
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'devices', deviceId), {
          safeZoneRadiusMeters: radius,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${user.uid}/devices/${deviceId}`
        );
      }
    }
  };

  const handleUpdateParentCoords = async (
    lat: number,
    lng: number,
    label: string
  ) => {
    setParentProfile((prev) => ({
      ...prev,
      parentLat: lat,
      parentLng: lng,
      parentLocationLabel: label,
    }));
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          parentLat: lat,
          parentLng: lng,
          parentLocationLabel: label,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
      }
    }
  };

  const handleMarkAlertRead = async (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isRead: true } : a))
    );
    if (user) {
      try {
        await updateDoc(doc(db, 'users', user.uid, 'alerts', id), {
          isRead: true,
        });
      } catch (err) {
        handleFirestoreError(
          err,
          OperationType.UPDATE,
          `users/${user.uid}/alerts/${id}`
        );
      }
    }
  };

  const handleMarkAllRead = async () => {
    const unread = alerts.filter((a) => !a.isRead);
    setAlerts((prev) => prev.map((a) => ({ ...a, isRead: true })));
    if (user && unread.length > 0) {
      try {
        const batch = writeBatch(db);
        unread.forEach((a) => {
          batch.update(doc(db, 'users', user.uid, 'alerts', a.id), {
            isRead: true,
          });
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/alerts`);
      }
    }
  };

  const handleClearAlerts = async () => {
    const existing = [...alerts];
    setAlerts([]);
    if (user && existing.length > 0) {
      try {
        const batch = writeBatch(db);
        existing.forEach((a) => {
          batch.delete(doc(db, 'users', user.uid, 'alerts', a.id));
        });
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/alerts`);
      }
    }
  };

  const persistCustomPackNow = useCallback(
    async (pack: LanguagePack) => {
      if (langSaveTimerRef.current) {
        window.clearTimeout(langSaveTimerRef.current);
        langSaveTimerRef.current = null;
      }
      const safeName = pack.name.trim().slice(0, 60) || 'لغتي الخاصة';
      const normalizedPack: LanguagePack = { ...pack, name: safeName };
      setCustomPack(normalizedPack);
      if (user) {
        try {
          await setDoc(doc(db, 'users', user.uid, 'languagePacks', pack.id), {
            ownerId: user.uid,
            name: safeName,
            direction: normalizedPack.direction,
            entries: normalizedPack.entries,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(
            err,
            OperationType.WRITE,
            `users/${user.uid}/languagePacks/${pack.id}`
          );
        }
      }
    },
    [user]
  );

  const handleUpdateCustomPack = (pack: LanguagePack) => {
    setCustomPack(pack);
    if (user) {
      if (langSaveTimerRef.current) window.clearTimeout(langSaveTimerRef.current);
      langSaveTimerRef.current = window.setTimeout(() => {
        void persistCustomPackNow(pack);
      }, 1200);
    }
  };

  const handleSwitchLanguage = useCallback(
    (nextLang: 'ar' | 'custom') => {
      setActiveLanguageId(nextLang);
      if (user && cloudSynced) {
        void updateDoc(doc(db, 'users', user.uid), {
          activeLanguageId: nextLang,
          updatedAt: serverTimestamp(),
        }).catch(() => {
          // Non-blocking preference sync
        });
      }
    },
    [user, cloudSynced]
  );

  const handleAuthToggle = async () => {
    if (user) {
      await signOutParent();
      showToast('تم تسجيل الخروج', 'عدت إلى الوضع المحلي المحفوظ.');
    } else {
      try {
        await signInWithGoogle();
        showToast('تم تسجيل الدخول بنجاح', 'سيتم مزامنة أجهزتك وقاموس لغتك سحابياً.');
      } catch {
        showToast('تعذر تسجيل الدخول', 'يمكنك متابعة الاستخدام في الوضع المحلي.');
      }
    }
  };

  const unreadAlertsCount = alerts.filter((a) => !a.isRead).length;
  const pendingPairingCount = pairingRequests.filter(
    (r) => r.status === 'pending'
  ).length;

  const currentDistanceMeters = selectedDevice
    ? calculateDistanceMeters(
        parentProfile.parentLat,
        parentProfile.parentLng,
        selectedDevice.lat,
        selectedDevice.lng
      )
    : 0;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#2F2118] flex">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        devices={devices}
        selectedDeviceId={selectedDevice?.id ?? ''}
        onSelectDevice={setSelectedDeviceId}
        unreadAlertsCount={unreadAlertsCount}
        pendingPairingCount={pendingPairingCount}
        t={t}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onOpenChildSimulator={() => setChildSimulatorOpen(true)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean 3-Zone Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#E4DACB] px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl text-[#4A3525] hover:bg-[#EBE2D4] cursor-pointer shrink-0"
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-semibold text-[#2F2118] truncate whitespace-nowrap">
              {t(`nav.${activeTab}`)}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs text-[#6F5A49] whitespace-nowrap">
              {user
                ? cloudSynced
                  ? t('mode.cloudLabel')
                  : 'جارٍ المزامنة...'
                : t('mode.localLabel')}
            </span>

            <button
              type="button"
              onClick={() => setActiveTab('alerts')}
              className="relative p-2 rounded-xl text-[#4A3525] hover:bg-[#EBE2D4] transition-colors cursor-pointer shrink-0"
              aria-label={t('nav.alerts')}
            >
              <Bell className="w-[18px] h-[18px]" />
              {unreadAlertsCount > 0 && (
                <span className="absolute top-1.5 end-1.5 w-2 h-2 rounded-full bg-[#EA4335]" />
              )}
            </button>

            <button
              type="button"
              onClick={handleAuthToggle}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium bg-[#4A3525] text-[#FAF7F2] hover:bg-[#3A291C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {user ? (
                <>
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('action.signOut')}</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5" />
                  <span>{t('action.signIn')}</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-6xl mx-auto p-4 lg:p-8 pb-20">
          {activeTab === 'overview' && (
            <DashboardOverview
              devices={devices}
              selectedDevice={selectedDevice}
              apps={apps}
              alerts={alerts}
              pairingRequests={pairingRequests}
              currentDistanceMeters={currentDistanceMeters}
              onNavigate={setActiveTab}
              onTogglePauseScreen={handleTogglePauseScreen}
              onSelectDevice={setSelectedDeviceId}
              t={t}
            />
          )}

          {activeTab === 'pairing' && (
            <PairingPanel
              activeCode={activePairingCode}
              onGenerateCode={() => {
                setActivePairingCode(generatePairingCode());
                showToast('تم توليد رمز جديد', 'الرمز جاهز لإرساله إلى جهاز الطفل.');
              }}
              requests={pairingRequests}
              devices={devices}
              onApproveRequest={handleApproveRequest}
              onRejectRequest={handleRejectRequest}
              onUnlinkDevice={handleUnlinkDevice}
              onOpenChildSimulator={() => setChildSimulatorOpen(true)}
              t={t}
            />
          )}

          {activeTab === 'screen' && (
            <ScreenMonitor
              device={selectedDevice}
              apps={apps}
              snapshots={snapshots}
              onChangeMode={handleChangeScreenMode}
              onTogglePause={handleTogglePauseScreen}
              onCaptureSnapshot={handleCaptureSnapshot}
              onSendMessage={handleSendMessage}
              t={t}
            />
          )}

          {activeTab === 'apps' && (
            <AppsControl
              device={selectedDevice}
              apps={apps}
              onToggleLock={handleToggleAppLock}
              onUpdateLimit={handleUpdateAppLimit}
              onApplyPreset={handleApplyPreset}
              t={t}
            />
          )}

          {activeTab === 'location' && (
            <LocationTracker
              device={selectedDevice}
              parentProfile={parentProfile}
              apps={apps}
              movements={movements}
              onMoveChild={handleMoveChild}
              onUpdateSafeRadius={handleUpdateSafeRadius}
              onUpdateParentCoords={handleUpdateParentCoords}
              t={t}
            />
          )}

          {activeTab === 'alerts' && (
            <AlertsCenter
              alerts={alerts}
              onMarkRead={handleMarkAlertRead}
              onMarkAllRead={handleMarkAllRead}
              onClearAll={handleClearAlerts}
              onTriggerTestAlert={() =>
                void pushAlert(
                  'time',
                  'warning',
                  'تنبيه تجريبي فوري',
                  `تم اختبار نظام التنبيهات الفورية بنجاح لجهاز ${selectedDevice?.name ?? 'الطفل'}.`,
                  selectedDevice?.name ?? 'عمر'
                )
              }
              t={t}
            />
          )}

          {activeTab === 'language' && (
            <LanguageEditor
              activeLanguageId={activeLanguageId}
              customPack={customPack}
              onSwitchLanguage={handleSwitchLanguage}
              onUpdateCustomPack={handleUpdateCustomPack}
              onSaveCustomPackNow={(pack) => {
                void persistCustomPackNow(pack);
              }}
              onResetCustomPack={() => {
                const resetPack: LanguagePack = {
                  ...DEFAULT_CUSTOM_PACK,
                  entries: { ...DEFAULT_ARABIC_ENTRIES },
                  updatedAt: new Date().toISOString(),
                };
                void persistCustomPackNow(resetPack);
                handleSwitchLanguage('ar');
                showToast('تمت استعادة اللغة الافتراضية', 'أعدنا جميع العبارات إلى اللغة العربية.');
              }}
              onNotifySaved={(customMessage) =>
                showToast(
                  'تم حفظ قاموس لغتك الخاصة',
                  customMessage ??
                    (user
                      ? 'تم التحديث محلياً وفي السحابة بنجاح.'
                      : 'تم حفظ القاموس على هذا الجهاز بنجاح.')
                )
              }
              t={t}
            />
          )}
        </main>
      </div>

      {/* Child Device Pairing & Preview Modal */}
      <ChildSimulatorModal
        open={childSimulatorOpen}
        onClose={() => setChildSimulatorOpen(false)}
        activePairingCode={activePairingCode}
        selectedDevice={selectedDevice}
        apps={apps}
        onSubmitPairingRequest={handleSubmitPairingRequest}
      />

      {/* Instant Alert Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 start-5 end-5 sm:end-auto sm:max-w-sm z-50 bg-[#2F2118] text-[#FAF7F2] border border-[#5A4230] rounded-2xl p-4 shadow-lg flex items-start justify-between gap-3"
        >
          <div className="min-w-0 space-y-0.5">
            <div className="text-sm font-bold">{toast.title}</div>
            <div className="text-xs text-[#E4DACB] leading-relaxed">
              {toast.body}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-[#E4DACB] hover:text-white cursor-pointer p-0.5 shrink-0"
            aria-label="إغلاق التنبيه"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
