import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle, Bell, CalendarDays, ChevronLeft, ClipboardCheck,
  FileText, FolderKanban, GraduationCap, Home, Languages, Library,
  LogOut, Menu, MessageCircle, Plus, Search, Settings, ShieldCheck,
  Upload, User, Users, X, Download, BookOpen, Mic, Send, Clock3
} from 'lucide-react'
import './App.css'

const tracksSeed = [
  { id: 'medicine', name: 'الطب' },
  { id: 'engineering', name: 'الهندسة وعلوم الحاسب' },
  { id: 'arts', name: 'الفنون' },
]

const subjectsSeed = [
  { id: 'arabic', trackId: 'engineering', name: 'اللغة العربية', color: '#2A9D8F' },
  { id: 'english', trackId: 'engineering', name: 'اللغة الإنجليزية', color: '#E9A23B' },
  { id: 'history', trackId: 'engineering', name: 'التاريخ', color: '#5B8C5A' },
  { id: 'programming', trackId: 'engineering', name: 'البرمجة', color: '#2F6690' },
]

const navStudent = [
  { id: 'home', label: 'الرئيسية', icon: Home },
  { id: 'projects', label: 'مشروعي', icon: FolderKanban },
  { id: 'library', label: 'مكتبتي', icon: Library },
  { id: 'dates', label: 'المواعيد', icon: CalendarDays },
  { id: 'account', label: 'حسابي', icon: User },
]

const navAdmin = [
  { id: 'admin', label: 'لوحة المشرف', icon: ShieldCheck },
  { id: 'groups', label: 'المجموعات', icon: Users },
  { id: 'dates', label: 'المواعيد', icon: CalendarDays },
  { id: 'support', label: 'الدعم', icon: MessageCircle },
  { id: 'reports', label: 'البلاغات', icon: AlertTriangle },
  { id: 'management', label: 'الإدارة', icon: Settings },
]

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

