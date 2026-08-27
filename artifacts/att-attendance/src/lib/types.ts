export type AttendanceStatus = 'present' | 'absent' | 'cancelled' | 'upcoming';

export type Subject = {
  id: string;
  code: string;
  name: string;
  faculty: string;
  type: 'theory' | 'lab' | 'viva';
  credits: number;
  color: string;
};

export type Lecture = {
  id: string;
  date: string;
  subjectId: string;
  startTime: string;
  endTime: string;
  status: AttendanceStatus;
  note: string;
};

export type CalendarEvent = {
  id: string;
  date: string;
  label: string;
  type: 'milestone' | 'holiday' | 'exam';
};

export type UserProfile = {
  name: string;
  email: string;
  threshold: number;
  semesterStart: string;
  semesterEnd: string;
};

export type AppData = {
  dataVersion: number;
  subjects: Subject[];
  lectures: Lecture[];
  events: CalendarEvent[];
  profile: UserProfile;
};