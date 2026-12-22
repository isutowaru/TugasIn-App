import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { getFirebaseFirestore } from './firebase';
import { normalizeTask, taskFields, TaskDataError } from './taskData';
import { categories } from '../constants/theme';

const maxCategoryLength = 40;
const maxCustomCategories = 50;

function getUserTasksCollection(uid) {
  if (typeof uid !== 'string' || uid.trim() === '') {
    throw new TaskDataError('Silakan masuk kembali untuk mengakses tugas.');
  }

  return collection(getFirebaseFirestore(), 'users', uid, 'tasks');
}

function getUserCategoriesDocument(uid) {
  if (typeof uid !== 'string' || uid.trim() === '') {
    throw new TaskDataError('Silakan masuk kembali untuk mengakses kategori.');
  }

  return doc(getFirebaseFirestore(), 'users', uid, 'settings', 'categories');
}

function normalizeUserCategories(values) {
  if (!Array.isArray(values)) {
    throw new TaskDataError('Data kategori akun tidak valid.');
  }

  const seen = new Set(categories.map((name) => name.toLowerCase()));
  return values.map((value) => {
    if (typeof value !== 'string') {
      throw new TaskDataError('Nama kategori akun tidak valid.');
    }

    const name = value.trim();
    const key = name.toLowerCase();
    if (!name || name.length > maxCategoryLength || seen.has(key)) {
      throw new TaskDataError('Daftar kategori akun berisi nama kosong, duplikat, atau terlalu panjang.');
    }

    seen.add(key);
    return name;
  });
}

function getUserTaskDocument(uid, taskId) {
  if (typeof taskId !== 'string' || taskId.trim() === '') {
    throw new TaskDataError('Task ID must be a non-empty string.');
  }

  return doc(getUserTasksCollection(uid), taskId);
}

export function subscribeToUserTasks(uid, onTasks, onError) {
  const tasksQuery = query(getUserTasksCollection(uid), orderBy('createdAt', 'desc'));

  return onSnapshot(
    tasksQuery,
    (snapshot) => {
      try {
        const tasks = snapshot.docs.map((taskDocument) => normalizeTask({
          ...taskDocument.data(),
          id: taskDocument.id,
        }, { generateId: false, allowCustomCategory: true }));
        onTasks(tasks);
      } catch (error) {
        onError(error);
      }
    },
    onError
  );
}

export function subscribeToUserCategories(uid, onCategories, onError) {
  return onSnapshot(
    getUserCategoriesDocument(uid),
    (snapshot) => {
      try {
        const values = snapshot.exists() ? snapshot.data().categories : [];
        onCategories(normalizeUserCategories(values));
      } catch (error) {
        onError(error);
      }
    },
    onError
  );
}

export async function addUserCategory(uid, value) {
  const name = typeof value === 'string' ? value.trim() : '';
  if (!name || name.length > maxCategoryLength) {
    throw new TaskDataError(`Nama kategori harus diisi (maksimal ${maxCategoryLength} karakter).`);
  }

  const nameKey = name.toLowerCase();
  if (categories.some((category) => category.toLowerCase() === nameKey)) {
    throw new TaskDataError('Kategori tersebut sudah tersedia.');
  }

  const categoryDocument = getUserCategoriesDocument(uid);
  return runTransaction(getFirebaseFirestore(), async (transaction) => {
    const snapshot = await transaction.get(categoryDocument);
    const existing = snapshot.exists() ? snapshot.data().categories : [];
    const currentCategories = normalizeUserCategories(existing);
    if (currentCategories.some((category) => category.toLowerCase() === nameKey)) {
      throw new TaskDataError('Kategori tersebut sudah tersedia di akunmu.');
    }
    if (currentCategories.length >= maxCustomCategories) {
      throw new TaskDataError(`Akunmu sudah mencapai batas ${maxCustomCategories} kategori tambahan.`);
    }

    transaction.set(categoryDocument, {
      categories: [...currentCategories, name],
      updatedAt: serverTimestamp(),
    });
    return name;
  });
}

