import { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Database,
  Download,
  Edit3,
  ExternalLink,
  Filter,
  Gauge,
  GraduationCap,
  Info,
  LayoutDashboard,
  ListChecks,
  Menu,
  Plus,
  RefreshCw,
  Save,
  Settings,
  ShieldCheck,
  Trash2,
  Upload,
  X,
  CircleCheck,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Link, Route, Switch, useLocation } from 'wouter';
import { ErrorBoundary } from '@/components/error-boundary';
import NotFound from '@/pages/not-found';
import SyllabusPage from '@/pages/syllabus';
import type { AppData, AttendanceStatus, CalendarEvent, Lecture, Subject, UserProfile } from '@/lib/types';
import { storage } from '@/lib/storage';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogTitle } from '@/components/ui/alert-dialog';

const APP_TODAY = new Date().toISOString().slice(0, 10);

// IIPS DAVV · M.Tech IT · 2026-27 · Semester II (Revised Academic Calendar 2026-27)
// Classes: 18 Dec 2026 - 11 Mar 2027 · End-sem exams: 18 Mar - 13 Apr 2027 · Summer break from 14 Apr 2027.
const START = '2026-12-18';
const END = '2027-04-13';
const CLASSES_END = '2027-03-11';

const subjects: Subject[] = [
  { id: 'it201', code: 'IT-201', name: 'Mathematics-II', faculty: 'Dr. Naresh Dembla', type: 'theory', credits: 4, color: '#1d8f88' },
  { id: 'it201a', code: 'IT-201A', name: 'Chemistry and Environment Sciences', faculty: 'Visiting Faculty', type: 'theory', credits: 3, color: '#e8794f' },
  { id: 'it204a', code: 'IT-204A', name: 'Data & Computer Communication', faculty: 'Dr. Rupesh Sendre', type: 'theory', credits: 4, color: '#7c6aa6' },
  { id: 'it206c', code: 'IT-206C', name: 'C++ Programming', faculty: 'Ms. Kirti Vijayvargia', type: 'theory', credits: 4, color: '#c27f32' },
  { id: 'it203a', code: 'IT-203A', name: 'Digital Computer Organization', faculty: 'Ms. Deepshikha Namdeo', type: 'theory', credits: 4, color: '#347c9a' },
  { id: 'it207b', code: 'IT-207B', name: 'C++ Programming Lab (Lab 3)', faculty: 'Visiting Faculty', type: 'lab', credits: 2, color: '#bd5878' },
];

const schedule: Record<number, { subjectId: string; startTime: string; endTime: string }[]> = {
  1: [{ subjectId: 'it206c', startTime: '13:00', endTime: '14:00' }, { subjectId: 'it204a', startTime: '14:00', endTime: '15:00' }, { subjectId: 'it201', startTime: '15:00', endTime: '16:00' }, { subjectId: 'it201a', startTime: '16:00', endTime: '17:00' }],
  2: [{ subjectId: 'it206c', startTime: '13:00', endTime: '14:00' }, { subjectId: 'it204a', startTime: '14:00', endTime: '15:00' }, { subjectId: 'it201', startTime: '15:00', endTime: '16:00' }, { subjectId: 'it201a', startTime: '16:00', endTime: '17:00' }],
  3: [{ subjectId: 'it206c', startTime: '13:00', endTime: '14:00' }, { subjectId: 'it203a', startTime: '14:00', endTime: '15:00' }, { subjectId: 'it201', startTime: '15:00', endTime: '16:00' }, { subjectId: 'it201a', startTime: '16:00', endTime: '17:00' }],
  4: [{ subjectId: 'it206c', startTime: '13:00', endTime: '14:00' }, { subjectId: 'it203a', startTime: '14:00', endTime: '15:00' }, { subjectId: 'it201', startTime: '15:00', endTime: '16:00' }, { subjectId: 'it201a', startTime: '16:00', endTime: '17:00' }],
  5: [{ subjectId: 'it204a', startTime: '13:00', endTime: '14:00' }, { subjectId: 'it203a', startTime: '14:00', endTime: '15:00' }, { subjectId: 'it207b', startTime: '15:00', endTime: '17:00' }],
  6: [{ subjectId: 'it204a', startTime: '13:00', endTime: '14:00' }, { subjectId: 'it203a', startTime: '14:00', endTime: '15:00' }, { subjectId: 'it207b', startTime: '15:00', endTime: '17:00' }],
};

const calendarSeed: CalendarEvent[] = [
  { id: 'e-1', date: '2026-12-18', label: 'Classes begin', type: 'milestone' },
  { id: 'e-2', date: '2026-12-25', label: 'Christmas', type: 'holiday' },
  { id: 'e-3', date: '2027-01-01', label: 'New Year', type: 'holiday' },
  { id: 'e-4', date: '2027-01-15', label: 'Class Test I', type: 'exam' },
  { id: 'e-5', date: '2027-01-26', label: 'Republic Day', type: 'holiday' },
  { id: 'e-6', date: '2027-02-10', label: 'Class Test II', type: 'exam' },
  { id: 'e-7', date: '2027-03-08', label: 'Class Test III', type: 'exam' },
  { id: 'e-8', date: '2027-03-11', label: 'Classes end', type: 'milestone' },
  { id: 'e-9', date: '2027-03-18', label: 'End-sem exams begin', type: 'exam' },
  { id: 'e-10', date: '2027-04-13', label: 'End-sem exams end', type: 'exam' },
  { id: 'e-11', date: '2027-04-14', label: 'Summer break starts', type: 'milestone' },
  { id: 'e-12', date: '2027-06-20', label: 'Summer break ends', type: 'milestone' },
];

function dateToIso(date: Date) { return date.toISOString().slice(0, 10); }