function App() {
  const [role, setRole] = useState('student')
  const [signedIn, setSignedIn] = useState(true)
  const [profileDone, setProfileDone] = useState(true)
  const [page, setPage] = useState('home')
  const [mobileMenu, setMobileMenu] = useState(false)
  const [tracks, setTracks] = useState(() => load('tracks', tracksSeed))
  const [subjects, setSubjects] = useState(() => load('subjects', subjectsSeed))
  const [reports, setReports] = useState(() => load('reports', []))
  const [notifications, setNotifications] = useState(() => load('notifications', []))
  const [reportOpen, setReportOpen] = useState(false)
  const [assistantOpen, setAssistantOpen] = useState(false)
  const [account, setAccount] = useState(() => load('account', { name: 'طالب جديد', trackId: 'engineering' }))
  const [settings, setSettings] = useState(() => load('settings', {
    groupSize: 5,
    maxGroupsPerResearch: 2,
    aiDailyLimit: 15,
  }))

  useEffect(() => localStorage.setItem('tracks', JSON.stringify(tracks)), [tracks])
  useEffect(() => localStorage.setItem('subjects', JSON.stringify(subjects)), [subjects])
  useEffect(() => localStorage.setItem('reports', JSON.stringify(reports)), [reports])
  useEffect(() => localStorage.setItem('notifications', JSON.stringify(notifications)), [notifications])
  useEffect(() => localStorage.setItem('account', JSON.stringify(account)), [account])
  useEffect(() => localStorage.setItem('settings', JSON.stringify(settings)), [settings])

  const studentSubjects = useMemo(
    () => subjects.filter((item) => item.trackId === account.trackId),
    [subjects, account.trackId]
  )

  if (!signedIn) {
    return <Login onLogin={() => setSignedIn(true)} />
  }

  if (!profileDone) {
    return <ProfileSetup tracks={tracks} account={account} onSave={(value) => { setAccount(value); setProfileDone(true) }} />
  }

  const navigate = (next) => {
    setPage(next)
    setMobileMenu(false)
  }

  const unread = notifications.length

  return (
    <div className="app-shell" dir="rtl">
      {role === 'admin' ? (
        <aside className="sidebar">
          <Brand />
          <nav>
            {navAdmin.map((item) => <NavItem key={item.id} item={item} active={page === item.id} onClick={() => navigate(item.id)} />)}
          </nav>
          <SidebarFooter role={role} setRole={setRole} />
        </aside>
      ) : null}

      <main className="main">
        <header className="topbar">
          {role === 'student' ? (
            <button className="icon-button mobile-only" onClick={() => setMobileMenu(true)} aria-label="القائمة"><Menu /></button>
          ) : null}
          <div>
            <p className="eyebrow">{role === 'admin' ? 'لوحة المشرف' : 'مرحباً، ' + account.name}</p>
            <h1>{pageTitle(page, role)}</h1>
          </div>
          <div className="top-actions">
            {role === 'student' ? (
              <button className="role-switch" onClick={() => { setRole('admin'); setPage('admin') }}><ShieldCheck /> عرض المشرف</button>
            ) : (
              <button className="role-switch" onClick={() => { setRole('student'); setPage('home') }}><GraduationCap /> عرض الطالب</button>
            )}
            <button className="icon-button notification-button" onClick={() => navigate('notifications')} aria-label="الإشعارات">
              <Bell />{unread > 0 ? <span className="badge">{unread}</span> : null}
            </button>
          </div>
        </header>

        <div className="content">
          {page === 'home' && <StudentHome subjects={studentSubjects} account={account} />}
          {page === 'projects' && <Projects subjects={studentSubjects} />}
          {page === 'library' && <LibraryPage />}
          {page === 'dates' && <DatesPage role={role} subjects={role === 'student' ? studentSubjects : subjects} />}
          {page === 'account' && <AccountPage account={account} setAccount={setAccount} tracks={tracks} setSignedIn={setSignedIn} reports={reports} />}
          {page === 'notifications' && <NotificationsPage notifications={notifications} setNotifications={setNotifications} />}
          {page === 'admin' && <AdminDashboard subjects={subjects} />}
          {page === 'groups' && <GroupsPage subjects={subjects} />}
          {page === 'support' && <SupportPage />}
          {page === 'reports' && <ReportsPage reports={reports} setReports={setReports} addNotification={(n) => setNotifications((prev) => [n, ...prev])} />}
          {page === 'management' && (
            <ManagementPage tracks={tracks} setTracks={setTracks} subjects={subjects} setSubjects={setSubjects} settings={settings} setSettings={setSettings} />
          )}
        </div>
      </main>

      {role === 'student' ? (
        <nav className="bottom-nav">
          {navStudent.map((item) => <button key={item.id} className={page === item.id ? 'active' : ''} onClick={() => navigate(item.id)}>
            <item.icon /><span>{item.label}</span>
          </button>)}
        </nav>
      ) : null}

      {mobileMenu ? (
        <div className="drawer-backdrop" onClick={() => setMobileMenu(false)}>
          <aside className="mobile-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-head"><Brand /><button className="icon-button" onClick={() => setMobileMenu(false)}><X /></button></div>
            <nav>{navStudent.map((item) => <NavItem key={item.id} item={item} active={page === item.id} onClick={() => navigate(item.id)} />)}</nav>
            <SidebarFooter role={role} setRole={setRole} />
          </aside>
        </div>
      ) : null}

      {role === 'student' ? (
        <>
          <button className="report-fab" onClick={() => setReportOpen(true)}><AlertTriangle /><span>بلّغ عن مشكلة</span></button>
          <button className="assistant-fab" onClick={() => setAssistantOpen(true)}><MessageCircle /><span>المساعد الذكي</span></button>
          {reportOpen ? <ReportModal page={pageTitle(page, role)} onClose={() => setReportOpen(false)} onSubmit={(report) => {
            const next = { ...report, id: crypto.randomUUID(), status: 'جديد', date: new Date().toISOString() }
            setReports((prev) => [next, ...prev])
            setNotifications((prev) => [{ id: crypto.randomUUID(), title: 'بلاغ جديد', text: 'وصل بلاغ جديد للمشرفين', page: 'reports', read: false }, ...prev])
            setReportOpen(false)
          }} /> : null}
          {assistantOpen ? <AssistantModal onClose={() => setAssistantOpen(false)} /> : null}
        </>
      ) : null}
    </div>
  )
}

function Brand() {
  return <div className="brand"><div className="brand-mark"><GraduationCap /></div><div><strong>منصة الأبحاث</strong><span>والمذاكرة</span></div></div>
}

