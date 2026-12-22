export const C = { primary: '#4963F4', bg: '#F7F8FC', white: '#FFFFFF', text: '#20243A', muted: '#666E84', border: '#E8EAF2', success: '#0A8853', warning: '#B26200', danger: '#CF4652', dangerPale: '#FFF1F2', dangerBorder: '#F8D5D9', pale: '#EEF0FF', surface: '#F0F2F8', purple: '#8854D0', progressText: '#FFFFFF', progressTrack: '#8294FF', progressIconBg: 'rgba(255,255,255,0.16)' };
export const categories = ['Kuliah', 'Pribadi', 'Organisasi', 'Pekerjaan'];
export const statuses = ['To Do', 'In Progress', 'Completed'];
export const defaultPriority = 'Medium';
export const priorities = ['Low', defaultPriority, 'High'];
export const priorityColors = { High: C.danger, [defaultPriority]: C.warning, Low: C.success };