function seedLectures(): Lecture[] {
  const holidayDates = new Set(calendarSeed.filter((event) => event.type === 'holiday').map((event) => event.date));
  const result: Lecture[] = [];
  let serial = 0;
  const cursor = new Date(`${START}T12:00:00`);
  const end = new Date(`${CLASSES_END}T12:00:00`);
  while (cursor <= end) {
    const day = cursor.getDay();
    const date = dateToIso(cursor);
    if (day !== 0 && !holidayDates.has(date) && schedule[day]) {
      schedule[day].forEach((slot) => {
        const status: AttendanceStatus = 'upcoming';
        result.push({ id: `lecture-${serial++}`, date, ...slot, status, note: '' });
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}

function initialData(): AppData {
  return {
    dataVersion: 8,
    subjects,
    lectures: seedLectures(),
    events: calendarSeed,
    profile: { name: 'IIPS M.Tech IT · Batch 2026', email: 'student@iips.edu.in', threshold: 75, semesterStart: START, semesterEnd: END },
  };
}

function getSubject(data: AppData, id: string) { return data.subjects.find((subject) => subject.id === id) ?? data.subjects[0]; }
function prettyDate(date: string, options: Intl.DateTimeFormatOptions = { day: '2-digit', month: 'short', year: 'numeric' }) { return new Intl.DateTimeFormat('en-IN', options).format(new Date(`${date}T12:00:00`)); }
function percent(present: number, total: number) { return total ? Math.round((present / total) * 100) : 0; }
function neededForThreshold(present: number, total: number, threshold: number) { return Math.max(0, Math.ceil((threshold * total - 100 * present) / (100 - threshold))); }
function skipBuffer(present: number, total: number, threshold: number) { return Math.max(0, Math.floor((100 * present - threshold * total) / threshold)); }

function App() {
  const [data, setData] = useState<AppData>(() => {
    try {
      return storage.load() ?? initialData();
    } catch {
      return initialData();
    }
  });
  const [toast, setToast] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [importPending, setImportPending] = useState<File | null>(null);

  // Seed localStorage when it is empty so data persists across reloads.
  useEffect(() => {
    if (!storage.load()) {
      storage.save(data);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      storage.save(data);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [data]);

  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(''), 2600); return () => window.clearTimeout(timer); }, [toast]);
  const notify = (message: string) => setToast(message);
  const updateLecture = (lecture: Lecture) => setData((current) => current ? { ...current, lectures: current.lectures.map((item) => item.id === lecture.id ? lecture : item) } : current);
  const addLecture = (lecture: Lecture) => setData((current) => current ? { ...current, lectures: [...current.lectures, lecture] } : current);
  const deleteLecture = (id: string) => setData((current) => current ? { ...current, lectures: current.lectures.filter((item) => item.id !== id) } : current);
  const updateProfile = (profile: UserProfile) => setData((current) => current ? { ...current, profile } : current);
  const updateEvents = (events: CalendarEvent[]) => setData((current) => current ? { ...current, events } : current);

  const handleExport = () => {
    if (!data) return;
    const workbook = XLSX.utils.book_new();

    const completed = data.lectures.filter((lecture) => lecture.status === 'present' || lecture.status === 'absent');
    const present = completed.filter((lecture) => lecture.status === 'present').length;
    const overall = completed.length ? Math.round((present / completed.length) * 100) : 0;

    const subjectMap = new Map(data.subjects.map((s) => [s.id, s]));
    const subjectStats = data.subjects.map((subject) => {
      const rows = completed.filter((lecture) => lecture.subjectId === subject.id);
      const p = rows.filter((row) => row.status === 'present').length;
      return {
        'Subject code': subject.code,
        'Subject name': subject.name,
        Faculty: subject.faculty,
        Type: subject.type,
        Credits: subject.credits,
        'Classes held': rows.length,
        Present: p,
        Absent: rows.length - p,
        'Attendance (%)': rows.length ? Math.round((p / rows.length) * 100) : 0,
        Threshold: `${data.profile.threshold}%`,
        Status: rows.length ? (Math.round((p / rows.length) * 100) >= data.profile.threshold ? 'Above threshold' : 'Below threshold') : 'No records',
      };
    });

    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet([{
      'Profile label': data.profile.name,
      Email: data.profile.email,
      'Minimum attendance threshold (%)': data.profile.threshold,
      'Semester start': data.profile.semesterStart,
      'Semester end': data.profile.semesterEnd,
      'Classes held (total)': completed.length,
      'Present (total)': present,
      'Absent (total)': completed.length - present,
      'Overall attendance (%)': overall,
      Status: overall >= data.profile.threshold ? 'Above threshold' : 'Below threshold',
      'Export generated on': new Date().toISOString().slice(0, 10),
    }]), 'Overview');

    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(subjectStats), 'Subject summary');

    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(data.subjects.map((s) => ({
      ID: s.id,
      Code: s.code,
      Name: s.name,
      Faculty: s.faculty,
      Type: s.type,
      Credits: s.credits,
      Color: s.color,
    }))), 'Subjects');

    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(data.lectures.map((l) => {
      const subject = subjectMap.get(l.subjectId);
      const date = new Date(`${l.date}T12:00:00`);
      return {
        ID: l.id,
        Date: l.date,
        Day: date.toLocaleDateString('en-IN', { weekday: 'short' }),
        'Subject code': subject?.code ?? '',
        'Subject name': subject?.name ?? '',
        Faculty: subject?.faculty ?? '',
        Type: subject?.type ?? '',
        'Start time': l.startTime,
        'End time': l.endTime,
        Status: l.status,
        Note: l.note ?? '',
      };
    })), 'Attendance logs');

    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(data.events.map((e) => ({
      ID: e.id,
      Date: e.date,
      Label: e.label,
      Type: e.type,
    }))), 'Calendar events');

    const buffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `att-sem2-${data.profile.semesterStart}-to-${data.profile.semesterEnd}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('Attendance backup exported to Excel.');
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setImportPending(file);
    event.target.value = '';
  };

  const confirmImport = () => {
    const file = importPending;
    if (!file || !data) return;
    setImportPending(null);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const ab = reader.result as ArrayBuffer;
        const workbook = XLSX.read(ab, { type: 'array' });
        const sheetNames = workbook.SheetNames;
        const readSheet = (name: string) => {
          const ws = workbook.Sheets[name];
          return ws ? (XLSX.utils.sheet_to_json(ws, { raw: true }) as Record<string, unknown>[]) : null;
        };
        const profileRows = readSheet('Profile') ?? readSheet('Overview');
        const subjectsRaw = readSheet('Subjects');
        const lecturesRaw = readSheet('Attendance logs');
        const eventsRaw = readSheet('Calendar events');
        const profile = (profileRows?.[0] ?? {}) as Record<string, unknown>;

        const restored: AppData = {
          dataVersion: 8,
          subjects: subjectsRaw ? (subjectsRaw as Subject[]) : data.subjects,
          lectures: lecturesRaw ? (lecturesRaw as Lecture[]) : data.lectures,
          events: eventsRaw ? (eventsRaw as CalendarEvent[]) : data.events,
          profile: {
            name: String(profile['Profile label'] ?? profile['Name'] ?? data.profile.name),
            email: String(profile.Email ?? data.profile.email),
            threshold: Number(profile['Minimum attendance threshold (%)'] ?? (typeof profile['Threshold'] === 'string' ? profile['Threshold'].replace('%', '') : undefined) ?? data.profile.threshold),
            semesterStart: String(profile['Semester start'] ?? data.profile.semesterStart),
            semesterEnd: String(profile['Semester end'] ?? data.profile.semesterEnd),
          },
        };
        setData(restored);
        storage.save(restored);
        notify('Platform restored from Excel file — all data replaced.');
      } catch (error) {
        notify(error instanceof Error ? error.message : 'Invalid backup file.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const cancelImport = () => { setImportPending(null); };

  return (
    <ErrorBoundary resetKey={window.location.pathname}>
      <Shell mobileOpen={mobileOpen} setMobileOpen={setMobileOpen}>
        <Switch>
          <Route path="/"><Dashboard data={data!} onLectureUpdate={updateLecture} notify={notify} /></Route>
          <Route path="/attendance"><Attendance data={data!} onLectureUpdate={updateLecture} onLectureAdd={addLecture} onLectureDelete={deleteLecture} notify={notify} /></Route>
          <Route path="/subjects"><Subjects data={data!} /></Route>
          <Route path="/calendar"><AcademicCalendar data={data!} onEventsChange={updateEvents} notify={notify} /></Route>
          <Route path="/syllabus"><SyllabusPage /></Route>
          <Route path="/settings"><SettingsPage data={data!} onSave={updateProfile} onExport={handleExport} onImport={handleImport} notify={notify} /></Route>
          <Route component={NotFound} />
        </Switch>
      </Shell>
      {toast && <div className="toast" data-testid="status-toast">{toast}</div>}
      {importPending && (
        <AlertDialog open={true} onOpenChange={(open) => { if (!open) setImportPending(null); }}>
          <AlertDialogContent>
            <AlertDialogTitle>Import from Excel?</AlertDialogTitle>
            <AlertDialogDescription>
              This will replace all current data on this device — profile label, subjects, attendance logs, and calendar events — with the selected Excel file. This cannot be undone.
            </AlertDialogDescription>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={cancelImport}>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmImport}>Import and replace all data</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </ErrorBoundary>
  );
}

function Shell({ children, mobileOpen, setMobileOpen }: { children: React.ReactNode; mobileOpen: boolean; setMobileOpen: (value: boolean) => void }) {
  const [location] = useLocation();
  const items = [
    { href: '/', label: 'Overview', icon: LayoutDashboard },
    { href: '/attendance', label: 'Attendance log', icon: ClipboardList },
    { href: '/subjects', label: 'Subjects & planner', icon: Gauge },
    { href: '/calendar', label: 'Academic calendar', icon: CalendarDays },
    { href: '/syllabus', label: 'Syllabus', icon: BookOpen },
    { href: '/settings', label: 'Settings & backup', icon: Settings },
  ];
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileOpen ? 'mobile-visible' : ''}`} data-testid="sidebar">
        <div className="brand">
          <img className="brand-logo" src="/logo.png" alt="IIPS Att" />
          <div>
            <div className="brand-name">IIPS Att</div>
            <div className="brand-sub">DAVV · M.Tech IT</div>
          </div>
        </div>
        <div className="nav-label">Semester II · 2026-27</div>
        <nav className="nav-list">
          {items.map((item) => {
            const Icon = item.icon;
            const active = item.href === '/' ? location === '/' : location.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-link ${active ? 'active' : ''}`}
                data-testid={`link-${item.label.toLowerCase().replaceAll(' ', '-')}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon className="nav-icon" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="sidebar-footer">
          <div className="student-chip">
            <div className="avatar"><GraduationCap className="icon" style={{ width: 18, height: 18 }} /></div>
            <div>
              <div className="student-name" data-testid="text-student-name">M.Tech IT · Batch 2026</div>
              <div className="student-meta">Semester II · IIPS DAVV</div>
            </div>
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <button className="btn btn-icon mobile-menu" aria-label="Open navigation" data-testid="button-open-menu" onClick={() => setMobileOpen(!mobileOpen)}>
            <Menu className="icon" />
          </button>
          <div className="topbar-left">
            <img className="topbar-logo" src="/logo.png" alt="" />
            <div className="breadcrumb" data-testid="text-breadcrumb">Semester II</div>
          </div>
          <div className="top-actions"></div>
        </header>
        {children}
      </main>
    </div>
  );
}

function PageHeader({ eyebrow, title, copy, action }: { eyebrow: string; title: string; copy: string; action?: React.ReactNode }) {
  return (
    <div className="page-heading fade-up">
      <div>
        <div className="eyebrow">{eyebrow}</div>
        <h1 data-testid={`heading-${title.toLowerCase().replaceAll(' ', '-')}`}>{title}</h1>
        <p className="subheading">{copy}</p>
      </div>
      {action}
    </div>
  );
}

function Dashboard({ data, onLectureUpdate, notify }: { data: AppData; onLectureUpdate: (lecture: Lecture) => void; notify: (message: string) => void }) {
  const completed = data.lectures.filter((lecture) => lecture.status === 'present' || lecture.status === 'absent');
  const present = completed.filter((lecture) => lecture.status === 'present').length;
  const today = data.lectures.filter((lecture) => lecture.date === APP_TODAY);
  const attendance = percent(present, completed.length);
  const dayProgress = Math.max(0, Math.min(100, Math.round(((new Date(`${APP_TODAY}T12:00:00`).getTime() - new Date(`${START}T12:00:00`).getTime()) / (new Date(`${END}T12:00:00`).getTime() - new Date(`${START}T12:00:00`).getTime())) * 100)));
  const subjectStats = data.subjects.map((subject) => {
    const rows = completed.filter((lecture) => lecture.subjectId === subject.id);
    return { subject, present: rows.filter((row) => row.status === 'present').length, total: rows.length };
  }).filter((row) => row.total > 0);
  const todayLabel = prettyDate(APP_TODAY, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
  return (
    <div className="content">
      <PageHeader
        eyebrow={todayLabel}
        title="Good morning, stay ahead."
        copy="One clear view of your attendance, today's lectures, and the safest next move."
        action={<Link href="/attendance" className="btn btn-primary" data-testid="link-jump-attendance"><ListChecks className="icon" /> Mark today</Link>}
      />
      <div className="today-callout fade-up delay-1" data-testid="card-today-callout">
        <div>
          <div className="callout-title">Today has {today.length} scheduled sessions</div>
          <div className="callout-copy">{today.filter((row) => row.status === 'upcoming').map((row) => `${getSubject(data, row.subjectId).code} · ${row.startTime}`).join('  /  ') || 'Everything is logged.'}</div>
        </div>
        <Link href="/attendance" className="btn btn-accent" data-testid="link-today-log">Open daily log <ArrowUpRight className="icon" /></Link>
      </div>
      <div className="metric-grid">
        <MetricCard label="Current attendance" value={`${attendance}%`} foot={`${present} present · ${completed.length - present} absent`} icon={<ShieldCheck className="icon" />} tone={attendance < data.profile.threshold ? 'warn' : 'good'} />
        <MetricCard label="Semester progress" value={`${dayProgress}%`} foot={`${prettyDate(START, { day: '2-digit', month: 'short' })} → ${prettyDate(END, { day: '2-digit', month: 'short' })}`} icon={<Clock3 className="icon" />} />
        <MetricCard label="Classes remaining" value={String(data.lectures.filter((row) => row.status === 'upcoming').length)} foot="Across the current timetable" icon={<CalendarDays className="icon" />} />
        <MetricCard label="Threshold" value={`${data.profile.threshold}%`} foot={attendance >= data.profile.threshold ? 'You are above the line' : 'Recovery plan recommended'} icon={<CircleCheck className="icon" />} tone={attendance >= data.profile.threshold ? 'good' : 'warn'} />
      </div>
      <div className="section-grid">
        <section className="card fade-up delay-2">
          <div className="card-header">
            <div>
              <div className="card-title">Today's run sheet</div>
              <div className="card-kicker">Mark each session present or absent</div>
            </div>
          </div>
          {today.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><CalendarDays className="icon" style={{ width: 28, height: 28 }} /></div>
              <div className="list-title">No sessions scheduled today</div>
              <div className="list-meta">Use the timetable in Settings or add a lecture in the daily log.</div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '0 22px 20px' }}>
              {today.map((row) => <TodayRow key={row.id} lecture={row} subject={getSubject(data, row.subjectId)} onUpdate={onLectureUpdate} notify={notify} />)}
            </div>
          )}
        </section>
        <section className="card fade-up delay-3">
          <div className="card-header">
            <div>
              <div className="card-title">Subject-wise margin</div>
              <div className="card-kicker">Against {data.profile.threshold}% line</div>
            </div>
          </div>
          <div style={{ padding: '0 22px 20px' }}>
            {subjectStats.map((row) => {
              const score = percent(row.present, row.total);
              const need = neededForThreshold(row.present, row.total, data.profile.threshold);
              const buffer = skipBuffer(row.present, row.total, data.profile.threshold);
              return (
                <div key={row.subject.id} className="subject-line">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <span className="subject-swatch" style={{ background: row.subject.color }} />
                    <div style={{ minWidth: 0 }}>
                      <div className="subject-code">{row.subject.code}</div>
                      <div style={{ fontWeight: 600, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{row.subject.name}</div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 120, minWidth: 0 }}>
                      <div className="progress-track">
                        <div className={`progress-fill ${score < data.profile.threshold ? 'warn' : 'good'}`} style={{ width: `${Math.min(100, score)}%` }} />
                      </div>
                    </div>
                    <div style={{ font: '11px var(--app-font-mono)', textAlign: 'right', whiteSpace: 'nowrap' }}>{score}%<span style={{ marginLeft: 6, color: 'hsl(var(--muted-foreground))' }}>{score >= data.profile.threshold ? `+${buffer} safe skips` : `need ${need} more`}</span></div>
                  </div>
                </div>
              );
            })}
            {(subjectStats.length === 0 && (
              <div className="empty-state"><div className="list-meta">Mark some lectures first to see per-subject margins.</div></div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function MetricCard({ label, value, foot, icon, tone }: { label: string; value: string; foot: string; icon: React.ReactNode; tone?: 'good' | 'warn' }) {
  return (
    <div className="card metric-card fade-up" data-testid={`metric-${label.toLowerCase().replaceAll(' ', '-')}`}>
      <div style={{ color: tone === 'warn' ? 'hsl(var(--accent))' : 'hsl(var(--primary))' }}>{icon}</div>
      <div className="metric-label">{label}</div>
      <div className="metric-value">{value}</div>
      <div className="metric-foot">{foot}</div>
    </div>
  );
}

function TodayRow({ lecture, subject, onUpdate, notify }: { lecture: Lecture; subject: Subject; onUpdate: (lecture: Lecture) => void; notify: (message: string) => void }) {
  const mark = (status: AttendanceStatus) => { onUpdate({ ...lecture, status }); notify(`${subject.code} marked ${status}.`); };
  return (
    <div className="timeline-row" data-testid={`row-today-${lecture.id}`}>
      <div className="timeline-time">{lecture.startTime}<br /><span style={{ fontSize: 10 }}>{lecture.endTime}</span></div>
      <div>
        <div className="list-title"><span className="timeline-dot" style={{ background: subject.color }} />{subject.name}</div>
        <div className="list-meta">{subject.code} · {subject.type === 'lab' ? 'Lab session' : 'Lecture'}</div>
                    <div className="timeline-actions" style={{ display: 'flex', gap: 6, marginTop: 9 }}>
          {lecture.status === 'upcoming' ? (
            <>
              <button className="btn btn-primary" style={{ padding: '6px 9px', fontSize: 11 }} data-testid={`button-present-${lecture.id}`} onClick={() => mark('present')}><Check className="icon" /> Present</button>
              <button className="btn" style={{ padding: '6px 9px', fontSize: 11 }} data-testid={`button-absent-${lecture.id}`} onClick={() => mark('absent')}>Absent</button>
            </>
          ) : (
            <>
              <span className={`status-pill status-${lecture.status}`}>{lecture.status}</span>
              <button className="btn btn-quiet" style={{ padding: '5px 7px', fontSize: 11 }} data-testid={`button-reset-${lecture.id}`} onClick={() => mark('upcoming')}>Reset</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Attendance({ data, onLectureUpdate, onLectureAdd, onLectureDelete, notify }: { data: AppData; onLectureUpdate: (lecture: Lecture) => void; onLectureAdd: (lecture: Lecture) => void; onLectureDelete: (id: string) => void; notify: (message: string) => void }) {
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState<Lecture | 'new' | null>(null);
  const rows = useMemo(() => data.lectures.filter((lecture) => {
    const subject = getSubject(data, lecture.subjectId);
    return (subjectFilter === 'all' || lecture.subjectId === subjectFilter)
      && (statusFilter === 'all' || lecture.status === statusFilter)
      && (!dateFilter || lecture.date === dateFilter)
      && (!query || `${subject.name} ${subject.code}`.toLowerCase().includes(query.toLowerCase()));
  }).sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`)), [data, subjectFilter, statusFilter, dateFilter, query]);
  const saveLecture = (lecture: Lecture) => {
    if (data.lectures.some((item) => item.id === lecture.id)) onLectureUpdate(lecture);
    else onLectureAdd(lecture);
    setModal(null);
    notify('Lecture saved to your local log.');
  };
  const remove = (id: string) => { if (window.confirm('Remove this lecture from your log?')) { onLectureDelete(id); notify('Lecture removed.'); } };
  return (
    <div className="content">
      <PageHeader
        eyebrow="Daily log"
        title="Attendance, one lecture at a time."
        copy="A complete record from semester start through semester end. Filter it, correct it, and keep moving."
        action={<button className="btn btn-primary" data-testid="button-add-lecture" onClick={() => setModal('new')}> <Plus className="icon" /> Add lecture</button>}
      />
      <div className="filters">
        <div style={{ position: 'relative' }}>
          <Filter className="icon" style={{ position: 'absolute', left: 11, top: 11, color: 'hsl(var(--muted-foreground))' }} />
          <input className="input input-search" style={{ paddingLeft: 34 }} placeholder="Search subject or code" value={query} onChange={(event) => setQuery(event.target.value)} data-testid="input-search-attendance" />
        </div>
        <select className="select" value={subjectFilter} onChange={(event) => setSubjectFilter(event.target.value)} data-testid="select-subject-filter">
          <option value="all">All subjects</option>
          {data.subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code}</option>)}
        </select>
        <input className="input" type="date" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} data-testid="input-date-filter" />
        <div className="segmented">
          {['all', 'present', 'absent', 'upcoming'].map((status) => (
            <button key={status} className={`segment ${statusFilter === status ? 'active' : ''}`} onClick={() => setStatusFilter(status)} data-testid={`button-filter-${status}`}>{status}</button>
          ))}
        </div>
        <button className="btn btn-quiet" onClick={() => { setSubjectFilter('all'); setStatusFilter('all'); setDateFilter(''); setQuery(''); }} data-testid="button-clear-filters">Clear</button>
      </div>
      <section className="card">
        <div className="card-header">
          <div>
            <div className="card-title">{rows.length} lecture records</div>
            <div className="card-kicker">Showing {dateFilter ? prettyDate(dateFilter) : 'all semester dates'}</div>
          </div>
          <span className="status-pill status-upcoming"><Database className="icon" /> Local device storage</span>
        </div>
        <div style={{ padding: '0 22px 20px' }}>
          {rows.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon"><Database className="icon" style={{ width: 28, height: 28 }} /></div>
              <div className="list-title">No lecture records yet</div>
              <div className="list-meta">Mark today's sessions or add a lecture to begin.</div>
            </div>
          ) : (
            rows.map((lecture) => {
              const subject = getSubject(data, lecture.subjectId);
              return (
                <div key={lecture.id} className="timeline-row">
                  <div className="timeline-time">{lecture.date}<br /><span style={{ fontSize: 10 }}>{lecture.startTime} – {lecture.endTime}</span></div>
                  <div>
                    <div className="list-title"><span className="timeline-dot" style={{ background: subject.color }} />{subject.name}</div>
                    <div className="list-meta">{subject.code} · {subject.type === 'lab' ? 'Lab session' : 'Lecture'}</div>
        <div className="today-actions" style={{ display: 'flex', gap: 6, marginTop: 9 }}>
                      <span className={`status-pill status-${lecture.status}`}>{lecture.status}</span>
                      <button className="btn btn-quiet" style={{ padding: '5px 7px', fontSize: 11 }} onClick={() => setModal(lecture)}>Edit</button>
                      <button className="btn btn-quiet" style={{ padding: '5px 7px', fontSize: 11, color: 'hsl(var(--destructive))' }} onClick={() => remove(lecture.id)}>Remove</button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
      {modal && <LectureModal data={data} value={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSave={saveLecture} />}
    </div>
  );
}

function LectureModal({ data, value, onClose, onSave }: { data: AppData; value: Lecture | null; onClose: () => void; onSave: (lecture: Lecture) => void }) {
  const [form, setForm] = useState<Lecture>(value ?? { id: `lecture-custom-${Date.now()}`, date: APP_TODAY, subjectId: data.subjects[0].id, startTime: '13:00', endTime: '14:00', status: 'upcoming', note: '' });
  const set = (key: keyof Lecture, val: string) => setForm((current) => ({ ...current, [key]: val }));
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="lecture-modal-title">
        <div className="modal-header">
          <div>
            <div className="eyebrow">Lecture record</div>
            <h2 id="lecture-modal-title">{value ? 'Edit lecture' : 'Add lecture'}</h2>
          </div>
          <button className="btn btn-icon btn-quiet" aria-label="Close" data-testid="button-close-lecture-modal" onClick={onClose}><X className="icon" /></button>
        </div>
        <div className="modal-body">
          <div className="form-stack">
            <div className="form-field">
              <label className="form-label" htmlFor="lecture-subject">Subject</label>
              <select id="lecture-subject" className="select" value={form.subjectId} onChange={(event) => set('subjectId', event.target.value)} data-testid="select-lecture-subject">
                {data.subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.code} · {subject.name}</option>)}
              </select>
            </div>
            <div className="two-col">
              <div className="form-field">
                <label className="form-label" htmlFor="lecture-date">Date</label>
                <input id="lecture-date" className="input" type="date" value={form.date} onChange={(event) => set('date', event.target.value)} data-testid="input-lecture-date" />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="lecture-status">Status</label>
                <select id="lecture-status" className="select" value={form.status} onChange={(event) => set('status', event.target.value as AttendanceStatus)} data-testid="select-lecture-status">
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="upcoming">Upcoming</option>
                </select>
              </div>
            </div>
            <div className="two-col">
              <div className="form-field">
                <label className="form-label" htmlFor="lecture-start">Starts</label>
                <input id="lecture-start" className="input" type="time" value={form.startTime} onChange={(event) => set('startTime', event.target.value)} data-testid="input-lecture-start" />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="lecture-end">Ends</label>
                <input id="lecture-end" className="input" type="time" value={form.endTime} onChange={(event) => set('endTime', event.target.value)} data-testid="input-lecture-end" />
              </div>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="lecture-note">Note</label>
              <textarea id="lecture-note" className="input" value={form.note} onChange={(event) => set('note', event.target.value)} data-testid="input-lecture-note" />
            </div>
          </div>
        </div>
        <div className="modal-actions">
          <button className="btn" onClick={onClose} data-testid="button-cancel-lecture-modal">Cancel</button>
          <button className="btn btn-primary" disabled={!form.subjectId || !form.date || !form.startTime || !form.endTime} onClick={() => { onSave(form); onClose(); }} data-testid="button-save-lecture-modal">Save lecture</button>
        </div>
      </div>
    </div>
  );
}

function Subjects({ data }: { data: AppData }) {
  const completed = data.lectures.filter((lecture) => lecture.status === 'present' || lecture.status === 'absent');
  return (
    <div className="content">
      <PageHeader
        eyebrow="Subject planner"
        title="Know your safe margin."
        copy="The planner turns attendance into a simple decision: protect the line, or recover before it matters."
      />
      <div className="card" style={{ marginBottom: 18, padding: '15px 20px', display: 'flex', gap: 12, alignItems: 'flex-start', background: 'hsl(177 35% 93%)', borderColor: 'hsl(177 35% 84%)' }}>
        <Info className="icon" style={{ color: 'hsl(var(--primary))', marginTop: 2 }} />
        <div>
          <strong style={{ fontSize: 13 }}>Planning against a {data.profile.threshold}% threshold</strong>
          <div className="list-meta" style={{ color: 'hsl(177 25% 36%)' }}>Safe skips assume every other completed lecture remains unchanged. Use this as a calm guide, not a reason to gamble.</div>
        </div>
      </div>
      <div className="subject-progress">
        {data.subjects.map((subject, index) => {
          const rows = completed.filter((lecture) => lecture.subjectId === subject.id);
          const attended = rows.filter((lecture) => lecture.status === 'present').length;
          const score = percent(attended, rows.length);
          const need = neededForThreshold(attended, rows.length, data.profile.threshold);
          const buffer = skipBuffer(attended, rows.length, data.profile.threshold);
          return (
            <section key={subject.id} className={`card card-pad fade-up delay-${Math.min(index % 3 + 1, 3)}`} style={{ marginBottom: 13 }} data-testid={`card-subject-${subject.id}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14 }}>
                <div style={{ display: 'flex', gap: 12, minWidth: 0 }}>
                  <span style={{ width: 10, height: 42, borderRadius: 8, background: subject.color, flex: 'none' }} />
                  <div>
                    <div className="subject-code">{subject.code} · {subject.type} · {subject.credits} credits</div>
                    <h3>{subject.name}</h3>
                    <div className="list-meta">{subject.faculty}</div>
                  </div>
                </div>
                <strong style={{ fontSize: 28, letterSpacing: '-.06em', color: score < data.profile.threshold ? 'hsl(var(--accent))' : 'hsl(var(--primary))' }}>{score}%</strong>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div className="progress-track" style={{ width: 140 }}>
                  <div className={`progress-fill ${score < data.profile.threshold ? 'warn' : 'good'}`} style={{ width: `${Math.min(100, score)}%` }} />
                </div>
                <div className="subject-line">
                  <div style={{ minWidth: 0 }}>{attended} / {rows.length} attended</div>
                  <div style={{ font: '11px var(--app-font-mono)', color: score < data.profile.threshold ? 'hsl(var(--accent-foreground))' : 'hsl(var(--muted-foreground))' }}>{score >= data.profile.threshold ? `+${buffer} safe skips` : `need ${need} more`}</div>
                </div>
              </div>
            </section>
          );
        })}
        {(data.subjects.length === 0 && <div className="empty-state"><div className="list-meta">Add subjects to track per-subject attendance.</div></div>)}
      </div>
    </div>
  );
}

function PlannerStat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div style={{ background: 'hsl(var(--muted) / .55)', borderRadius: 9, padding: '10px 12px' }}>
      <div className="card-kicker">{label}</div>
      <div style={{ fontWeight: 600, fontSize: 13, marginTop: 5, color: accent ? 'hsl(var(--accent-foreground))' : undefined }}>{value}</div>
    </div>
  );
}

