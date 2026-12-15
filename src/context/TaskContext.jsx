import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  addTask as addStoredTask,
  deleteTask as deleteStoredTask,
  getTasks,
  updateTask as updateStoredTask,
} from '../services/taskStorage';

const TaskContext = createContext(null);
export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState({ name: 'Alya Putri', email: 'alya.putri@email.com' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const operationQueueRef = useRef(Promise.resolve());

  const runTaskOperation = useCallback((operation) => {
    const queuedOperation = operationQueueRef.current.then(operation);
    operationQueueRef.current = queuedOperation.catch(() => undefined);
    return queuedOperation;
  }, []);

  const getErrorMessage = useCallback((storageError) => {
    if (storageError instanceof Error) return storageError.message;
    return 'Terjadi kesalahan pada penyimpanan tugas.';
  }, []);

  useEffect(() => {
    let active = true;

    const loadTasks = async () => {
      setLoading(true);
      setError(null);

      try {
        const storedTasks = await runTaskOperation(getTasks);
        if (active) setTasks(storedTasks);
      } catch (storageError) {
        if (active) setError(getErrorMessage(storageError));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadTasks();
    return () => {
      active = false;
    };
  }, [getErrorMessage, runTaskOperation]);

  const addTask = useCallback(async (task) => {
    try {
      const storedTask = await runTaskOperation(() => addStoredTask(task));
      setTasks((all) => [storedTask, ...all]);
      setError(null);
      return storedTask;
    } catch (storageError) {
      setError(getErrorMessage(storageError));
      return null;
    }
  }, [getErrorMessage, runTaskOperation]);

  const updateTask = useCallback(async (id, changes) => {
    try {
      const updatedTask = await runTaskOperation(
        () => updateStoredTask(id, changes)
      );

      if (updatedTask) {
        setTasks((all) => all.map((task) => (
          task.id === id ? updatedTask : task
        )));
      }

      setError(null);
      return updatedTask;
    } catch (storageError) {
      setError(getErrorMessage(storageError));
      return null;
    }
  }, [getErrorMessage, runTaskOperation]);

  const deleteTask = useCallback(async (id) => {
    try {
      const deleted = await runTaskOperation(() => deleteStoredTask(id));

      if (deleted) {
        setTasks((all) => all.filter((task) => task.id !== id));
      }

      setError(null);
      return deleted;
    } catch (storageError) {
      setError(getErrorMessage(storageError));
      return false;
    }
  }, [getErrorMessage, runTaskOperation]);

  const value = useMemo(() => ({
    tasks,
    user,
    setUser,
    addTask,
    updateTask,
    deleteTask,
    loading,
    error,
  }), [tasks, user, addTask, updateTask, deleteTask, loading, error]);

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}
export const useTasks = () => useContext(TaskContext);
