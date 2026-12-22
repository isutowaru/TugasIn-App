import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_LOCK_PACKAGES,
  FOCUS_MODES,
  LOCK_PACKAGE_PREFERENCE_PREFIX,
  LOCK_STATE_STORAGE_PREFIX,
} from '../constants/focusApps';
import {
  clearOverdueWatchList,
  getNativeFocusSession,
  isFocusBlockerAvailable,
  setOverdueWatchList,
  stopLockedBlocking,
} from './focusBlockerNative';
import { getLocalDateKey, isValidCalendarDate } from '../utils/date';

/**
 * Satu-satunya status yang melepas kunci paksa. `Pending Review` sengaja tidak
 * termasuk: anggota tetap terblokir sampai pembuat proyek menyetujui.
 */
const RELEASED_STATUS = 'Completed';

export const OVERDUE_ACTIONS = {
  start: 'start',
  submit: 'submit',
  waiting: 'waiting',
};

function requireUid(uid) {
  if (typeof uid !== 'string' || !uid.trim()) {
    throw new Error('Akun diperlukan untuk menegakkan kunci Fokus Mode.');
  }
  return uid.trim();
}

function normalizePackages(packages) {
  if (!Array.isArray(packages)) return [...DEFAULT_LOCK_PACKAGES];
  const cleaned = packages
    .filter((entry) => typeof entry === 'string')
    .map((entry) => entry.trim())
    .filter(Boolean);
  return cleaned.length > 0 ? [...new Set(cleaned)] : [...DEFAULT_LOCK_PACKAGES];
}

/**
 * Menentukan tanggal acuan evaluasi. Nilai null berarti tanggal perangkat tidak
 * dapat dipercaya, sehingga tidak ada kunci yang boleh ditegakkan.
 */
export function getTodayKey() {
  return getLocalDateKey(new Date());
}

function isWatchableTask(task) {
  return Boolean(task)
    && typeof task === 'object'
    && typeof task.deadline === 'string'
    && isValidCalendarDate(task.deadline);
}

/**
 * Mengambil tugas kelompok yang sudah melewati deadline dan belum disetujui
 * pembuat proyek.
 *
 * Perbandingan memakai string `YYYY-MM-DD` yang selalu nol-terisi, sehingga
 * urutan leksikografis setara dengan urutan kronologis. Tugas yang deadlinenya
 * hari ini belum dianggap terlambat: kunci baru aktif setelah pukul 23:59.
 */
export function getOverdueGroupTasks(groupTasks, todayKey = getTodayKey()) {
  if (!Array.isArray(groupTasks) || !todayKey) return [];

  return groupTasks
    .filter((task) => isWatchableTask(task))
    .filter((task) => task.status !== RELEASED_STATUS && task.deadline < todayKey)
    .sort((a, b) => {
      if (a.deadline !== b.deadline) return a.deadline < b.deadline ? -1 : 1;
      return String(a.title ?? '').localeCompare(String(b.title ?? ''));
    });
}

export function hasOverdueGroupTasks(groupTasks, todayKey = getTodayKey()) {
  return getOverdueGroupTasks(groupTasks, todayKey).length > 0;
}

/**
 * Membangun payload daftar pantau untuk lapisan native.
 *
 * Daftar ini memuat seluruh tugas yang belum selesai — termasuk yang deadlinenya
 * masih di depan — agar Accessibility Service dapat mengaktifkan kunci sendiri
 * saat tengah malam lewat walaupun aplikasi TugasIn tidak sedang dibuka.
 */
export function buildWatchList(groupTasks) {
  if (!Array.isArray(groupTasks)) return [];

  const seen = new Set();
  const watchList = [];

  for (const task of groupTasks) {
    if (!isWatchableTask(task)) continue;
    if (task.status === RELEASED_STATUS) continue;

    const key = `${task.groupId ?? ''}:${task.id ?? task.title}`;
    if (seen.has(key)) continue;
    seen.add(key);

    watchList.push({
      title: typeof task.title === 'string' && task.title.trim()
        ? task.title.trim()
        : 'Tugas tanpa judul',
      deadline: task.deadline,
      status: typeof task.status === 'string' && task.status.trim()
        ? task.status
        : 'To Do',
    });
  }

  return watchList.sort((a, b) => {
    if (a.deadline !== b.deadline) return a.deadline < b.deadline ? -1 : 1;
    return a.title.localeCompare(b.title);
  });
}

/**
 * Aksi yang tersedia untuk sebuah tugas terlambat. Dipakai layar kunci agar
 * tombolnya sesuai status dan tidak menawarkan jalan pintas melepas kunci.
 */
export function getOverdueAction(task) {
  if (!task) return OVERDUE_ACTIONS.waiting;
  if (task.status === 'To Do') return OVERDUE_ACTIONS.start;
  if (task.status === 'In Progress') return OVERDUE_ACTIONS.submit;
  return OVERDUE_ACTIONS.waiting;
}

