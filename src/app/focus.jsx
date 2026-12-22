import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, EmptyState, Heading, Page } from '../components/UI';
import { C } from '../constants/theme';
import { FOCUS_MODES, PRESET_APPS } from '../constants/focusApps';
import { useTasks } from '../context/TaskContext';
import { useFocusGuard } from '../context/FocusGuardContext';
import {
  getInstalledApps,
  getNativeFocusSession,
  hasAccessibilityPermission,
  isFocusBlockerAvailable,
  openAccessibilitySettings,
  startBlocking,
  stopBlocking,
} from '../services/focusBlockerNative';
import {
  clearFocusSession,
  getFocusSession,
  saveFocusSession,
} from '../services/focusSession';

const DURATIONS = [25, 50, 90];

function getTaskKey(task) {
  return task.groupId ? `${task.groupId}:${task.id}` : `personal:${task.id}`;
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

export default function FocusMode() {
  const { taskId } = useLocalSearchParams();
  const { tasks, groupTasks, user } = useTasks();
  const {
    locked: overdueLocked,
    overdueTasks,
    reason: lockReason,
    recheck: recheckLock,
  } = useFocusGuard();
  const [loading, setLoading] = useState(true);
  const [supported, setSupported] = useState(false);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const [installedApps, setInstalledApps] = useState([]);
  // Pilihan pengguna disimpan sebagai `null` selama belum menyentuh layar.
  // Nilai awalnya diturunkan saat render, bukan lewat setState di dalam effect.
  const [packageChoice, setPackageChoice] = useState(null);
  const [taskKeyChoice, setTaskKeyChoice] = useState(null);
  const [duration, setDuration] = useState(25);
  const [search, setSearch] = useState('');
  const [session, setSession] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const availableTasks = useMemo(
    () => [...tasks, ...groupTasks].filter((task) => task.status === 'In Progress'),
    [tasks, groupTasks]
  );
  const presetDefaults = useMemo(
    () => PRESET_APPS
      .filter((preset) => installedApps.some((app) => app.packageName === preset.packageName))
      .map((preset) => preset.packageName),
    [installedApps]
  );
  const selectedPackages = packageChoice ?? presetDefaults;
  const routeTaskKey = useMemo(() => {
    const routeTask = availableTasks.find((task) => task.id === taskId);
    return routeTask ? getTaskKey(routeTask) : '';
  }, [availableTasks, taskId]);
  const selectedTaskKey = taskKeyChoice ?? routeTaskKey;
  const selectedTask = availableTasks.find((task) => getTaskKey(task) === selectedTaskKey);
  const presetPackages = useMemo(
    () => new Set(PRESET_APPS.map((app) => app.packageName)),
    []
  );
  const otherApps = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return installedApps.filter((app) => (
      !presetPackages.has(app.packageName)
      && (!query || app.label.toLocaleLowerCase().includes(query))
    ));
  }, [installedApps, presetPackages, search]);

  useFocusEffect(useCallback(() => {
    let active = true;
    setLoading(true);
    setError(null);

    const load = async () => {
      if (!isFocusBlockerAvailable()) {
        if (active) {
          setSupported(false);
          setLoading(false);
        }
        return;
      }

      const [apps, permission, nativeSession, savedSession] = await Promise.all([
        getInstalledApps(),
        hasAccessibilityPermission(),
        getNativeFocusSession(),
        getFocusSession(user.uid),
      ]);
      if (!active) return;

      setSupported(true);
      setInstalledApps(apps);
      setPermissionGranted(permission);
      // Kunci akibat deadline bukan sesi manual: ia tidak punya waktu
      // kedaluwarsa, jadi tidak boleh ditampilkan sebagai sesi timer.
      if (nativeSession.mode === FOCUS_MODES.timer) {
        const restoredSession = savedSession || {
          taskTitle: 'Sesi Fokus Mode',
          packageNames: nativeSession.packages,
          expiresAt: nativeSession.expiresAt,
        };
        setSession(restoredSession);
        setRemainingSeconds(Math.max(
          0,
          Math.ceil((restoredSession.expiresAt - Date.now()) / 1000)
        ));
      } else {
        if (savedSession) await clearFocusSession(user.uid);
        setSession(null);
      }
      setLoading(false);
    };

    load().catch((loadError) => {
      if (!active) return;
      setError(getErrorMessage(loadError));
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [user.uid]));

  useEffect(() => {
    if (!session) return undefined;
    const timer = setInterval(() => {
      setRemainingSeconds(Math.max(0, Math.ceil((session.expiresAt - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(timer);
  }, [session]);

  useEffect(() => {
    if (!session || remainingSeconds > 0 || !supported || !user?.uid) return undefined;
    let active = true;
    // Sesi manual tanpa sisa waktu memang sudah selesai. Kunci paksa tidak
    // pernah memiliki `expiresAt`, sehingga tidak ikut dihentikan di sini.
    if (session.mode === FOCUS_MODES.locked) return undefined;
    const finishExpiredSession = async () => {
      try {
        await stopBlocking();
        await clearFocusSession(user.uid);
        if (active) setSession(null);
      } catch (stopError) {
        if (active) setError(getErrorMessage(stopError));
      }
    };
    finishExpiredSession();
    return () => {
      active = false;
    };
  }, [remainingSeconds, session, supported, user?.uid]);

  const refreshPermission = async () => {
    try {
      const permission = await hasAccessibilityPermission();
      setPermissionGranted(permission);
      setError(null);
    } catch (permissionError) {
      setError(getErrorMessage(permissionError));
    }
  };

  const requestAccessibilityPermission = () => {
    Alert.alert(
      'Izin Aksesibilitas untuk Fokus Mode',
      'TugasIn menggunakan izin ini hanya untuk mendeteksi nama paket aplikasi yang sedang terbuka dan menampilkan layar pemblokir. Isi layar, teks, dan ketikan tidak dibaca atau disimpan. Daftar aplikasi disimpan di perangkat. Izin dapat dinonaktifkan kapan saja melalui Setelan Android.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Lanjutkan ke Setelan',
          onPress: () => openAccessibilitySettings().catch((settingsError) => {
            setError(getErrorMessage(settingsError));
          }),
        },
      ]
    );
  };

  const togglePackage = (packageName) => {
    setPackageChoice((current) => {
      const base = current ?? presetDefaults;
      return base.includes(packageName)
        ? base.filter((value) => value !== packageName)
        : [...base, packageName];
    });
  };

  const startSession = async () => {
    if (!selectedTask) {
      setError('Pilih tugas dengan status In Progress terlebih dahulu.');
      return;
    }
    if (selectedPackages.length === 0) {
      setError('Pilih setidaknya satu aplikasi yang ingin diblokir.');
      return;
    }
    if (!permissionGranted) {
      setError('Aktifkan izin Aksesibilitas TugasIn sebelum memulai sesi.');
      return;
    }

    const expiresAt = Date.now() + duration * 60 * 1000;
    const nextSession = {
      taskId: selectedTask.id,
      taskTitle: selectedTask.title,
      groupId: selectedTask.groupId || null,
      packageNames: selectedPackages,
      expiresAt,
    };
    setBusy(true);
    setError(null);
    try {
      await startBlocking(selectedPackages, expiresAt);
      try {
        await saveFocusSession(user.uid, nextSession);
      } catch (storageError) {
        await stopBlocking();
        throw storageError;
      }
      setSession(nextSession);
      setRemainingSeconds(Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000)));
    } catch (startError) {
      setError(getErrorMessage(startError));
    } finally {
      setBusy(false);
    }
  };

  const endSession = async () => {
    setBusy(true);
    setError(null);
    try {
      await stopBlocking();
      await clearFocusSession(user.uid);
      setSession(null);
    } catch (stopError) {
      setError(getErrorMessage(stopError));
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <Page>
        <Heading title="Fokus Mode" subtitle="Menyiapkan sesi fokus" />
        <View style={{ minHeight: 180, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator size="large" color={C.primary} />
        </View>
      </Page>
    );
  }

  return (
    <Page>
      <Heading title="Fokus Mode" subtitle="Fokus pada satu tugas, blokir aplikasi pilihanmu." />

      {overdueLocked ? (
        <Card style={{ backgroundColor: '#FFF1F2', borderColor: '#F8D5D9' }}>
          <Text style={{ color: C.danger, fontSize: 15, fontWeight: '800' }}>
            Mode fokus terkunci
          </Text>
          <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 8 }}>
            {lockReason
              || `${overdueTasks.length} tugas kelompok melewati deadline dan belum disetujui pembuat proyek.`}
          </Text>
          <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, marginTop: 8 }}>
            Kunci ini tidak bisa dilepas dari layar ini. Menjalankan atau menghentikan sesi manual di bawah tidak membuka kuncinya.
          </Text>
          <Button
            title="Lihat tugas yang harus diselesaikan"
            icon="lock-closed-outline"
            onPress={() => router.push('/focus-locked')}
            style={{ marginTop: 14 }}
          />
          <Pressable onPress={recheckLock} style={{ paddingVertical: 10 }}>
            <Text style={{ color: C.primary, fontSize: 12, fontWeight: '700', textAlign: 'center' }}>
              Periksa ulang status kunci
            </Text>
          </Pressable>
        </Card>
      ) : null}

      {!supported ? (
        <Card style={{ borderColor: C.warning }}>
          <Text style={{ color: C.text, fontSize: 15, fontWeight: '800' }}>
            Development build Android diperlukan
          </Text>
          <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 8 }}>
            Expo Go tidak dapat memuat layanan Android untuk memblokir aplikasi. Buat dan jalankan development build TugasIn untuk menggunakan fitur ini.
          </Text>
        </Card>
      ) : null}

      {error ? (
        <Card style={{ borderColor: C.danger }}>
          <Text style={{ color: C.danger, fontSize: 13, lineHeight: 20 }}>{error}</Text>
        </Card>
      ) : null}

      {supported && session ? (
        <Card style={{ backgroundColor: C.primary, borderColor: C.primary }}>
          <Text style={{ color: '#E4E8FF', fontSize: 13, fontWeight: '700' }}>
            Sesi fokus aktif
          </Text>
          <Text style={{ color: C.white, fontSize: 20, fontWeight: '900', marginTop: 5 }}>
            {session.taskTitle}
          </Text>
          <Text style={{ color: C.white, fontSize: 32, fontWeight: '900', marginTop: 12 }}>
            {Math.floor(remainingSeconds / 60)}:{String(remainingSeconds % 60).padStart(2, '0')}
          </Text>
          <Text style={{ color: '#E4E8FF', fontSize: 12, marginTop: 8 }}>
            Aplikasi terpilih diblokir sampai sesi berakhir atau kamu menghentikannya.
          </Text>
          <Button
            title={busy ? 'Menghentikan...' : 'Akhiri sesi fokus'}
            icon="stop-circle-outline"
            outline
            onPress={busy ? undefined : endSession}
            style={{ marginTop: 16 }}
          />
        </Card>
      ) : null}

      {supported && !session ? (
        <>
          <Card>
            <Text style={{ color: C.text, fontSize: 15, fontWeight: '800' }}>
              Izin Aksesibilitas Android
            </Text>
            <Text style={{ color: C.muted, fontSize: 13, lineHeight: 20, marginTop: 8 }}>
              Fokus Mode mendeteksi nama paket aplikasi yang sedang terbuka untuk mencocokkan daftar blokir. TugasIn tidak membaca isi layar, teks, atau ketikan. Pemblokiran hanya aktif selama sesi dan dapat dihentikan atau dinonaktifkan dari Setelan Android.
            </Text>
            <Button
              title={permissionGranted ? 'Izin sudah aktif' : 'Buka Setelan Aksesibilitas'}
              icon={permissionGranted ? 'checkmark-circle-outline' : 'settings-outline'}
              outline={permissionGranted}
              onPress={permissionGranted ? refreshPermission : requestAccessibilityPermission}
              style={{ marginTop: 14 }}
            />
            {permissionGranted ? (
              <Pressable onPress={refreshPermission} style={{ paddingVertical: 10 }}>
                <Text style={{ color: C.primary, fontSize: 12, fontWeight: '700', textAlign: 'center' }}>
                  Periksa izin lagi
                </Text>
              </Pressable>
            ) : null}
          </Card>

          <Heading title="Pilih tugas" subtitle="Hanya tugas berstatus In Progress yang bisa dipilih." />
          {availableTasks.length > 0 ? availableTasks.map((task) => {
            const taskKey = getTaskKey(task);
            const selected = taskKey === selectedTaskKey;
            return (
              <Pressable
                key={taskKey}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => setTaskKeyChoice(taskKey)}
              >
                <Card style={{
                  borderColor: selected ? C.primary : C.border,
                  backgroundColor: selected ? C.pale : C.white,
                }}>
                  <Text style={{ color: C.text, fontSize: 14, fontWeight: '800' }}>{task.title}</Text>
                  <Text style={{ color: C.muted, fontSize: 12, marginTop: 5 }}>
                    {task.groupName ? `Kelompok: ${task.groupName}` : 'Tugas pribadi'}
                  </Text>
                </Card>
              </Pressable>
            );
          }) : (
            <EmptyState
              icon="play-circle-outline"
              title="Belum ada tugas yang berjalan"
              description="Ubah status tugas menjadi In Progress terlebih dahulu."
            />
          )}

          <Heading title="Pilih aplikasi" subtitle="Preset hanya tampil jika aplikasinya terpasang." />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {PRESET_APPS.map((app) => {
              const installed = installedApps.some((item) => item.packageName === app.packageName);
              if (!installed) return null;
              return (
                <Chip
                  key={app.packageName}
                  label={app.label}
                  active={selectedPackages.includes(app.packageName)}
                  onPress={() => togglePackage(app.packageName)}
                />
              );
            })}
          </View>
          <Card>
            <Text style={{ color: C.text, fontSize: 14, fontWeight: '800', marginBottom: 10 }}>
              Aplikasi lain dan game
            </Text>
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Cari aplikasi terpasang"
              placeholderTextColor={C.muted}
              accessibilityLabel="Cari aplikasi terpasang"
              style={{
                minHeight: 46,
                borderWidth: 1,
                borderColor: C.border,
                borderRadius: 12,
                paddingHorizontal: 12,
                color: C.text,
                marginBottom: 8,
              }}
            />
            {otherApps.length > 0 ? otherApps.map((app) => {
              const selected = selectedPackages.includes(app.packageName);
              return (
                <Pressable
                  key={app.packageName}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: selected }}
                  onPress={() => togglePackage(app.packageName)}
                  style={{
                    minHeight: 45,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottomWidth: 1,
                    borderBottomColor: C.border,
                  }}
                >
                  <Text style={{ color: C.text, fontSize: 13 }}>{app.label}</Text>
                  <Text style={{ color: selected ? C.primary : C.muted, fontWeight: '800' }}>
                    {selected ? 'Dipilih' : 'Pilih'}
                  </Text>
                </Pressable>
              );
            }) : (
              <Text style={{ color: C.muted, fontSize: 12, lineHeight: 18, paddingVertical: 8 }}>
                Tidak ada aplikasi lain yang cocok dengan pencarian.
              </Text>
            )}
          </Card>

          <Heading title="Durasi sesi" subtitle="Pemblokiran berakhir otomatis setelah durasi ini." />
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            {DURATIONS.map((minutes) => (
              <Chip
                key={minutes}
                label={`${minutes} menit`}
                active={duration === minutes}
                onPress={() => setDuration(minutes)}
              />
            ))}
          </View>
          <Button
            title={busy ? 'Memulai sesi...' : 'Mulai Fokus Mode'}
            icon="timer-outline"
            onPress={busy || !supported ? undefined : startSession}
            style={{ marginBottom: 12 }}
          />
        </>
      ) : null}
    </Page>
  );
}
