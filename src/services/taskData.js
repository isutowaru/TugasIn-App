import { categories, priorities, statuses } from '../constants/theme';
import { isValidCalendarDate } from '../utils/date';

export const taskFields = [
  'title',
  'description',
  'category',
  'deadline',
  'priority',
  'status',
];

const allowedCategories = new Set(categories);
const allowedPriorities = new Set(priorities);
const allowedStatuses = new Set(statuses);

export class TaskDataError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TaskDataError';
  }
}

function createTaskId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function normalizeTask(task, {
  generateId = true,
  validStatuses = allowedStatuses,
  allowEmptyCategory = false,
  allowCustomCategory = false,
} = {}) {
  if (!task || typeof task !== 'object') {
    throw new TaskDataError('Task payload must be an object.');
  }

  let id;
  if (generateId && (task.id === undefined || task.id === null || task.id === '')) {
    id = createTaskId();
  } else if (typeof task.id === 'string' && task.id.trim() !== '') {
    id = task.id;
  } else if (generateId) {
    id = String(task.id);
  } else {
    throw new TaskDataError('Task id must be a non-empty string.');
  }

  const description = task.description ?? '';
  if (typeof description !== 'string') {
    throw new TaskDataError('Task description must be a string.');
  }

  const normalized = {
    id,
    title: task.title,
    description,
    category: allowEmptyCategory ? (task.category ?? '') : task.category,
    deadline: task.deadline,
    priority: task.priority,
    status: task.status,
  };

  for (const field of ['title', 'category', 'deadline', 'priority', 'status']) {
    if (field === 'category' && allowEmptyCategory && normalized.category === '') continue;
    if (typeof normalized[field] !== 'string' || normalized[field].trim() === '') {
      throw new TaskDataError(`Task ${field} must be a non-empty string.`);
    }
  }

  if (!isValidCalendarDate(normalized.deadline)) {
    throw new TaskDataError('Task deadline must be a valid YYYY-MM-DD date.');
  }
  if (
    normalized.category !== ''
    && !allowCustomCategory
    && !allowedCategories.has(normalized.category)
  ) {
    throw new TaskDataError(`Task category is not supported: ${normalized.category}`);
  }
  if (!allowedPriorities.has(normalized.priority)) {
    throw new TaskDataError(`Task priority is not supported: ${normalized.priority}`);
  }
  if (!validStatuses.has(normalized.status)) {
    throw new TaskDataError(`Task status is not supported: ${normalized.status}`);
  }

  return normalized;
}