// --- Persistensi preferensi ------------------------------------------------

function getPackageStorageKey(uid) {
  return `${LOCK_PACKAGE_PREFERENCE_PREFIX}${requireUid(uid)}`;
}

function getStateStorageKey(uid) {
  return `${LOCK_STATE_STORAGE_PREFIX}${requireUid(uid)}`;
}

export async function getLockPackages(uid) {
  const serialized = await AsyncStorage.getItem(getPackageStorageKey(uid));
  if (serialized === null) return [...DEFAULT_LOCK_PACKAGES];

  try {
    const parsed = JSON.parse(serialized);
    return normalizePackages(parsed);
  } catch {
    // Data rusak tidak boleh mematikan penegakan: kembali ke preset bawaan.
    return [...DEFAULT_LOCK_PACKAGES];
  }
}

export async function saveLockPackages(uid, packages) {
  const normalized = normalizePackages(packages);
  await AsyncStorage.setItem(getPackageStorageKey(uid), JSON.stringify(normalized));
  return normalized;
}

export async function getLockState(uid) {
  const serialized = await AsyncStorage.getItem(getStateStorageKey(uid));
  if (serialized === null) return null;

  try {
    const state = JSON.parse(serialized);
    if (!state || typeof state.locked !== 'boolean') return null;
    return {
      locked: state.locked,
      overdueCount: Number.isInteger(state.overdueCount) ? state.overdueCount : 0,
      overdueTitles: Array.isArray(state.overdueTitles) ? state.overdueTitles : [],
      packages: Array.isArray(state.packages) ? state.packages : [],
      hadWatchList: state.hadWatchList === true,
      reason: typeof state.reason === 'string' ? state.reason : '',
      updatedAt: typeof state.updatedAt === 'number' ? state.updatedAt : 0,
    };
  } catch {
    return null;
  }
}

export async function saveLockState(uid, state) {
  await AsyncStorage.setItem(getStateStorageKey(uid), JSON.stringify(state));
  return state;
}

export async function clearLockState(uid) {
  await AsyncStorage.removeItem(getStateStorageKey(uid));
}

/**
 * Menyelaraskan lapisan native dengan kondisi tugas kelompok terkini.
 *
 * Fungsi ini idempoten dan aman dipanggil setiap kali data tugas berubah.
 * Penulisan preferensi yang tidak perlu dihindari agar listener native tidak
 * terpicu tanpa alasan.
 */