function NavItem({ item, active, onClick }) {
  const Icon = item.icon
  return <button className={'nav-item ' + (active ? 'active' : '')} onClick={onClick}><Icon /><span>{item.label}</span></button>
}

function SidebarFooter({ role, setRole }) {
  return <div className="sidebar-footer"><button onClick={() => setRole(role === 'student' ? 'admin' : 'student')}><LogOut /><span>تبديل العرض / خروج</span></button></div>
}

function pageTitle(page, role) {
  const titles = {
    home: 'ملخصي', projects: 'مشروعي', library: 'مكتبتي', dates: 'المواعيد',
    account: 'حسابي', notifications: 'الإشعارات', admin: 'لوحة المشرف',
    groups: 'المجموعات', support: 'الدعم', reports: 'البلاغات', management: 'الإدارة',
  }
  return titles[page] || (role === 'admin' ? 'لوحة المشرف' : 'الرئيسية')
}

function Login({ onLogin }) {
  return <div className="auth-page" dir="rtl"><div className="auth-card"><Brand /><h1>مرحباً بك</h1><p>سجّل الدخول للمتابعة إلى منصة الأبحاث والمذاكرة</p><label>البريد الإلكتروني<input type="email" placeholder="name@example.com" /></label><label>كلمة المرور<input type="password" placeholder="••••••••" /></label><button className="primary full" onClick={onLogin}>تسجيل الدخول</button></div></div>
}

function ProfileSetup({ tracks, account, onSave }) {
  const [name, setName] = useState(account.name === 'طالب جديد' ? '' : account.name)
  const [trackId, setTrackId] = useState(account.trackId || '')
  return <div className="auth-page" dir="rtl"><div className="auth-card"><Brand /><h1>ملفي</h1><p>أكمل بياناتك لتخصيص موادك ومسارك</p><label>الاسم الكامل<input value={name} onChange={(e) => setName(e.target.value)} placeholder="اكتب اسمك الكامل" /></label><label>المسار<select value={trackId} onChange={(e) => setTrackId(e.target.value)}><option value="">اختر المسار</option>{tracks.map((track) => <option key={track.id} value={track.id}>{track.name}</option>)}</select></label><button className="primary full" disabled={!name.trim() || !trackId} onClick={() => onSave({ name: name.trim(), trackId })}>حفظ والمتابعة</button></div></div>
}

function EmptyState({ icon: Icon = FolderKanban, title, text, action }) {
  return <div className="empty-state"><div className="empty-icon"><Icon /></div><h3>{title}</h3><p>{text}</p>{action ? <button className="primary" onClick={action}>ابدأ الآن</button> : null}</div>
}

function StudentHome({ subjects, account }) {
  return <div className="stack">
    <div className="welcome-card"><div><p className="eyebrow">الإنجاز الأسبوعي</p><h2>خطواتك واضحة، تبدأ من هنا</h2><p>تابع موادك ومراحلك ومواعيد تسليمك في مكان واحد.</p></div><div className="week-ring"><strong>0%</strong><span>هذا الأسبوع</span></div></div>
    <section><div className="section-head"><h2>مواد مساري</h2><span>{subjects.length} مواد</span></div>{subjects.length ? <div className="subject-grid">{subjects.map((subject) => <article key={subject.id} className="subject-card" style={{ '--subject': subject.color }}><div className="subject-strip" /><div className="subject-content"><div className="subject-icon"><BookOpen /></div><h3>{subject.name}</h3><p>لا توجد مجموعة مسجلة</p><div className="progress-track"><span style={{ width: '0%' }} /></div><div className="subject-meta"><span>السؤال الفرعي: —</span><strong>0%</strong></div></div></article>)}</div> : <EmptyState title="لا توجد مواد لمسارك" text="أضف المشرف مواد المسار أو اختر مساراً آخر." />}</section>
  </div>
}

