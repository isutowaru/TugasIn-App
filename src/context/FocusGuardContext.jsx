import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import { useTasks } from './TaskContext';
import { DEFAULT_LOCK_PACKAGES, FOCUS_MODES } from '../constants/focusApps';
import {
  enforceFocusLock,
  getLockPackages,
  getLockState,
  getOverdueGroupTasks,
  getTodayKey,
  saveLockPackages,
} from '../services/focusGuard';

/**
 * Konteks penegakan kunci Fokus Mode akibat deadline kelompok yang terlewat.
 *
 * Konteks ini tidak menggantikan `TaskContext`; ia hanya membaca `groupTasks`
 * dari sana lalu menyelaraskan lapisan native setiap data berubah.
 */
const FocusGuardContext = createContext({
  locked: false,
  mode: FOCUS_MODES.none,
  ready: false,
  overdueTasks: [],
  overdueCount: 0,
  packages: [...DEFAULT_LOCK_PACKAGES],
  reason: '',
  todayKey: null,
  nativeApplied: false,
  error: null,
  recheck: async () => {},
  updatePackages: async () => {},
});

const ROLLOVER_TICK_MS = 60 * 1000;

export function FocusGuardProvider({ children }) {
  const {
    user,
    groupTasks,
    groupTaskLoading,
    groupTaskError,
    groupTaskFromCache,
  } = useTasks();
  const uid = user?.uid ?? null;

  const [todayKey, setTodayKey] = useState(() => getTodayKey());
  const [refreshTick, setRefreshTick] = useState(0);

  // Pilihan paket disimpan bersama uid-nya sehingga pergantian akun tidak
  // sempat menampilkan daftar milik akun sebelumnya.
  const [packageState, setPackageState] = useState({
    uid: null,
    list: DEFAULT_LOCK_PACKAGES,
  });
  const packages = packageState.uid === uid ? packageState.list : DEFAULT_LOCK_PACKAGES;

  const [lockedState, setLockedState] = useState(false);
  const [modeState, setModeState] = useState(FOCUS_MODES.none);
  const [reason, setReason] = useState('');
  const [overdueTasks, setOverdueTasks] = useState([]);
  const [nativeAppliedState, setNativeAppliedState] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(null);

  // Penanda urutan agar hasil evaluasi yang sudah usang tidak menimpa yang baru.
  const runTokenRef = useRef(0);

  // Tanpa akun tidak ada kunci yang relevan, jadi nilai turunan dipakai agar
  // tidak perlu menyetel ulang state saat pengguna keluar.
  const hasUser = Boolean(uid);
  const locked = hasUser && lockedState;
  const mode = hasUser ? modeState : FOCUS_MODES.none;
  const nativeApplied = hasUser && nativeAppliedState;

  // Perbarui tanggal acuan setiap menit agar kunci ikut aktif saat tengah
  // malam lewat tanpa pengguna harus menutup aplikasi.
  useEffect(() => {
    const interval = setInterval(() => {
      const next = getTodayKey();
      setTodayKey((current) => (current === next ? current : next));
    }, ROLLOVER_TICK_MS);
    return () => clearInterval(interval);
  }, []);

  // Muat pilihan aplikasi yang diblokir untuk akun aktif. Tanpa uid, nilai
  // turunan di atas sudah mengembalikan preset bawaan.
  useEffect(() => {
    if (!uid) return undefined;
    let active = true;

    getLockPackages(uid)
      .then((stored) => {
        if (active) setPackageState({ uid, list: stored });
      })
      .catch(() => {
        if (active) setPackageState({ uid, list: DEFAULT_LOCK_PACKAGES });
      });

    return () => { active = false; };
  }, [uid]);

  // Kunci yang tersimpan dipulihkan lebih dulu agar aplikasi yang dibuka ulang
  // tanpa jaringan tetap menampilkan layar kunci yang sama seperti sebelumnya.
  useEffect(() => {
    if (!uid) return undefined;
    let active = true;

    getLockState(uid)
      .then((stored) => {
        if (!active || !stored?.locked) return;
        setLockedState(true);
        setModeState(FOCUS_MODES.locked);
        setReason(stored.reason);
      })
      .catch(() => {
        // Status tersimpan bersifat pelengkap; kegagalan bacanya tidak fatal.
      });

    return () => { active = false; };
  }, [uid]);

  // Penegakan utama: berjalan saat data tugas kelompok berubah, hari berganti,
  // atau pengguna meminta pemeriksaan ulang.
  useEffect(() => {
    if (!uid) return undefined;
    if (groupTaskLoading && groupTasks.length === 0) return undefined;

    const token = runTokenRef.current + 1;
    runTokenRef.current = token;
    let cancelled = false;

    const isCurrent = () => !cancelled && runTokenRef.current === token;

    if (groupTaskError && groupTasks.length === 0) {
      // Gagal memuat data kelompok, misalnya saat perangkat offline. Daftar
      // kosong akibat kegagalan jaringan bukan bukti bahwa tugas sudah selesai,
      // jadi lapisan native tidak boleh dibersihkan. Kunci terakhir dipertahankan.
      Promise.resolve().then(() => {
        if (isCurrent()) setReady(true);
      });
      return () => { cancelled = true; };
    }

    enforceFocusLock({
      uid,
      groupTasks,
      packages,
      dataFromCache: groupTaskFromCache,
    })
      .then((result) => {
        if (!isCurrent()) return;
        setLockedState(result.locked);
        setModeState(result.mode);
        setReason(result.reason);
        // Saat data masih berasal dari cache DAN kunci memang masih berlaku,
        // daftar yang pernah diketahui dipertahankan agar layar kunci tidak
        // mendadak kosong ketika offline. Begitu kunci lepas, daftar lama harus
        // ikut dibuang supaya tidak menampilkan tugas yang sudah disetujui.
        setOverdueTasks((current) => (
          result.staleSource && result.locked && result.overdueTasks.length === 0
            ? current
            : result.overdueTasks
        ));
        setNativeAppliedState(result.nativeApplied);
        setError(null);
        setReady(true);
      })
      .catch((caught) => {
        if (!isCurrent()) return;
        setError(
          caught instanceof Error
            ? caught
            : new Error('Kunci Fokus Mode gagal dievaluasi.')
        );
        // Tetap laporkan kondisi dari data lokal agar layar kunci tidak hilang
        // hanya karena lapisan native bermasalah.
        setOverdueTasks(getOverdueGroupTasks(groupTasks, getTodayKey()));
        setReady(true);
      });

    return () => { cancelled = true; };
  }, [
    uid,
    groupTasks,
    packages,
    todayKey,
    groupTaskLoading,
    groupTaskError,
    groupTaskFromCache,
    refreshTick,
  ]);

  const recheck = useCallback(() => {
    setRefreshTick((current) => current + 1);
  }, []);

  // Saat aplikasi kembali ke depan, data Firestore mungkin sudah basi.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setRefreshTick((current) => current + 1);
    });
    return () => subscription.remove();
  }, []);

  const updatePackages = useCallback(async (nextPackages) => {
    if (!uid) return;
    const saved = await saveLockPackages(uid, nextPackages);
    setPackageState({ uid, list: saved });
  }, [uid]);

  const value = useMemo(() => ({
    locked,
    mode,
    ready: hasUser ? ready : true,
    overdueTasks: hasUser ? overdueTasks : [],
    overdueCount: hasUser ? overdueTasks.length : 0,
    // Menandai bahwa daftar tugas berasal dari cache lokal, sehingga daftar
    // kosong belum bisa diartikan sebagai "tidak ada tugas terlambat".
    dataFromCache: hasUser ? groupTaskFromCache : false,
    packages,
    reason: hasUser ? reason : '',
    todayKey,
    nativeApplied,
    error: hasUser ? error : null,
    recheck,
    updatePackages,
  }), [
    locked,
    mode,
    hasUser,
    ready,
    overdueTasks,
    groupTaskFromCache,
    packages,
    reason,
    todayKey,
    nativeApplied,
    error,
    recheck,
    updatePackages,
  ]);

  return (
    <FocusGuardContext.Provider value={value}>{children}</FocusGuardContext.Provider>
  );
}

export const useFocusGuard = () => useContext(FocusGuardContext);