export async function deleteUserCategory(uid, value) {
  const name = typeof value === 'string' ? value.trim() : '';
  if (!name) {
    throw new TaskDataError('Nama kategori yang akan dihapus tidak valid.');
  }
  if (categories.some((category) => category.toLowerCase() === name.toLowerCase())) {
    throw new TaskDataError('Kategori bawaan tidak dapat dihapus.');
  }

  const matchingTasks = query(
    getUserTasksCollection(uid),
    where('category', '==', name),
    limit(1)
  );
  const tasksSnapshot = await getDocs(matchingTasks);
  if (!tasksSnapshot.empty) {
    throw new TaskDataError(
      'Kategori ini masih dipakai oleh tugas. Ubah kategori tugas tersebut sebelum menghapusnya.'
    );
  }

  const categoryDocument = getUserCategoriesDocument(uid);
  return runTransaction(getFirebaseFirestore(), async (transaction) => {
    const snapshot = await transaction.get(categoryDocument);
    if (!snapshot.exists()) {
      throw new TaskDataError('Kategori tidak ditemukan di akunmu.');
    }

    const currentCategories = normalizeUserCategories(snapshot.data().categories);
    const categoryIndex = currentCategories.findIndex(
      (category) => category.toLowerCase() === name.toLowerCase()
    );
    if (categoryIndex === -1) {
      throw new TaskDataError('Kategori tidak ditemukan di akunmu.');
    }

    transaction.set(categoryDocument, {
      categories: currentCategories.filter((_, index) => index !== categoryIndex),
      updatedAt: serverTimestamp(),
    });
    return currentCategories[categoryIndex];
  });
}

export async function addUserTask(uid, task) {
  const taskDocument = doc(getUserTasksCollection(uid));
  const normalizedTask = normalizeTask({
    ...task,
    id: taskDocument.id,
  }, { generateId: false, allowCustomCategory: true });
  const taskData = {};
  for (const field of taskFields) {
    taskData[field] = normalizedTask[field];
  }
  await setDoc(taskDocument, {
    ...taskData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return normalizedTask;
}

export async function updateUserTask(uid, taskId, changes) {
  if (!changes || typeof changes !== 'object') {
    throw new TaskDataError('Task changes must be an object.');
  }

  const changeKeys = Object.keys(changes);
  const unsupportedKeys = changeKeys.filter((key) => !taskFields.includes(key));
  if (unsupportedKeys.length > 0) {
    throw new TaskDataError(`Unsupported task fields: ${unsupportedKeys.join(', ')}`);
  }
  if (changeKeys.length === 0) {
    throw new TaskDataError('At least one task field must be updated.');
  }

  const taskDocument = getUserTaskDocument(uid, taskId);
  const snapshot = await getDoc(taskDocument);
  if (!snapshot.exists()) return null;

  const existingTask = normalizeTask({
    ...snapshot.data(),
    id: snapshot.id,
  }, { generateId: false, allowCustomCategory: true });
  const updatedTask = normalizeTask({
    ...existingTask,
    ...changes,
    id: taskId,
  }, { generateId: false, allowCustomCategory: true });
  const taskData = Object.fromEntries(
    taskFields.map((field) => [field, updatedTask[field]])
  );

  await updateDoc(taskDocument, {
    ...taskData,
    updatedAt: serverTimestamp(),
  });

  return updatedTask;
}

export async function deleteUserTask(uid, taskId) {
  const taskDocument = getUserTaskDocument(uid, taskId);
  const snapshot = await getDoc(taskDocument);
  if (!snapshot.exists()) return false;

  await deleteDoc(taskDocument);
  return true;
}

export function getTaskErrorMessage(error) {
  const code = error && typeof error === 'object' ? error.code : null;

  if (code === 'permission-denied' || code === 'firestore/permission-denied') {
    return 'Akses Firestore ditolak. Pastikan database dibuat dan firestore.rules sudah dipublikasikan.';
  }
  if (code === 'unavailable' || code === 'firestore/unavailable') {
    return 'Tidak dapat terhubung ke Firestore. Periksa koneksi internet lalu coba lagi.';
  }
  if (code === 'unauthenticated' || code === 'firestore/unauthenticated') {
    return 'Sesi login berakhir. Silakan masuk kembali.';
  }

  return error instanceof Error
    ? error.message
    : 'Terjadi kesalahan saat mengakses data tugas.';
}