function Projects({ subjects }) {
  const [tab, setTab] = useState('project')
  const tabs = [
    ['project', 'بيانات المشروع'], ['plan', 'خطتي'], ['timeline', 'الخريطة الزمنية'],
    ['partial', 'الجزئي'], ['group', 'المجموعة'], ['sessions', 'جلسات المتابعة'],
    ['final', 'البحث النهائي'], ['peer', 'تقييم الزملاء'],
  ]
  return <div className="panel">
    <div className="tabs">{tabs.map(([id, label]) => <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>{label}</button>)}</div>
    {tab === 'project' && <EmptyState icon={FolderKanban} title="لا يوجد بحث محجوز بعد" text="اختر مجموعة وبحثاً متاحاً لبدء مشروعك الجماعي." />}
    {tab === 'plan' && <div className="form-grid"><label>السؤال المسؤول عنه<textarea placeholder="اكتب السؤال الذي ستبحث فيه" /></label><label>الأدوات<select><option>اختر الأداة</option><option>تجربة معملية</option><option>محاكاة</option><option>استبيان</option><option>تحليل بيانات</option><option>مقابلة</option><option>ملاحظة</option><option>تحليل وثائق</option><option>أخرى</option></select></label><label className="full-width">مبررات الاختيار<textarea /></label><button className="primary save-button">حفظ الخطة</button></div>}
    {tab === 'partial' && <PartialEditor />}
    {tab === 'timeline' && <Timeline />}
    {tab === 'group' && <EmptyState icon={Users} title="لم تنضم إلى مجموعة" text="أنشئ مجموعة أو انضم إلى مجموعة فيها مكان متاح." />}
    {tab === 'sessions' && <EmptyState icon={ClipboardCheck} title="لا توجد جلسات متابعة" text="ستظهر مراجعات المعلم والجلسات المخصصة لمجموعتك هنا." />}
    {tab === 'final' && <EmptyState icon={FileText} title="البحث النهائي غير جاهز" text="ستظهر أجزاء الأعضاء هنا بعد اكتمال كتابتها." />}
    {tab === 'peer' && <EmptyState icon={Users} title="التقييم متاح بعد التسليم" text="التقييم سري ولا يظهر للطلاب الآخرين." />}
  </div>
}

function PartialEditor() {
  const [text, setText] = useState('')
  return <div className="editor-layout"><div><div className="editor-toolbar"><strong>المحرر</strong><span>{text.length ? 'تم الحفظ تلقائياً' : 'ابدأ الكتابة'}</span></div><textarea className="rich-editor" value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب أو الصق نص جزئك هنا..." /><div className="editor-actions"><button className="secondary"><Upload /> رفع ملف</button><button className="secondary"><Languages /> إضافة رابط</button><select defaultValue="لم يبدأ"><option>لم يبدأ</option><option>جاري الكتابة</option><option>تمت الكتابة</option><option>جاري بناء المنتج</option><option>تم التسليم</option></select></div></div><aside className="side-tip"><Mic /><h3>تدقيق صوتي</h3><p>استمع للنص بصوت واضح أو استخدم المساعد لطلب مراجعة.</p><button className="secondary">استمع للنص</button></aside></div>
}

function Timeline() {
  const stages = [
    'التهيئة وإعداد الخطة', 'جمع المادة العلمية', 'التغذية الراجعة والتطبيق الميداني',
    'التحليل والنتائج والتوصيات', 'المنتج النهائي وتوثيق المصادر', 'العرض التقديمي',
  ]
  return <div className="timeline">{stages.map((stage, index) => <article key={stage}><div className="timeline-number">{index + 1}</div><div><h3>{stage}</h3><p>لم يحدد المشرف موعداً بعد</p></div><span className="status neutral">لم يبدأ</span></article>)}</div>
}

function LibraryPage() {
  const [tab, setTab] = useState('cards')
  return <div className="stack"><div className="tabs"><button className={tab === 'cards' ? 'active' : ''} onClick={() => setTab('cards')}>بطاقات الحفظ</button><button className={tab === 'upload' ? 'active' : ''} onClick={() => setTab('upload')}>رفع وشرح</button><button className={tab === 'interactive' ? 'active' : ''} onClick={() => setTab('interactive')}>كتاب تفاعلي</button><button className={tab === 'audio' ? 'active' : ''} onClick={() => setTab('audio')}>شرح صوتي متحرك</button></div><div className="panel">{tab === 'cards' ? <EmptyState icon={Library} title="مكتبتك فارغة" text="أضف درساً أو كلمات إنجليزية أو ملفاً لتحويله إلى بطاقات وحفظه." action={() => setTab('upload')} /> : tab === 'upload' ? <div className="upload-zone"><Upload /><h3>ارفع درساً أو ملفاً</h3><p>PDF أو صورة أو Word</p><button className="primary">اختر ملفاً</button></div> : tab === 'interactive' ? <EmptyState icon={BookOpen} title="لا يوجد درس تفاعلي" text="أضف درساً ليقسمه المساعد إلى صفحات وأسئلة." /> : <EmptyState icon={Mic} title="الشرح الصوتي المتحرك غير متاح بعد" text="ارفع درساً أو اختر بطاقاته لتحويلها إلى شرح صوتي متحرك." />}</div></div>
}

