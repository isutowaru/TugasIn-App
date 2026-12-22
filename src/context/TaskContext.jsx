import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { clearLegacyTasksOnce } from '../services/taskStorage';
import {
  getAuthErrorMessage,
  signOutCurrentUser,
  subscribeToAuth,
  updateUserDisplayName,
} from '../services/auth';
import {
  addUserCategory,
  addUserTask,
  deleteUserCategory,
  deleteUserTask,
  getTaskErrorMessage,
  subscribeToUserCategories,
  subscribeToUserTasks,
  updateUserTask,
} from '../services/taskFirestore';
import { categories as builtInCategories } from '../constants/theme';
import {
  getGroupErrorMessage,
  subscribeToAssignedGroupTasks,
} from '../services/groupService';

const TaskContext = createContext(null);
export function TaskProvider({ children }) {
  const [userTasks, setUserTasks] = useState([]);
  const [taskOwnerUid, setTaskOwnerUid] = useState(null);
  const [assignedGroupTasks, setAssignedGroupTasks] = useState([]);
  const [groupTaskOwnerUid, setGroupTaskOwnerUid] = useState(null);
  const [userCategories, setUserCategories] = useState([]);
  const [categoryOwnerUid, setCategoryOwnerUid] = useState(null);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [taskLoading, setTaskLoading] = useState(true);
  const [taskError, setTaskError] = useState(null);
  const [legacyReady, setLegacyReady] = useState(false);
  const [legacyError, setLegacyError] = useState(null);
  const [groupTaskLoadingState, setGroupTaskLoadingState] = useState(true);
  const [groupTaskErrorState, setGroupTaskErrorState] = useState(null);
  const [groupTaskFromCacheState, setGroupTaskFromCacheState] = useState(false);
  const [categoryLoadingState, setCategoryLoadingState] = useState(true);
  const [categoryErrorState, setCategoryErrorState] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToAuth(
      (firebaseUser) => {
        setUser(firebaseUser ? {
          uid: firebaseUser.uid,
          name: firebaseUser.displayName
            || firebaseUser.email?.split('@')[0]
            || 'Pengguna',
          email: firebaseUser.email || '',
        } : null);
        setAuthError(null);
        setAuthLoading(false);
      },
      (authStateError) => {
        setAuthError(getAuthErrorMessage(authStateError));
        setAuthLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    let active = true;

    clearLegacyTasksOnce().then(() => {
      if (active) setLegacyReady(true);
    }).catch((error) => {
      if (active) setLegacyError(getTaskErrorMessage(error));
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!legacyReady || authLoading) return undefined;

    if (!user?.uid) {
      setUserTasks([]);
      setTaskOwnerUid(null);
      setTaskError(null);
      setTaskLoading(false);
      return undefined;
    }

    let active = true;
    setUserTasks([]);
    setTaskOwnerUid(user.uid);
    setTaskError(null);
    setTaskLoading(true);

    let unsubscribe;
    try {
      unsubscribe = subscribeToUserTasks(
        user.uid,
        (tasks) => {
          if (!active) return;
          setUserTasks(tasks);
          setTaskLoading(false);
          setTaskError(null);
        },
        (error) => {
          if (!active) return;
          setUserTasks([]);
          setTaskLoading(false);
          setTaskError(getTaskErrorMessage(error));
        }
      );
    } catch (error) {
      setTaskLoading(false);
      setTaskError(getTaskErrorMessage(error));
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [authLoading, legacyReady, user?.uid]);

  useEffect(() => {
    if (authLoading) return undefined;

    if (!user?.uid) {
      setAssignedGroupTasks([]);
      setGroupTaskOwnerUid(null);
      setGroupTaskLoadingState(false);
      setGroupTaskErrorState(null);
      setGroupTaskFromCacheState(false);
      return undefined;
    }

    let active = true;
    setAssignedGroupTasks([]);
    setGroupTaskOwnerUid(user.uid);
    setGroupTaskLoadingState(true);
    setGroupTaskErrorState(null);
    setGroupTaskFromCacheState(true);

    let unsubscribe;
    try {
      unsubscribe = subscribeToAssignedGroupTasks(
        user.uid,
        (tasks, ready, fromCache = false) => {
          if (!active) return;
          setAssignedGroupTasks(tasks);
          setGroupTaskLoadingState(!ready);
          setGroupTaskFromCacheState(Boolean(fromCache));
        },
        (error) => {
          if (!active) return;
          setGroupTaskLoadingState(false);
          setGroupTaskErrorState(getGroupErrorMessage(error));
        }
      );
    } catch (error) {
      setGroupTaskLoadingState(false);
      setGroupTaskErrorState(getGroupErrorMessage(error));
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [authLoading, user?.uid]);

  useEffect(() => {
    if (authLoading) return undefined;

    if (!user?.uid) return undefined;

    let active = true;
    let unsubscribe;
    Promise.resolve()
      .then(() => {
        if (!active) return undefined;
        unsubscribe = subscribeToUserCategories(
          user.uid,
          (nextCategories) => {
            if (!active) return;
            setCategoryOwnerUid(user.uid);
            setUserCategories(nextCategories);
            setCategoryLoadingState(false);
            setCategoryErrorState(null);
          },
          (error) => {
            if (!active) return;
            setCategoryOwnerUid(user.uid);
            setCategoryLoadingState(false);
            setCategoryErrorState(getTaskErrorMessage(error));
          }
        );
        return undefined;
      })
      .catch((error) => {
        if (!active) return;
        setCategoryOwnerUid(user.uid);
        setCategoryLoadingState(false);
        setCategoryErrorState(getTaskErrorMessage(error));
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [authLoading, user?.uid]);

  const addTask = useCallback(
    (task) => addUserTask(user?.uid, task),
    [user?.uid]
  );

  const addCategory = useCallback(
    (name) => addUserCategory(user?.uid, name),
    [user?.uid]
  );

  const updateName = useCallback(async (name) => {
    const updatedProfile = await updateUserDisplayName(name);
    setUser((currentUser) => (
      currentUser?.uid === updatedProfile.uid
        ? { ...currentUser, name: updatedProfile.displayName }
        : currentUser
    ));
    return updatedProfile.displayName;
  }, []);

  const removeCategory = useCallback(
    (name) => deleteUserCategory(user?.uid, name),
    [user?.uid]
  );

  const updateTask = useCallback(
    (id, changes) => updateUserTask(user?.uid, id, changes),
    [user?.uid]
  );

  const deleteTask = useCallback(
    (id) => deleteUserTask(user?.uid, id),
    [user?.uid]
  );

  const signOut = useCallback(() => signOutCurrentUser(), []);

  const taskStateMatchesUser = Boolean(user?.uid && taskOwnerUid === user.uid);
  const tasks = useMemo(
    () => (taskStateMatchesUser ? userTasks : []),
    [taskStateMatchesUser, userTasks]
  );
  const groupTaskStateMatchesUser = Boolean(user?.uid && groupTaskOwnerUid === user.uid);
  const groupTasks = useMemo(
    () => (groupTaskStateMatchesUser ? assignedGroupTasks : []),
    [groupTaskStateMatchesUser, assignedGroupTasks]
  );
  const groupTaskLoading = Boolean(
    user?.uid && (!groupTaskStateMatchesUser || groupTaskLoadingState)
  );
  const groupTaskError = groupTaskStateMatchesUser ? groupTaskErrorState : null;
  // Data dari cache lokal bisa tidak lengkap saat perangkat offline, sehingga
  // konsumen perlu tahu bahwa daftar kosong belum tentu berarti tidak ada tugas.
  const groupTaskFromCache = groupTaskStateMatchesUser
    ? groupTaskFromCacheState
    : false;
  const categoryStateMatchesUser = Boolean(user?.uid && categoryOwnerUid === user.uid);
  const categories = useMemo(
    () => [
      ...builtInCategories,
      ...(categoryStateMatchesUser ? userCategories : []),
    ],
    [categoryStateMatchesUser, userCategories]
  );
  const categoryLoading = Boolean(
    user?.uid && (!categoryStateMatchesUser || categoryLoadingState)
  );
  const categoryError = categoryStateMatchesUser ? categoryErrorState : null;
  const loading = authLoading
    || (!legacyReady && !legacyError)
    || Boolean(legacyReady && user?.uid && (!taskStateMatchesUser || taskLoading));
  const error = legacyError || (taskStateMatchesUser ? taskError : null);

  const value = useMemo(() => ({
    tasks,
    groupTasks,
    groupTaskLoading,
    groupTaskError,
    groupTaskFromCache,
    categories,
    categoryLoading,
    categoryError,
    user,
    signOut,
    authLoading,
    authError,
    addTask,
    addCategory,
    removeCategory,
    updateName,
    updateTask,
    deleteTask,
    loading,
    error,
  }), [
    tasks,
    groupTasks,
    groupTaskLoading,
    groupTaskError,
    groupTaskFromCache,
    categories,
    categoryLoading,
    categoryError,
    user,
    signOut,
    authLoading,
    authError,
    addTask,
    addCategory,
    removeCategory,
    updateName,
    updateTask,
    deleteTask,
    loading,
    error,
  ]);

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
export const useTasks = () => useContext(TaskContext);