function AcademicCalendar({ data, onEventsChange, notify }: { data: AppData; onEventsChange: (events: CalendarEvent[]) => void; notify: (message: string) => void }) {
  const [cursor, setCursor] = useState(new Date(2026, 11, 1));
  const [eventModal, setEventModal] = useState<CalendarEvent | 'new' | null>(null);
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = new Date(year, month, 1);
  const days = new Date(year, month + 1, 0).getDate();
  const leading = (first.getDay() + 6) % 7;
  const cells = Array.from({ length: Math.ceil((leading + days) / 7) * 7 }, (_, index) => index - leading + 1);
  const eventsFor = (day: number) => data.events.filter((event) => event.date === `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
  const shiftMonth = (delta: number) => {
    const next = new Date(year, month + delta, 1);
    const min = new Date(2026, 11, 1);
    const max = new Date(2027, 5, 1);
    setCursor(next < min || next > max ? cursor : next);
  };
  const saveEvent = (event: CalendarEvent) => {
    const exists = data.events.some((item) => item.id === event.id);
    onEventsChange(exists ? data.events.map((item) => item.id === event.id ? event : item) : [...data.events, event]);
    setEventModal(null);
    notify('Calendar event saved.');
  };
  const removeEvent = (id: string) => { if (window.confirm('Remove this calendar event?')) { onEventsChange(data.events.filter((event) => event.id !== id)); notify('Calendar event removed.'); } };
  return (
    <div className="content">
      <PageHeader
        eyebrow="Academic calendar"
        title="See the shape of the semester."
        copy="Keep exams, leave, holidays, and timetable context in one steady rhythm. Update it whenever the department revises dates."
        action={<button className="btn btn-primary" data-testid="button-add-event" onClick={() => setEventModal('new')}> <Plus className="icon" /> Add event</button>}
      />
      <div className="calendar-layout">
        <section className="card">
          <div className="month-head">
            <div>
              <div className="card-kicker">Academic year 2026-27 · Semester II</div>
              <h2>{new Intl.DateTimeFormat('en-IN', { month: 'long' }).format(first)}</h2>
            </div>
            <div className="month-nav">
              <button className="btn btn-icon" aria-label="Previous month" onClick={() => shiftMonth(-1)} data-testid="button-previous-month"><ChevronLeft className="icon" /></button>
              <button className="btn btn-icon" aria-label="Next month" onClick={() => shiftMonth(1)} data-testid="button-next-month"><ChevronRight className="icon" /></button>
            </div>
          </div>
          <div className="calendar-grid">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => <div className="weekday" key={day}>{day}</div>)}
            {cells.map((day, index) => day < 1 || day > days ? (
              <div className="day-cell" key={`blank-${index}`} />
            ) : (
              <div className={`day-cell ${`${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` === APP_TODAY ? 'today' : ''}`} key={day}>
                <div className="day-number">{day}</div>
                {eventsFor(day).map((event) => (
                  <button key={event.id} className={`event-chip ${event.type}`} title="Edit event" onClick={() => setEventModal(event)} data-testid={`button-event-${event.id}`}>{event.label}</button>
                ))}
              </div>
            ))}
          </div>
        </section>
        <aside className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Semester landmarks</div>
              <div className="card-kicker">Dates worth protecting</div>
            </div>
          </div>
          <div className="list">
            {data.events.filter((event) => event.type !== 'holiday').slice(0, 10).map((event) => (
              <div className="list-row" key={event.id}>
                <div className="list-main">
                  <div className="list-title">{event.label}</div>
                  <div className="list-meta">{prettyDate(event.date)} · {event.type}</div>
                </div>
                <span className={`status-pill status-${event.type}`}>{event.type}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>
      {eventModal && <EventModal value={eventModal === 'new' ? null : eventModal} onClose={() => setEventModal(null)} onSave={saveEvent} onDelete={removeEvent} />}
    </div>
  );
}

function EventModal({ value, onClose, onSave, onDelete }: { value: CalendarEvent | null; onClose: () => void; onSave: (event: CalendarEvent) => void; onDelete: (id: string) => void }) {
  const [form, setForm] = useState<CalendarEvent>(value ?? { id: `event-${Date.now()}`, date: APP_TODAY, label: '', type: 'milestone' });
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="modal" role="dialog" aria-modal="true">
        <div className="modal-header">
          <div>
            <div className="eyebrow">Calendar note</div>
            <h2>{value ? 'Edit event' : 'Add event'}</h2>
          </div>
          <button className="btn btn-icon btn-quiet" aria-label="Close" onClick={onClose} data-testid="button-close-event-modal"><X className="icon" /></button>
        </div>
        <div className="modal-body">
          <div className="form-stack">
            <div className="form-field">
              <label className="form-label" htmlFor="event-label">Label</label>
              <input id="event-label" className="input" placeholder="e.g. Department holiday" value={form.label} onChange={(event) => setForm({ ...form, label: event.target.value })} data-testid="input-event-label" />
            </div>
            <div className="two-col">
              <div className="form-field">
                <label className="form-label" htmlFor="event-date">Date</label>
                <input id="event-date" className="input" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} data-testid="input-event-date" />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="event-type">Type</label>
                <select id="event-type" className="select" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value as CalendarEvent['type'] })} data-testid="select-event-type">
                  <option value="milestone">Milestone</option>
                  <option value="holiday">Holiday</option>
                  <option value="exam">Exam</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        <div className="modal-actions">
          {value && <button className="btn btn-quiet" style={{ marginRight: 'auto' }} onClick={() => { onDelete(form.id); onClose(); }} data-testid="button-delete-event"><Trash2 className="icon" /> Delete</button>}
          <button className="btn" onClick={onClose} data-testid="button-cancel-event">Cancel</button>
          <button className="btn btn-primary" disabled={!form.label.trim()} onClick={() => onSave(form)} data-testid="button-save-event-modal">Save event</button>
        </div>
      </div>
    </div>
  );
}

function SettingsPage({ data, onSave, onExport, onImport, notify }: { data: AppData; onSave: (profile: UserProfile) => void; onExport: () => void; onImport: (event: React.ChangeEvent<HTMLInputElement>) => void; notify: (message: string) => void }) {
  const [form, setForm] = useState<UserProfile>(data.profile);
  const set = (key: keyof UserProfile, value: string | number) => setForm((current) => ({ ...current, [key]: value }));
  const save = () => { onSave(form); notify('Settings saved locally.'); };
  return (
    <div className="content">
      <PageHeader
        eyebrow="Preferences"
        title="Make Att yours."
        copy="Your threshold and semester dates shape every planner recommendation. Everything stays on this device."
        action={<button className="btn btn-primary" data-testid="button-save-settings" onClick={save}><Save className="icon" /> Save settings</button>}
      />
      <div className="settings-grid">
        <section className="card card-pad">
          <div className="card-title">Profile</div>
          <div className="card-kicker">Shown only on this device</div>
          <div className="form-stack" style={{ marginTop: 21 }}>
            <div className="form-field">
              <label className="form-label" htmlFor="profile-name">Profile label</label>
              <input id="profile-name" className="input" value={form.name} onChange={(event) => set('name', event.target.value)} data-testid="input-profile-name" />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="profile-email">Email</label>
              <input id="profile-email" className="input" type="email" value={form.email} onChange={(event) => set('email', event.target.value)} data-testid="input-profile-email" />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="profile-threshold">Minimum attendance threshold</label>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input id="profile-threshold" className="input" type="range" min="50" max="100" step="1" value={form.threshold} onChange={(event) => set('threshold', Number(event.target.value))} style={{ flex: 1 }} data-testid="input-threshold-range" />
                <strong style={{ minWidth: 43, textAlign: 'right' }}>{form.threshold}%</strong>
              </div>
              <div className="form-hint">Recommendations on the dashboard and subject planner update to this line.</div>
            </div>
          </div>
        </section>
        <section className="card card-pad">
          <div className="card-title">Semester window</div>
          <div className="card-kicker">Change if the department revises dates</div>
          <div className="form-stack" style={{ marginTop: 21 }}>
            <div className="form-field">
              <label className="form-label" htmlFor="semester-start">Semester start</label>
              <input id="semester-start" className="input" type="date" value={form.semesterStart} onChange={(event) => set('semesterStart', event.target.value)} data-testid="input-semester-start" />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="semester-end">Semester end</label>
              <input id="semester-end" className="input" type="date" value={form.semesterEnd} onChange={(event) => set('semesterEnd', event.target.value)} data-testid="input-semester-end" />
            </div>
            <div className="form-hint">Updating these dates reshapes the semester progress bar and the timetable seed. Existing lecture records are kept.</div>
          </div>
        </section>
        <section className="card card-pad">
          <div className="card-title">Device backup</div>
          <div className="card-kicker">No online database — data lives in this browser</div>
          <div className="form-stack" style={{ marginTop: 21 }}>
            <div className="connection-box">
              <Download className="icon connection-icon" />
              <div>
                <div style={{ fontWeight: 600 }}>
                  <button className="btn btn-primary" style={{ padding: '6px 10px', fontSize: 12, display: 'inline-flex', alignItems: 'center', gap: 6, background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', border: 'none', borderRadius: 7 }} onClick={onExport}>
                    <Download className="icon" style={{ width: 14, height: 14 }} /> Export backup
                  </button>
                </div>
                <div className="form-hint" style={{ marginTop: 4 }}>Download an Excel copy of your profile, subjects, attendance logs, and calendar events to this device.</div>
              </div>
            </div>
            <div className="connection-box" style={{ marginTop: 10 }}>
              <Upload className="icon connection-icon" style={{ color: 'hsl(var(--accent))' }} />
              <div>
                <div style={{ fontWeight: 600 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: 'hsl(var(--accent))', color: 'hsl(var(--accent-foreground))', padding: '6px 10px', fontSize: 12, borderRadius: 7, cursor: 'pointer' }}>
                    <Upload className="icon" style={{ width: 14, height: 14 }} /> Import backup
                    <input className="input" type="file" accept=".xlsx" style={{ display: 'none' }} data-testid="input-import-backup" onChange={onImport} />
                  </label>
                </div>
                <div className="form-hint" style={{ marginTop: 4 }}>Restore a previously exported Excel backup on this device. All current data will be replaced.</div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