function DatesPage({ role, subjects }) {
  const [dates, setDates] = useState(() => load('dates', []))
  const [subjectFilter, setSubjectFilter] = useState('')

  useEffect(() => localStorage.setItem('dates', JSON.stringify(dates)), [dates])

  const visibleDates = subjectFilter
    ? dates.filter((date) => date.subjectId === subjectFilter)
    : dates

  const downloadCalendar = (date) => {
    const start = date.dueDate ? new Date(date.dueDate).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z' : ''
    const end = start
    const content = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Education Research Hub//AR',
      'BEGIN:VEVENT', `UID:${date.id}@edu-research-hub`, `DTSTART:${start}`, `DTEND:${end}`,
      `SUMMARY:${date.title || 'موعد مرحلة'}`, 'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n')
    const url = URL.createObjectURL(new Blob([content], { type: 'text/calendar;charset=utf-8' }))
    const link = document.createElement('a')
    link.href = url
    link.download = 'موعد.ics'
    link.click()
    URL.revokeObjectURL(url)
  }

  return <div className="stack">
    <div className="section-head">
      <h2>{role === 'student' ? 'تقويمي الدراسي' : 'مواعيد المجموعات'}</h2>
      {role === 'student' ? <button className="secondary" onClick={() => window.alert('ستتم مزامنة المواعيد مع تقويم هاتفك عند توفر موعد محدد.')}><CalendarDays /> مزامنته مع التقويم</button> : null}
    </div>
    {role === 'admin' ? <div className="toolbar">
      <select className="filter-select" value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)}>
        <option value="">كل المواد</option>
        {subjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.name}</option>)}
      </select>
    </div> : null}
    {visibleDates.length ? <div className="dates-list">{[...visibleDates].sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).map((date) => {
      const due = new Date(date.dueDate)
      const today = new Date()
      const remainingDays = Math.ceil((due - today) / 86400000)
      const status = date.completed ? 'تم' : remainingDays < 0 ? 'متأخر' : remainingDays <= 2 ? 'قريب' : 'قادم'
      const statusClass = date.completed ? 'done' : remainingDays < 0 ? 'late' : remainingDays <= 2 ? 'soon' : 'upcoming'
      return <article className={'date-row ' + statusClass} key={date.id}>
        <div className="date-badge"><strong>{due.getDate()}</strong><span>{due.toLocaleDateString('ar-EG', { month: 'short' })}</span></div>
        <div className="date-info"><h3>{date.title}</h3><p>{date.subjectName || 'المادة'} — {due.toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p></div>
        <span className={'status ' + statusClass}>{status}</span>
        {role === 'student' ? <button className="secondary" onClick={() => downloadCalendar(date)}><Download /> أضف لتقويمي</button> : null}
      </article>
    })}</div> : <EmptyState icon={CalendarDays} title="لا توجد مواعيد محددة" text="ستظهر المراحل الست ومواعيد تسليمك هنا بعد أن يحدد المشرف المواعيد." />}
  </div>
}

function AccountPage({ account, setAccount, tracks, setSignedIn, reports }) {
  const mine = reports.filter((report) => report.student === 'طالب حالي')
  return <div className="account-grid"><section className="panel"><h2>بيانات الحساب</h2><div className="form-grid"><label>الاسم الكامل<input value={account.name} onChange={(e) => setAccount({ ...account, name: e.target.value })} /></label><label>المسار<select value={account.trackId} onChange={(e) => setAccount({ ...account, trackId: e.target.value })}>{tracks.map((track) => <option key={track.id} value={track.id}>{track.name}</option>)}</select></label></div><button className="secondary danger" onClick={() => setSignedIn(false)}><LogOut /> تسجيل الخروج</button></section><section className="panel"><h2>بلاغاتي</h2>{mine.length ? mine.map((report) => <div className="list-row" key={report.id}><div><strong>{report.text}</strong><p>{report.page}</p></div><span className="status">{report.status}</span></div>) : <EmptyState icon={AlertTriangle} title="لا توجد بلاغات" text="لم ترسل أي بلاغات حتى الآن." />}</section></div>
}