export async function enforceFocusLock({
  uid,
  groupTasks,
  packages,
  dataFromCache = false,
} = {}) {
  const owner = requireUid(uid);
  const todayKey = getTodayKey();
  const overdueTasks = getOverdueGroupTasks(groupTasks, todayKey);
  const watchList = buildWatchList(groupTasks);
  const blockedPackages = normalizePackages(
    packages ?? (await getLockPackages(owner))
  );

  const previous = await getLockState(owner);
  const shouldBeLocked = overdueTasks.length > 0 && Boolean(todayKey);

  // Snapshot dari cache lokal bisa belum memuat seluruh tugas, misalnya saat
  // perangkat offline. Daftar kosong pada kondisi ini bukan bukti bahwa tugas
  // sudah disetujui pembuat, jadi lapisan native tidak boleh ditimpa.
  //
  // Penanda `dataFromCache` sengaja TIDAK dipakai langsung sebagai penentu.
  // `onSnapshot` tanpa `includeMetadataChanges` hanya memanggil ulang saat isi
  // dokumen berubah, sehingga perpindahan cache → server dengan isi identik
  // tidak selalu menghasilkan emisi baru. Akibatnya `dataFromCache` dapat
  // tertinggal bernilai `true` sepanjang sesi walau data sudah dari server.
  const staleSource = Boolean(dataFromCache);
  const persistedLocked = previous?.locked === true;
  // Cache yang tetap memuat tugas adalah bukti positif: bila tidak satu pun dari
  // tugas tersebut masih terlambat, berarti sudah disetujui pembuat dan kunci
  // harus lepas. Hanya cache yang benar-benar kosong yang ambigu, karena bisa
  // saja belum tersinkron penuh.
  const snapshotHasTasks = Array.isArray(groupTasks) && groupTasks.length > 0;
  const lockEvidenceMissing = staleSource && !snapshotHasTasks;

  let nativeSession = null;
  let nativeApplied = false;

  if (isFocusBlockerAvailable()) {
    try {
      if (lockEvidenceMissing) {
        // Tidak ada bukti apa pun: cache kosong dan belum pernah tersinkron.
        // Biarkan daftar pantau dan kunci native apa adanya. Rekonsiliasi
        // terjadwal di sisi native tetap berjalan dan tidak bergantung pada
        // pembaruan ini.
      } else if (watchList.length > 0) {
        // Menyimpan daftar pantau sekaligus memicu rekonsiliasi di sisi native.
        await setOverdueWatchList(watchList, blockedPackages);
      } else {
        // Tidak ada lagi yang perlu dipantau. Pembersihan ini juga melepas
        // sisa kunci, termasuk ketika semua tugas sudah disetujui pembuat.
        await clearOverdueWatchList();
      }

      // Setelah tidak ada tugas terlambat menurut data yang layak dipercaya,
      // lapisan kunci native dilepas secara eksplisit. Tanpa langkah ini sisa
      // `locked_active` di SharedPreferences dapat bertahan dan membuat aplikasi
      // lain tetap terblokir walaupun layar TugasIn sudah kembali normal.
      //
      // Syaratnya memakai `lockEvidenceMissing`, bukan `staleSource`. Sebelumnya
      // syarat `!staleSource` membuat pelepasan tidak pernah dijalankan ketika
      // penanda cache tertinggal `true`, sehingga overlay tetap muncul di
      // Instagram/TikTok padahal tugas sudah disetujui pembuat proyek.
      if (!lockEvidenceMissing && !shouldBeLocked) {
        await stopLockedBlocking();
      }
      nativeSession = await getNativeFocusSession();
      nativeApplied = true;
    } catch {
      // Kegagalan native tidak boleh membuat konteks aplikasi crash. Status di
      // JavaScript tetap dilaporkan agar layar kunci muncul dan pengguna tahu.
      nativeApplied = false;
    }
  }

  const staleLocked = lockEvidenceMissing && persistedLocked;
  const nativeLocked = nativeApplied && nativeSession?.mode === FOCUS_MODES.locked;

  // Kunci bersifat "lengket" HANYA ketika bukti dari server belum ada sama
  // sekali (cache kosong). Begitu data yang memuat tugas diterima, hasil
  // hitungan JavaScript adalah sumber kebenaran: bila tidak ada tugas terlambat,
  // kunci harus lepas walaupun lapisan native belum tersinkron.
  //
  // Sebelumnya `staleLocked` dan `nativeLocked` di-OR tanpa syarat, sehingga
  // status lama di AsyncStorage/SharedPreferences dapat menahan kunci selamanya
  // setelah tugas disetujui. Akibatnya pengguna terjebak di layar kunci yang
  // daftar tugasnya sudah kosong.
  const locked = shouldBeLocked || staleLocked || (lockEvidenceMissing && nativeLocked);
  // Kunci paksa mengalahkan sesi timer; jika tidak ada kunci, sesi manual tetap
  // dilaporkan apa adanya agar layar Fokus Mode tidak salah menampilkannya.
  const mode = locked
    ? FOCUS_MODES.locked
    : (nativeSession?.mode === FOCUS_MODES.timer ? FOCUS_MODES.timer : FOCUS_MODES.none);
  const reason = locked
    ? (buildReason(overdueTasks) || nativeSession?.reason
      || (staleLocked ? previous?.reason ?? '' : ''))
    : '';

  const nextState = {
    locked,
    overdueCount: overdueTasks.length || (staleLocked ? previous?.overdueCount ?? 0 : 0),
    overdueTitles: overdueTasks.length > 0
      ? overdueTasks.map((task) => task.title).filter(Boolean)
      : staleLocked ? previous?.overdueTitles ?? [] : [],
    packages: blockedPackages,
    hadWatchList: staleSource
      ? Boolean(previous?.hadWatchList) || watchList.length > 0
      : watchList.length > 0,
    reason: locked ? reason : '',
    updatedAt: Date.now(),
  };

  const changed = !previous
    || previous.locked !== nextState.locked
    || previous.overdueCount !== nextState.overdueCount
    || previous.hadWatchList !== nextState.hadWatchList
    || previous.reason !== nextState.reason
    || previous.packages.length !== nextState.packages.length;

  if (changed) {
    try {
      await saveLockState(owner, nextState);
    } catch {
      // Penyimpanan lokal bersifat pelengkap; penegakan native sudah berjalan.
    }
  }

  return {
    locked,
    shouldBeLocked,
    staleSource,
    overdueTasks,
    overdueCount: nextState.overdueCount,
    overdueTitles: nextState.overdueTitles,
    packages: blockedPackages,
    watchListSize: watchList.length,
    reason,
    titles: nativeSession?.titles ?? nextState.overdueTitles,
    mode,
    nativeApplied,
    todayKey,
  };
}

function buildReason(overdueTasks) {
  if (overdueTasks.length === 0) return '';
  if (overdueTasks.length === 1) {
    const title = overdueTasks[0].title || 'Tugas tanpa judul';
    return `"${title}" sudah melewati deadline dan belum disetujui pembuat proyek.`;
  }
  return `${overdueTasks.length} tugas kelompok sudah melewati deadline dan belum disetujui pembuat proyek.`;
}