export function isValidCalendarDate(dateString) {
  if (typeof dateString !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return false;
  }

  const [year, month, day] = dateString.split('-').map(Number);
  if (year < 1 || month < 1 || month > 12 || day < 1) {
    return false;
  }

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    leapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  return day <= daysInMonth[month - 1];
}

export function getLocalDateKey(date = new Date()) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return null;
  }

  const year = date.getFullYear();
  if (year < 1 || year > 9999) {
    return null;
  }

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${String(year).padStart(4, '0')}-${month}-${day}`;
}

export function getDaysInMonth(year, monthIndex) {
  if (!Number.isInteger(year) || !Number.isInteger(monthIndex) || year < 1 || year > 9999 || monthIndex < 0 || monthIndex > 11) {
    return null;
  }

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return daysInMonth[monthIndex];
}

function createLocalDate(year, monthIndex, day) {
  const date = new Date(0);
  date.setHours(12, 0, 0, 0);
  date.setFullYear(year, monthIndex, day);
  return date;
}

export function parseLocalDateKey(dateString) {
  if (!isValidCalendarDate(dateString)) {
    return null;
  }

  const [year, month, day] = dateString.split('-').map(Number);
  return createLocalDate(year, month - 1, day);
}

export function getCalendarMonth(year, monthIndex) {
  const count = getDaysInMonth(year, monthIndex);
  if (count === null) return null;

  const first = createLocalDate(year, monthIndex, 1);
  const offset = (first.getDay() + 6) % 7;
  const days = [
    ...Array(offset).fill(null),
    ...Array.from({ length: count }, (_, index) => index + 1),
  ];

  return { count, offset, days };
}

export function shiftCalendarMonth(year, monthIndex, amount) {
  if (!Number.isInteger(year) || !Number.isInteger(monthIndex) || !Number.isInteger(amount)) {
    return null;
  }

  const absoluteMonth = year * 12 + monthIndex + amount;
  const targetYear = Math.floor(absoluteMonth / 12);
  const targetMonthIndex = absoluteMonth % 12;

  if (targetYear < 1 || targetYear > 9999) return null;
  return { year: targetYear, monthIndex: targetMonthIndex };
}

export function getSelectedDateInMonth(year, monthIndex, preferredDay) {
  const count = getDaysInMonth(year, monthIndex);
  if (count === null || !Number.isInteger(preferredDay) || preferredDay < 1) {
    return null;
  }

  const targetDay = Math.min(preferredDay, count);
  const date = createLocalDate(year, monthIndex, targetDay);
  return getLocalDateKey(date);
}