function NotificationsPage({ notifications, setNotifications }) {
  useEffect(() => setNotifications((prev) => prev.map((item) => ({ ...item, read: true }))), [setNotifications])
  return <div className="panel">{notifications.length ? notifications.map((item) => <div className="notification-row" key={item.id}><div className="notification-icon"><Bell /></div><div><strong>{item.title}</strong><p>{item.text}</p></div></div>) : <EmptyState icon={Bell} title="لا توجد إشعارات" text="ستظهر هنا تنبيهات المجموعات والردود والإعلانات." />}</div>
}

function AdminDashboard({ subjects }) {
  return <div className="stack"><div className="metric-grid">{[
    ['الطلاب', '0'], ['المجموعات', '0'], ['المكتملة', '0'], ['المتأخرة', '0'],
  ].map(([label, value]) => <article className="metric-card" key={label}><span>{label}</span><strong>{value}</strong></article>)}</div><section className="panel"><div className="section-head"><h2>المجموعات</h2><button className="secondary"><Download /> تصدير CSV</button></div><div className="table-empty"><Users /><p>لا توجد مجموعات مسجلة</p></div></section></div>
}

function GroupsPage({ subjects }) {
  return <div className="stack"><div className="toolbar"><div className="search-box"><Search /><input placeholder="ابحث عن مجموعة أو بحث" /></div><button className="primary"><Plus /> إنشاء مجموعة</button></div><div className="panel"><EmptyState icon={Users} title="لا توجد مجموعات" text="أنشئ مجموعة وحدد المادة والبحث والأعضاء." /></div></div>
}

function SupportPage() {
  return <div className="panel"><div className="section-head"><h2>رسائل الدعم</h2><div className="filter-pills"><button className="active">مفتوحة</button><button>مغلقة</button></div></div><EmptyState icon={MessageCircle} title="لا توجد استفسارات" text="ستظهر استفسارات الطلاب والشكاوى والمقترحات هنا." /></div>
}

function ReportModal({ page, onClose, onSubmit }) {
  const [text, setText] = useState('')
  const [image, setImage] = useState('')
  const handleFile = (event) => {
    const file = event.target.files?.[0]
    if (file) setImage(file.name)
  }
  return <div className="modal-backdrop" onClick={onClose}><div className="modal" onClick={(e) => e.stopPropagation()}><div className="modal-head"><div><p className="eyebrow">بلاغ جديد</p><h2>بلّغ عن مشكلة</h2></div><button className="icon-button" onClick={onClose}><X /></button></div><label>الصفحة الحالية<input value={page} readOnly /></label><label>وصف المشكلة<textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="اشرح ما حدث باختصار..." /></label><label>صورة شاشة اختيارية<input type="file" accept="image/*" onChange={handleFile} /></label>{image ? <p className="file-name">تم اختيار: {image}</p> : null}<div className="modal-actions"><button className="secondary" onClick={onClose}>إلغاء</button><button className="primary" disabled={!text.trim()} onClick={() => onSubmit({ text: text.trim(), page, image, student: 'طالب حالي' })}>إرسال البلاغ</button></div></div></div>
}

function ReportsPage({ reports, setReports, addNotification }) {
  const [note, setNote] = useState('')
  const update = (id, patch) => setReports((prev) => prev.map((item) => item.id === id ? { ...item, ...patch } : item))
  return <div className="stack"><div className="section-head"><h2>بلاغات الطلاب</h2><span>{reports.length} بلاغات</span></div><div className="panel">{reports.length ? reports.map((report) => <article className="report-row" key={report.id}><div className="report-main"><div><strong>{report.text}</strong><p>الصفحة: {report.page}</p><small>{new Date(report.date).toLocaleString('ar-EG')}</small></div>{report.image ? <span className="status neutral">{report.image}</span> : null}</div><div className="report-controls"><select value={report.status} onChange={(e) => update(report.id, { status: e.target.value })}><option>جديد</option><option>قيد الفحص</option><option>تم الحل</option></select><input placeholder="ملاحظة داخلية" value={report.note || ''} onChange={(e) => update(report.id, { note: e.target.value })} /></div></article>) : <EmptyState icon={AlertTriangle} title="لا توجد بلاغات" text="ستظهر بلاغات الطلاب هنا أولاً بأول." />}</div></div>
}

