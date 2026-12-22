import {
  arrayUnion,
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { statuses } from '../constants/theme';
import { getFirebaseFirestore } from './firebase';
import { normalizeTask, taskFields, TaskDataError } from './taskData';

const groupTaskStatuses = new Set([...statuses, 'Pending Review']);

function requireUid(uid) {
  if (typeof uid !== 'string' || uid.trim() === '') {
    throw new TaskDataError('Silakan masuk kembali untuk mengakses proyek.');
  }
}

function getGroupTaskCollection(groupId) {
  if (typeof groupId !== 'string' || groupId.trim() === '') {
    throw new TaskDataError('ID proyek tidak valid.');
  }

  return collection(getFirebaseFirestore(), 'groups', groupId, 'tasks');
}

function getGroupTaskDocument(groupId, taskId) {
  if (typeof taskId !== 'string' || taskId.trim() === '') {
    throw new TaskDataError('ID tugas tidak valid.');
  }

  return doc(getGroupTaskCollection(groupId), taskId);
}

function toGroup(snapshot) {
  const data = snapshot.data();
  if (
    typeof data.name !== 'string'
    || typeof data.ownerUid !== 'string'
    || !Array.isArray(data.memberUids)
    || !Array.isArray(data.memberEmails)
  ) {
    throw new TaskDataError(`Data proyek ${snapshot.id} tidak valid.`);
  }

  return { ...data, id: snapshot.id };
}

function toGroupTask(snapshot) {
  const data = snapshot.data();
  if (typeof data.createdByUid !== 'string' || !data.createdByUid.trim()) {
    throw new TaskDataError(`Data tugas proyek ${snapshot.id} tidak valid.`);
  }
  const completionNote = typeof data.completionNote === 'string' ? data.completionNote : '';
  if (completionNote.length > 2000) {
    throw new TaskDataError(`Catatan tugas proyek ${snapshot.id} terlalu panjang.`);
  }

  return {
    ...normalizeTask(
      { ...data, id: snapshot.id },
      {
        generateId: false,
        validStatuses: groupTaskStatuses,
        allowEmptyCategory: true,
      }
    ),
    createdByUid: data.createdByUid,
    assigneeUid: typeof data.assigneeUid === 'string' ? data.assigneeUid : null,
    completionNote,
  };
}

function timestampValue(timestamp) {
  return typeof timestamp?.toMillis === 'function' ? timestamp.toMillis() : 0;
}

export function subscribeToUserGroups(uid, onGroups, onError) {
  requireUid(uid);
  const groupsQuery = query(
    collection(getFirebaseFirestore(), 'groups'),
    where('memberUids', 'array-contains', uid)
  );

  // `includeMetadataChanges` wajib aktif. Tanpa opsi ini Firestore hanya
  // memanggil ulang listener ketika ISI dokumen berubah, sehingga perpindahan
  // dari cache lokal ke data server tidak pernah dilaporkan bila isinya sama.
  // Akibatnya penanda "dari cache" bisa tertinggal `true` sepanjang sesi, dan
  // lapisan penegak kunci menganggap data selalu belum tepercaya — kunci di
  // lapisan native pun tidak pernah dilepas walaupun tugas sudah disetujui.
  return onSnapshot(
    groupsQuery,
    { includeMetadataChanges: true },
    (snapshot) => {
      try {
        const groups = snapshot.docs
          .map(toGroup)
          .sort((a, b) => timestampValue(b.createdAt) - timestampValue(a.createdAt));
        // Penanda cache diteruskan agar pemanggil bisa membedakan data server
        // dengan data lokal yang mungkin belum lengkap.
        onGroups(groups, snapshot.metadata?.fromCache === true);
      } catch (error) {
        onError(error);
      }
    },
    onError
  );
}

export function subscribeToUserInvitations(email, onInvitations, onError) {
  if (typeof email !== 'string' || !email.trim()) {
    onInvitations([]);
    return () => {};
  }

  const invitationsQuery = query(
    collectionGroup(getFirebaseFirestore(), 'invitations'),
    where('invitedEmail', '==', email.trim().toLowerCase())
  );

  return onSnapshot(invitationsQuery, (snapshot) => {
    try {
      const invitations = snapshot.docs
        .map((invitation) => ({ id: invitation.id, ...invitation.data() }))
        .filter((invitation) => invitation.status === 'pending')
        .sort((a, b) => timestampValue(b.createdAt) - timestampValue(a.createdAt));
      onInvitations(invitations);
    } catch (error) {
      onError(error);
    }
  }, onError);
}

export function subscribeToGroup(groupId, onGroup, onError) {
  if (typeof groupId !== 'string' || !groupId.trim()) {
    throw new TaskDataError('ID proyek tidak valid.');
  }

  return onSnapshot(doc(getFirebaseFirestore(), 'groups', groupId), (snapshot) => {
    try {
      onGroup(snapshot.exists() ? toGroup(snapshot) : null);
    } catch (error) {
      onError(error);
    }
  }, onError);
}

export async function getGroup(groupId) {
  if (typeof groupId !== 'string' || !groupId.trim()) {
    throw new TaskDataError('ID proyek tidak valid.');
  }

  const snapshot = await getDoc(doc(getFirebaseFirestore(), 'groups', groupId));
  return snapshot.exists() ? toGroup(snapshot) : null;
}

export function subscribeToGroupTasks(groupId, onTasks, onError) {
  const tasksQuery = query(getGroupTaskCollection(groupId), orderBy('createdAt', 'desc'));

  // Lihat catatan pada `subscribeToUserGroups`: metadata ikut dipantau agar
  // penanda cache terkoreksi begitu server menjawab.
  return onSnapshot(
    tasksQuery,
    { includeMetadataChanges: true },
    (snapshot) => {
      try {
        onTasks(
          snapshot.docs.map(toGroupTask),
          snapshot.metadata?.fromCache === true
        );
      } catch (error) {
        onError(error);
      }
    },
    onError
  );
}

export function subscribeToAssignedGroupTasks(uid, onTasks, onError) {
  requireUid(uid);

  let active = true;
  let groupsInitialized = false;
  // Firestore dapat mengirim snapshot dari cache lokal, misalnya saat perangkat
  // offline. Penanda ini diteruskan ke lapisan penegak kunci agar daftar tugas
  // yang kosong karena cache tidak dianggap sebagai bukti tugas sudah selesai.
  let groupsFromCache = true;
  const groupSubscriptions = new Map();
  const groupsById = new Map();
  const tasksByGroupId = new Map();
  const tasksFromCacheByGroupId = new Map();
  const pendingGroupIds = new Set();

  const publishTasks = () => {
    const tasks = [];
    for (const [groupId, groupTasks] of tasksByGroupId) {
      const group = groupsById.get(groupId);
      if (!group) continue;

      for (const task of groupTasks) {
        if (task.assigneeUid === uid) {
          tasks.push({
            ...task,
            groupId,
            groupName: group.name,
          });
        }
      }
    }

    const ready = groupsInitialized && pendingGroupIds.size === 0;
    const fromCache = groupsFromCache
      || [...tasksFromCacheByGroupId.values()].some(Boolean);

    onTasks(tasks, ready, fromCache);
  };

  const unsubscribeGroups = subscribeToUserGroups(
    uid,
    (groups, groupsAreFromCache = false) => {
      if (!active) return;

      groupsFromCache = Boolean(groupsAreFromCache);
      const nextGroupIds = new Set(groups.map((group) => group.id));
      groups.forEach((group) => groupsById.set(group.id, group));

      for (const [groupId, unsubscribe] of groupSubscriptions) {
        if (!nextGroupIds.has(groupId)) {
          unsubscribe();
          groupSubscriptions.delete(groupId);
          groupsById.delete(groupId);
          tasksByGroupId.delete(groupId);
          tasksFromCacheByGroupId.delete(groupId);
          pendingGroupIds.delete(groupId);
        }
      }

      groups.forEach((group) => {
        if (groupSubscriptions.has(group.id)) return;

        pendingGroupIds.add(group.id);
        tasksByGroupId.set(group.id, []);
        tasksFromCacheByGroupId.set(group.id, true);
        try {
          const unsubscribe = subscribeToGroupTasks(
            group.id,
            (tasks, tasksAreFromCache = false) => {
              if (!active) return;
              tasksByGroupId.set(group.id, tasks);
              tasksFromCacheByGroupId.set(group.id, Boolean(tasksAreFromCache));
              pendingGroupIds.delete(group.id);
              publishTasks();
            },
            (error) => {
              if (!active) return;
              tasksByGroupId.set(group.id, []);
              // Data yang gagal dimuat tetap ditandai sebagai tidak tepercaya.
              tasksFromCacheByGroupId.set(group.id, true);
              pendingGroupIds.delete(group.id);
              onError(error);
              publishTasks();
            }
          );
          groupSubscriptions.set(group.id, unsubscribe);
        } catch (error) {
          pendingGroupIds.delete(group.id);
          onError(error);
        }
      });

      groupsInitialized = true;
      publishTasks();
    },
    (error) => {
      if (active) onError(error);
    }
  );

  return () => {
    active = false;
    unsubscribeGroups();
    groupSubscriptions.forEach((unsubscribe) => unsubscribe());
    groupSubscriptions.clear();
  };
}

export function subscribeToGroupInvitations(groupId, onInvitations, onError) {
  const invitationsQuery = query(
    collection(getFirebaseFirestore(), 'groups', groupId, 'invitations'),
    orderBy('createdAt', 'desc')
  );

  return onSnapshot(invitationsQuery, (snapshot) => {
    onInvitations(snapshot.docs.map((invitation) => ({
      id: invitation.id,
      ...invitation.data(),
    })));
  }, onError);
}

export async function createGroup(uid, email, name) {
  requireUid(uid);
  const ownerEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!ownerEmail) {
    throw new TaskDataError('Akun ini tidak memiliki email untuk membuat proyek.');
  }
  const normalizedName = typeof name === 'string' ? name.trim() : '';
  if (!normalizedName || normalizedName.length > 100) {
    throw new TaskDataError('Nama proyek harus diisi (maksimal 100 karakter).');
  }

  const groupDocument = doc(collection(getFirebaseFirestore(), 'groups'));
  await setDoc(groupDocument, {
    name: normalizedName,
    ownerUid: uid,
    ownerEmail,
    memberUids: [uid],
    memberEmails: [ownerEmail],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return groupDocument.id;
}

export async function inviteGroupMember(group, inviter, email) {
  requireUid(inviter?.uid);
  const invitedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(invitedEmail)) {
    throw new TaskDataError('Masukkan alamat email yang valid.');
  }
  if (invitedEmail === inviter.email?.trim().toLowerCase()) {
    throw new TaskDataError('Anda sudah menjadi anggota proyek ini.');
  }
  if (group.memberEmails.includes(invitedEmail)) {
    throw new TaskDataError('Email ini sudah menjadi anggota proyek.');
  }

  const invitationDocument = doc(
    getFirebaseFirestore(),
    'groups',
    group.id,
    'invitations',
    invitedEmail
  );
  const existingInvitation = await getDoc(invitationDocument);
  if (existingInvitation.exists()) {
    const status = existingInvitation.data().status;
    if (status === 'pending') {
      throw new TaskDataError('Undangan untuk email ini masih menunggu jawaban.');
    }
    if (status === 'accepted' && group.memberEmails.includes(invitedEmail)) {
      throw new TaskDataError('Email ini sudah menerima undangan proyek.');
    }
    if (status !== 'declined' && status !== 'accepted') {
      throw new TaskDataError('Undangan untuk email ini tidak dapat dikirim ulang.');
    }
  }

  await setDoc(invitationDocument, {
    groupId: group.id,
    groupName: group.name,
    invitedEmail,
    invitedByUid: inviter.uid,
    invitedByEmail: inviter.email?.trim().toLowerCase() || '',
    status: 'pending',
    createdAt: serverTimestamp(),
  });
}

export async function respondToGroupInvitation(invitation, user, response) {
  requireUid(user?.uid);
  const email = typeof user.email === 'string' ? user.email.trim().toLowerCase() : '';
  if (!email || email !== invitation.invitedEmail) {
    throw new TaskDataError('Masuk dengan akun yang menerima undangan ini.');
  }
  if (invitation.status !== 'pending') {
    throw new TaskDataError('Undangan ini sudah tidak menunggu jawaban.');
  }
  if (response !== 'accepted' && response !== 'declined') {
    throw new TaskDataError('Respons undangan tidak valid.');
  }

  const invitationDocument = doc(
    getFirebaseFirestore(),
    'groups',
    invitation.groupId,
    'invitations',
    invitation.invitedEmail
  );
  const invitationSnapshot = await getDoc(invitationDocument);
  if (!invitationSnapshot.exists() || invitationSnapshot.data().status !== 'pending') {
    throw new TaskDataError('Undangan ini sudah tidak tersedia.');
  }

  if (response === 'declined') {
    await updateDoc(invitationDocument, {
      status: 'declined',
      declinedByUid: user.uid,
      respondedAt: serverTimestamp(),
    });
    return;
  }

  const batch = writeBatch(getFirebaseFirestore());
  batch.update(doc(getFirebaseFirestore(), 'groups', invitation.groupId), {
    memberUids: arrayUnion(user.uid),
    memberEmails: arrayUnion(email),
    updatedAt: serverTimestamp(),
  });
  batch.update(invitationDocument, {
    status: 'accepted',
    acceptedByUid: user.uid,
    respondedAt: serverTimestamp(),
  });
  await batch.commit();
}

export async function removeGroupMember(groupId, ownerUid, memberUid) {
  requireUid(ownerUid);
  if (typeof memberUid !== 'string' || !memberUid.trim()) {
    throw new TaskDataError('Anggota yang dipilih tidak valid.');
  }

  const groupDocument = doc(getFirebaseFirestore(), 'groups', groupId);
  const snapshot = await getDoc(groupDocument);
  if (!snapshot.exists()) {
    throw new TaskDataError('Proyek tidak ditemukan.');
  }

  const group = toGroup(snapshot);
  if (group.ownerUid !== ownerUid) {
    throw new TaskDataError('Hanya pembuat proyek yang dapat mengelola anggota.');
  }
  if (memberUid === group.ownerUid) {
    throw new TaskDataError('Pembuat proyek tidak dapat dikeluarkan.');
  }

  const memberIndex = group.memberUids.indexOf(memberUid);
  if (memberIndex < 0) return false;
  const memberUids = group.memberUids.filter((uid) => uid !== memberUid);
  const memberEmails = group.memberEmails.filter((_, index) => index !== memberIndex);

  await updateDoc(groupDocument, {
    memberUids,
    memberEmails,
    updatedAt: serverTimestamp(),
  });
  return true;
}

export async function addGroupTask(groupId, uid, assigneeUid, task) {
  requireUid(uid);
  requireUid(assigneeUid);
  const taskDocument = doc(getGroupTaskCollection(groupId));
  const normalizedTask = normalizeTask({
    ...task,
    id: taskDocument.id,
    status: 'To Do',
    category: '',
  }, {
    generateId: false,
    validStatuses: groupTaskStatuses,
    allowEmptyCategory: true,
  });
  const taskData = {};
  for (const field of taskFields) {
    if (field === 'category') continue;
    taskData[field] = normalizedTask[field];
  }

  await setDoc(taskDocument, {
    ...taskData,
    createdByUid: uid,
    assigneeUid,
    completionNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return {
    ...normalizedTask,
    createdByUid: uid,
    assigneeUid,
    completionNote: '',
  };
}

export async function getGroupTask(groupId, taskId) {
  const snapshot = await getDoc(getGroupTaskDocument(groupId, taskId));
  return snapshot.exists() ? toGroupTask(snapshot) : null;
}

export async function updateGroupTask(groupId, taskId, changes) {
  if (!changes || typeof changes !== 'object') {
    throw new TaskDataError('Task changes must be an object.');
  }
  const changeKeys = Object.keys(changes);
  const supportedFields = [...taskFields, 'assigneeUid'];
  const unsupportedKeys = changeKeys.filter((key) => !supportedFields.includes(key));
  if (unsupportedKeys.length > 0) {
    throw new TaskDataError(`Unsupported task fields: ${unsupportedKeys.join(', ')}`);
  }
  if (changeKeys.length === 0) {
    throw new TaskDataError('At least one task field must be updated.');
  }

  const taskDocument = getGroupTaskDocument(groupId, taskId);
  const snapshot = await getDoc(taskDocument);
  if (!snapshot.exists()) return null;

  const existingTask = toGroupTask(snapshot);
  const updatedTask = normalizeTask({
    ...existingTask,
    ...changes,
    id: taskId,
  }, {
    generateId: false,
    validStatuses: groupTaskStatuses,
    allowEmptyCategory: true,
  });
  const assigneeUid = changes.assigneeUid ?? existingTask.assigneeUid;
  requireUid(assigneeUid);
  const taskData = {};
  for (const field of taskFields) {
    if (field === 'category' && updatedTask.category === '') continue;
    taskData[field] = updatedTask[field];
  }

  await updateDoc(taskDocument, {
    ...taskData,
    assigneeUid,
    completionNote: existingTask.completionNote || '',
    updatedAt: serverTimestamp(),
  });

  return {
    ...updatedTask,
    createdByUid: existingTask.createdByUid,
    assigneeUid,
    completionNote: existingTask.completionNote || '',
  };
}

export async function setAssignedGroupTaskStatus(groupId, taskId, uid, status) {
  requireUid(uid);
  if (status !== 'In Progress') {
    throw new TaskDataError('Status tugas yang diminta tidak valid.');
  }

  await updateDoc(getGroupTaskDocument(groupId, taskId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function submitGroupTaskForReview(groupId, taskId, uid, note) {
  requireUid(uid);
  if (typeof note !== 'string' || note.length > 2000) {
    throw new TaskDataError('Pesan pemeriksaan maksimal 2000 karakter.');
  }

  await updateDoc(getGroupTaskDocument(groupId, taskId), {
    status: 'Pending Review',
    completionNote: note.trim(),
    updatedAt: serverTimestamp(),
  });
}

export async function reviewGroupTask(groupId, taskId, ownerUid, decision) {
  requireUid(ownerUid);
  if (decision !== 'approved' && decision !== 'returned') {
    throw new TaskDataError('Keputusan pemeriksaan tidak valid.');
  }

  await updateDoc(getGroupTaskDocument(groupId, taskId), {
    status: decision === 'approved' ? 'Completed' : 'In Progress',
    updatedAt: serverTimestamp(),
  });
}

export async function deleteGroupTask(groupId, taskId) {
  const taskDocument = getGroupTaskDocument(groupId, taskId);
  const snapshot = await getDoc(taskDocument);
  if (!snapshot.exists()) return false;

  await deleteDoc(taskDocument);
  return true;
}

export function getGroupErrorMessage(error) {
  const code = error && typeof error === 'object' ? error.code : null;
  if (code === 'permission-denied' || code === 'firestore/permission-denied') {
    return 'Akses proyek ditolak. Pastikan Anda anggota proyek dan firestore.rules terbaru sudah dipublikasikan.';
  }
  if (code === 'unavailable' || code === 'firestore/unavailable') {
    return 'Tidak dapat terhubung ke Firestore. Periksa koneksi internet lalu coba lagi.';
  }

  return error instanceof Error
    ? error.message
    : 'Terjadi kesalahan saat mengakses proyek.';
}
