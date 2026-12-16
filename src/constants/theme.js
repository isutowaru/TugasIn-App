export const C = { primary: '#536DFE', bg: '#F7F8FC', white: '#FFFFFF', text: '#20243A', muted: '#8991A7', border: '#E8EAF2', success: '#22A06B', warning: '#F5A524', danger: '#E45B67', pale: '#EEF0FF', surface: '#F0F2F8', purple: '#8854D0' };
export const categories = ['Kuliah', 'Pribadi', 'Organisasi', 'Pekerjaan'];
export const statuses = ['To Do', 'In Progress', 'Completed'];
export const defaultPriority = 'Medium';
export const priorities = ['Low', defaultPriority, 'High'];
export const priorityColors = { High: C.danger, [defaultPriority]: C.warning, Low: C.success };