function ManagementPage({ tracks, setTracks, subjects, setSubjects, settings, setSettings }) {
  const [subjectName, setSubjectName] = useState('')
  const [trackId, setTrackId] = useState(tracks[1]?.id || tracks[0]?.id || '')
  return <div className="stack"><section className="panel"><div className="section-head"><h2>المسارات والمواد</h2></div><div className="management-grid"><div><h3>المسارات</h3>{tracks.map((track) => <div className="list-row" key={track.id}><strong>{track.name}</strong><button className="icon-button"><X /></button></div>)}</div><div><h3>المواد</h3>{subjects.map((subject) => <div className="list-row" key={subject.id}><span className="subject-dot" style={{ background: subject.color }} /><strong>{subject.name}</strong></div>)}<div className="inline-form"><select value={trackId} onChange={(e) => setTrackId(e.target.value)}>{tracks.map((track) => <option key={track.id} value={track.id}>{track.name}</option>)}</select><input value={subjectName} onChange={(e) => setSubjectName(e.target.value)} placeholder="اسم المادة" /><button className="primary" disabled={!subjectName.trim()} onClick={() => { setSubjects((prev) => [...prev, { id: crypto.randomUUID(), trackId, name: subjectName.trim(), color: '#2A9D8F' }]); setSubjectName('') }}><Plus /> إضافة</button></div></div></div></section><section className="panel"><h2>إعدادات المنصة</h2><div className="form-grid"><label>حجم المجموعة الافتراضي<input type="number" min="1" value={settings.groupSize} onChange={(e) => setSettings({ ...settings, groupSize: Number(e.target.value) })} /></label><label>أقصى مجموعات للبحث الواحد<input type="number" min="1" value={settings.maxGroupsPerResearch} onChange={(e) => setSettings({ ...settings, maxGroupsPerResearch: Number(e.target.value) })} /></label><label>حد رسائل المساعد اليومي<input type="number" min="1" value={settings.aiDailyLimit} onChange={(e) => setSettings({ ...settings, aiDailyLimit: Number(e.target.value) })} /></label></div></section></div>
}

function AssistantModal({ onClose }) {
  const [tab, setTab] = useState('research')
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const send = () => {
    if (!input.trim()) return
    setMessages((prev) => [...prev, { role: 'student', text: input.trim() }, { role: 'assistant', text: 'سأساعدك خطوة بخطوة. ابدأ بذكر ما الذي تعرفه وما الذي تحتاج التفكير فيه.' }])
    setInput('')
  }
  return <div className="assistant-panel"><div className="assistant-head"><div><p className="eyebrow">مرشد تعلمي</p><h2>المساعد الذكي</h2></div><button className="icon-button" onClick={onClose}><X /></button></div><div className="assistant-tabs"><button className={tab === 'research' ? 'active' : ''} onClick={() => setTab('research')}>البحث</button><button className={tab === 'platform' ? 'active' : ''} onClick={() => setTab('platform')}>المنصة</button><button className={tab === 'product' ? 'active' : ''} onClick={() => setTab('product')}>بناء المنتج التفاعلي</button></div><div className="quick-actions"><button onClick={() => setInput('أعمل خريطة ذهنية للدرس')}>خريطة ذهنية</button><button onClick={() => setInput('ساعدني أبدأ جزئي')}>ساعدني أبدأ</button><button onClick={() => setInput('راجع ما كتبت')}>راجع جزئي</button><button onClick={() => setInput('اقترح مصادر موثوقة')}>اقترح مصادر</button></div><div className="chat-messages">{messages.length ? messages.map((message, index) => <div className={'chat-bubble ' + message.role} key={index}>{message.text}</div>) : <div className="chat-empty"><MessageCircle /><p>اسألني عن البحث أو المنصة أو الدرس.</p></div>}</div><div className="chat-input"><button className="icon-button" aria-label="إرفاق ملف"><Upload /></button><input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} placeholder="اكتب رسالتك..." /><button className="send-button" onClick={send}><Send /></button></div></div>
}

export default App
