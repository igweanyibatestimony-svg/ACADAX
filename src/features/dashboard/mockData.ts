export const MOCK_GLANCE_DATA = [
  { id: '1', label: 'Lectures', value: 2, icon: 'calendar', colorType: 'primary' },
  { id: '2', label: 'Tasks', value: 1, icon: 'check-circle', colorType: 'success' },
  { id: '3', label: 'Study sessions', value: 1, icon: 'clock', colorType: 'warning' },
];

export const MOCK_QUICK_ACCESS = [
  { id: '1', label: 'Timetable', icon: 'calendar', route: '/(student)/planner' },
  { id: '2', label: 'Materials', icon: 'book-open', route: '/(student)/study' },
  { id: '3', label: 'Assignments', icon: 'clipboard', route: '/(student)/planner' },
  { id: '4', label: 'AI Tutor', icon: 'cpu', route: '/(student)/study' },
];

export const MOCK_NEXT_LECTURE = {
  id: '1',
  title: 'CSC 201 - Intro to Programming',
  time: '10:00 AM',
};