import { DatabaseSync } from 'node:sqlite'
import crypto from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  programs as defaultPrograms,
  batchSchedules as defaultSchedules
} from '../src/data/wordishData.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DB_PATH = path.join(__dirname, 'wordish.db')

const db = new DatabaseSync(DB_PATH)

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'Admin Akademik',
    password_hash TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_sessions (
    token TEXT PRIMARY KEY,
    admin_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (admin_id) REFERENCES admin_users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS programs (
    id TEXT PRIMARY KEY,
    language_id TEXT NOT NULL,
    title TEXT NOT NULL,
    level TEXT NOT NULL,
    duration TEXT NOT NULL,
    mode TEXT NOT NULL,
    original_price INTEGER NOT NULL DEFAULT 0,
    price INTEGER NOT NULL DEFAULT 0,
    discount_percent INTEGER NOT NULL DEFAULT 0,
    badge TEXT DEFAULT '',
    badge_color TEXT DEFAULT 'accent',
    summary TEXT NOT NULL,
    features TEXT NOT NULL DEFAULT '[]',
    next_batch TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS batch_schedules (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    time TEXT NOT NULL,
    time_label TEXT NOT NULL,
    class_name TEXT NOT NULL,
    language TEXT NOT NULL,
    category TEXT NOT NULL,
    category_badge_color TEXT NOT NULL DEFAULT 'teal',
    age_group TEXT DEFAULT '',
    focus TEXT NOT NULL,
    days TEXT NOT NULL,
    mode TEXT NOT NULL,
    modes TEXT NOT NULL DEFAULT '[]',
    quota TEXT NOT NULL,
    start_date TEXT DEFAULT '',
    end_date TEXT DEFAULT '',
    learning_type TEXT DEFAULT 'Reguler',
    delivery_mode TEXT DEFAULT 'Offline',
    offline_location TEXT DEFAULT 'Wordish Center',
    tutor_id INTEGER DEFAULT NULL,
    tutor_name TEXT DEFAULT '',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS tutors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    language TEXT NOT NULL,
    specialization TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Aktif',
    notes TEXT DEFAULT '',
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    language TEXT NOT NULL,
    program_title TEXT NOT NULL,
    class_mode TEXT NOT NULL DEFAULT 'Regular Class',
    schedule TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Aktif',
    notes TEXT DEFAULT '',
    enrolled_at TEXT DEFAULT CURRENT_TIMESTAMP,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`)

// Safe schema migration for existing SQLite databases
const scheduleCols = db.prepare('PRAGMA table_info(batch_schedules)').all().map((c) => c.name)
if (!scheduleCols.includes('start_date')) {
  db.exec("ALTER TABLE batch_schedules ADD COLUMN start_date TEXT DEFAULT ''")
}
if (!scheduleCols.includes('end_date')) {
  db.exec("ALTER TABLE batch_schedules ADD COLUMN end_date TEXT DEFAULT ''")
}
if (!scheduleCols.includes('learning_type')) {
  db.exec("ALTER TABLE batch_schedules ADD COLUMN learning_type TEXT DEFAULT 'Reguler'")
}
if (!scheduleCols.includes('delivery_mode')) {
  db.exec("ALTER TABLE batch_schedules ADD COLUMN delivery_mode TEXT DEFAULT 'Offline'")
}
if (!scheduleCols.includes('offline_location')) {
  db.exec("ALTER TABLE batch_schedules ADD COLUMN offline_location TEXT DEFAULT 'Wordish Center'")
}
if (!scheduleCols.includes('tutor_id')) {
  db.exec("ALTER TABLE batch_schedules ADD COLUMN tutor_id INTEGER DEFAULT NULL")
}
if (!scheduleCols.includes('tutor_name')) {
  db.exec("ALTER TABLE batch_schedules ADD COLUMN tutor_name TEXT DEFAULT ''")
}
// Backfill empty dates & defaults on existing schedule rows
db.prepare("UPDATE batch_schedules SET start_date = '2026-11-02' WHERE start_date IS NULL OR start_date = ''").run()
db.prepare("UPDATE batch_schedules SET end_date = '2026-12-19' WHERE end_date IS NULL OR end_date = ''").run()
db.prepare("UPDATE batch_schedules SET learning_type = 'Reguler' WHERE learning_type IS NULL OR learning_type = ''").run()
db.prepare("UPDATE batch_schedules SET delivery_mode = 'Offline' WHERE delivery_mode IS NULL OR delivery_mode = ''").run()
db.prepare("UPDATE batch_schedules SET offline_location = 'Wordish Center' WHERE (offline_location IS NULL OR offline_location = '') AND delivery_mode = 'Offline'").run()
db.prepare("UPDATE batch_schedules SET tutor_name = CASE WHEN lower(language) LIKE '%mandarin%' THEN 'Laoshi Mei Lin' WHEN lower(language) LIKE '%korea%' THEN 'Ssaem Ji-Hoon Park' ELSE 'Coach Sarah Wijaya' END WHERE tutor_name IS NULL OR tutor_name = ''").run()

function computeDiscount(originalPrice, price, fallback = 0) {
  const orig = Number(originalPrice) || 0
  const promo = Number(price) || 0
  if (orig > 0 && promo < orig) {
    return Math.round(((orig - promo) / orig) * 100)
  }
  return Number(fallback) || 0
}

function mapProgramRow(row) {
  if (!row) return null
  return {
    id: row.id,
    languageId: row.language_id,
    title: row.title,
    level: row.level,
    duration: row.duration,
    mode: row.mode,
    originalPrice: row.original_price,
    price: row.price,
    discountPercent: row.discount_percent,
    badge: row.badge,
    badgeColor: row.badge_color,
    summary: row.summary,
    features: JSON.parse(row.features || '[]'),
    nextBatch: row.next_batch,
    isActive: Boolean(row.is_active)
  }
}

function mapScheduleRow(row) {
  if (!row) return null
  const deliveryMode = row.delivery_mode || 'Offline'
  const offlineLocation = deliveryMode === 'Offline' ? (row.offline_location || 'Wordish Center') : ''
  return {
    id: row.id,
    time: row.time,
    timeLabel: row.time_label,
    className: row.class_name,
    language: row.language,
    category: row.category,
    categoryBadgeColor: row.category_badge_color,
    ageGroup: row.age_group,
    focus: row.focus,
    days: row.days,
    mode: row.mode,
    modes: JSON.parse(row.modes || '[]'),
    quota: row.quota,
    startDate: row.start_date || '2026-11-02',
    endDate: row.end_date || '2026-12-19',
    learningType: row.learning_type || 'Reguler',
    deliveryMode,
    offlineLocation,
    tutorId: row.tutor_id ?? null,
    tutorName: row.tutor_name || ''
  }
}

function mapTutorRow(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    language: row.language,
    specialization: row.specialization || '',
    status: row.status || 'Aktif',
    notes: row.notes || '',
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

function mapStudentRow(row) {
  if (!row) return null
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    language: row.language,
    programTitle: row.program_title,
    classMode: row.class_mode,
    schedule: row.schedule,
    status: row.status,
    notes: row.notes || '',
    enrolledAt: row.enrolled_at || row.created_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

function seedPrograms() {
  const insert = db.prepare(`
    INSERT INTO programs (
      id, language_id, title, level, duration, mode,
      original_price, price, discount_percent, badge, badge_color,
      summary, features, next_batch, is_active, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  defaultPrograms.forEach((p, index) => {
    insert.run(
      p.id,
      p.languageId,
      p.title,
      p.level,
      p.duration,
      p.mode,
      Number(p.originalPrice) || 0,
      Number(p.price) || 0,
      computeDiscount(p.originalPrice, p.price, p.discountPercent),
      p.badge || '',
      p.badgeColor || 'accent',
      p.summary || '',
      JSON.stringify(Array.isArray(p.features) ? p.features : []),
      p.nextBatch || '',
      p.isActive === false ? 0 : 1,
      index + 1
    )
  })
}

function seedSchedules() {
  const insert = db.prepare(`
    INSERT INTO batch_schedules (
      id, time, time_label, class_name, language, category,
      category_badge_color, age_group, focus, days, mode, modes, quota,
      start_date, end_date, learning_type, delivery_mode, offline_location, tutor_id, tutor_name
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const defaultRanges = [
    ['2026-11-02', '2026-12-19'],
    ['2026-11-02', '2026-12-19'],
    ['2026-11-09', '2026-12-26'],
    ['2026-11-09', '2026-12-26'],
    ['2026-11-16', '2026-12-30'],
    ['2026-11-16', '2026-12-30'],
    ['2026-11-23', '2026-12-31'],
    ['2026-11-02', '2026-12-18']
  ]

  const defaultTypes = ['Reguler', 'Semi Privat', 'Reguler', 'Privat', 'Semi Privat', 'Reguler', '1-on-1', 'Reguler']
  const defaultDelivery = ['Offline', 'Offline', 'Online', 'Offline', 'Offline', 'Online', 'Offline', 'Offline']
  const defaultLocations = ['Wordish Center', 'Home Visit', '', 'Wordish Center', 'Wordish Center', '', 'Home Visit', 'Wordish Center']

  defaultSchedules.forEach((s, idx) => {
    const [fallbackStart, fallbackEnd] = defaultRanges[idx % defaultRanges.length]
    const langLower = String(s.language || '').toLowerCase()
    const tutorId = langLower.includes('mandarin') ? 1 : (langLower.includes('korea') ? 3 : 5)
    const tutorName = langLower.includes('mandarin') ? 'Laoshi Mei Lin' : (langLower.includes('korea') ? 'Ssaem Ji-Hoon Park' : 'Coach Sarah Wijaya')
    insert.run(
      s.id,
      s.time,
      s.timeLabel || `${s.time} WIB`,
      s.className,
      s.language,
      s.category,
      s.categoryBadgeColor || 'teal',
      s.ageGroup || '',
      s.focus || '',
      s.days || '',
      s.mode || '',
      JSON.stringify(Array.isArray(s.modes) ? s.modes : []),
      s.quota || '',
      s.startDate || fallbackStart,
      s.endDate || fallbackEnd,
      s.learningType || defaultTypes[idx % defaultTypes.length],
      s.deliveryMode || defaultDelivery[idx % defaultDelivery.length],
      s.offlineLocation ?? defaultLocations[idx % defaultLocations.length],
      s.tutorId || tutorId,
      s.tutorName || tutorName
    )
  })
}

function seedTutors() {
  const defaultTutors = [
    {
      name: 'Laoshi Mei Lin',
      email: 'meilin@wordish.id',
      phone: '081234001101',
      language: 'Mandarin',
      specialization: 'HSK 1 - 4 & Mandarin Kids / Bisnis',
      status: 'Aktif',
      notes: 'Lulusan Beijing Language & Culture University.'
    },
    {
      name: 'Laoshi Kevin Tanoto',
      email: 'kevin.tanoto@wordish.id',
      phone: '081234001102',
      language: 'Mandarin',
      specialization: 'Business Mandarin & Percakapan Kerja Taiwan',
      status: 'Aktif',
      notes: 'Berpengalaman 6 tahun mengajar kelas eksekutif & pekerja migran.'
    },
    {
      name: 'Ssaem Ji-Hoon Park',
      email: 'jihoon@wordish.id',
      phone: '081234002201',
      language: 'Korea',
      specialization: 'EPS-TOPIK G to G Korea & TOPIK II',
      status: 'Aktif',
      notes: 'Native tutor & pembimbing simulasi CBT HRD Korea.'
    },
    {
      name: 'Ssaem Ayu Lestari',
      email: 'ayu.lestari@wordish.id',
      phone: '081234002202',
      language: 'Korea',
      specialization: 'Hangeul Dasar & Percakapan Harian',
      status: 'Aktif',
      notes: 'Alumni Hankuk University of Foreign Studies.'
    },
    {
      name: 'Coach Sarah Wijaya',
      email: 'sarah.w@wordish.id',
      phone: '081234003301',
      language: 'Inggris',
      specialization: 'IELTS / TOEFL iBT & Fluency Speaking',
      status: 'Aktif',
      notes: 'Skor IELTS 8.5, spesialis kelas remaja & dewasa.'
    },
    {
      name: 'Coach Daniel Pratama',
      email: 'daniel.p@wordish.id',
      phone: '081234003302',
      language: 'Inggris',
      specialization: 'English Kids & Junior, Business Communication',
      status: 'Cuti',
      notes: 'Sedang tugas pelatihan kurikulum hingga akhir bulan.'
    }
  ]

  const insert = db.prepare(`
    INSERT INTO tutors (name, email, phone, language, specialization, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `)

  defaultTutors.forEach((t) => {
    insert.run(t.name, t.email, t.phone, t.language, t.specialization, t.status, t.notes)
  })
}

function seedStudents() {
  const defaultStudents = [
    {
      name: 'Ni Putu Ayu Pratiwi',
      email: 'ayu.pratiwi@gmail.com',
      phone: '081234567890',
      language: 'Mandarin',
      programTitle: 'Mandarin Dasar HSK 1 Komprehensif',
      classMode: 'Regular Class',
      schedule: '18.00 - 19.00 WIB (Senin - Sabtu)',
      status: 'Aktif',
      notes: 'Persiapan beasiswa S1 Shanghai University.'
    },
    {
      name: 'I Made Bagus Wicaksana',
      email: 'bagus.wicaksana@gmail.com',
      phone: '081987654321',
      language: 'Korea',
      programTitle: 'EPS-TOPIK Intensif Kerja G to G Korsel',
      classMode: 'Semi-Private',
      schedule: '09.00 - 12.00 WIB (Senin - Jumat)',
      status: 'Aktif',
      notes: 'Target kelulusan kuota manufaktur Korsel 2026.'
    },
    {
      name: 'Kadek Dwi Cahyani',
      email: 'dwi.cahyani@yahoo.com',
      phone: '087812345678',
      language: 'Inggris',
      programTitle: 'English Fluency & Daily Conversation',
      classMode: 'Online Class',
      schedule: '19.00 - 20.00 WIB (Senin - Sabtu)',
      status: 'Aktif',
      notes: 'Peningkatan kemampuan komunikasi kerja remote.'
    },
    {
      name: 'I Gede Aditya Pratama',
      email: 'aditya.pratama@outlook.com',
      phone: '085712349876',
      language: 'Mandarin',
      programTitle: 'Mandarin Junior & Anak Ceria (Kids)',
      classMode: 'Private Class',
      schedule: '14.00 - 15.00 WIB (Senin - Sabtu)',
      status: 'Aktif',
      notes: 'Kelas private intensif 1-on-1 bersama Laoshi.'
    },
    {
      name: 'Komang Sarah Anggreni',
      email: 'sarah.anggreni@gmail.com',
      phone: '082145678912',
      language: 'Inggris',
      programTitle: 'IELTS / TOEFL iBT Intensive Booster',
      classMode: 'Semi-Private',
      schedule: '17.00 - 18.00 WIB (Senin - Sabtu)',
      status: 'Cuti',
      notes: 'Cuti 2 minggu karena ujian akhir semester.'
    },
    {
      name: 'Wayan Hendra Gunawan',
      email: 'hendra.gunawan@gmail.com',
      phone: '081398761234',
      language: 'Korea',
      programTitle: 'Bahasa Korea Hangeul & Percakapan Harian',
      classMode: 'Regular Class',
      schedule: '18.00 - 19.00 WIB (Senin - Sabtu)',
      status: 'Selesai',
      notes: 'Telah lulus ujian akhir level 1 dengan nilai A.'
    }
  ]

  const insert = db.prepare(`
    INSERT INTO students (
      name, email, phone, language, program_title, class_mode, schedule, status, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  defaultStudents.forEach((st) => {
    insert.run(
      st.name,
      st.email,
      st.phone,
      st.language,
      st.programTitle,
      st.classMode,
      st.schedule,
      st.status,
      st.notes
    )
  })
}

export function ensureSeeded() {
  const adminCount = db.prepare('SELECT COUNT(*) AS count FROM admin_users').get().count
  if (adminCount === 0) {
    seedDefaultAdmin()
  }
  const progCount = db.prepare('SELECT COUNT(*) AS count FROM programs').get().count
  if (progCount === 0) {
    seedPrograms()
  }
  const schedCount = db.prepare('SELECT COUNT(*) AS count FROM batch_schedules').get().count
  if (schedCount === 0) {
    seedSchedules()
  }
  const studentCount = db.prepare('SELECT COUNT(*) AS count FROM students').get().count
  if (studentCount === 0) {
    seedStudents()
  }
  const tutorCount = db.prepare('SELECT COUNT(*) AS count FROM tutors').get().count
  if (tutorCount === 0) {
    seedTutors()
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, salt, 64).toString('hex')
  return `${salt}:${derived}`
}

function verifyPassword(password, storedHash) {
  const [salt, key] = String(storedHash).split(':')
  if (!salt || !key) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const keyBuf = Buffer.from(key, 'hex')
  if (derived.length !== keyBuf.length) return false
  return crypto.timingSafeEqual(derived, keyBuf)
}

function seedDefaultAdmin() {
  db.prepare(`
    INSERT INTO admin_users (username, email, name, role, password_hash)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    'admin',
    'admin@wordish.id',
    'Administrator Wordish',
    'Super Admin',
    hashPassword('wordish2026')
  )
}

export function authenticateAdmin(identifier, password) {
  const normalized = String(identifier || '').trim().toLowerCase()
  const admin = db.prepare(`
    SELECT * FROM admin_users WHERE lower(username) = ? OR lower(email) = ?
  `).get(normalized, normalized)

  if (!admin || !verifyPassword(String(password || ''), admin.password_hash)) {
    return null
  }

  const token = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()

  db.prepare(`
    INSERT INTO admin_sessions (token, admin_id, expires_at) VALUES (?, ?, ?)
  `).run(token, admin.id, expiresAt)

  return {
    token,
    admin: {
      id: admin.id,
      username: admin.username,
      email: admin.email,
      name: admin.name,
      role: admin.role
    }
  }
}

export function verifyAdminToken(token) {
  if (!token) return null
  const row = db.prepare(`
    SELECT s.token, s.expires_at, u.id, u.username, u.email, u.name, u.role
    FROM admin_sessions s
    JOIN admin_users u ON u.id = s.admin_id
    WHERE s.token = ?
  `).get(token)

  if (!row) return null
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token)
    return null
  }

  return {
    id: row.id,
    username: row.username,
    email: row.email,
    name: row.name,
    role: row.role
  }
}

export function revokeAdminToken(token) {
  if (!token) return false
  const info = db.prepare('DELETE FROM admin_sessions WHERE token = ?').run(token)
  return info.changes > 0
}

ensureSeeded()

export function getAllPrograms() {
  const rows = db.prepare('SELECT * FROM programs ORDER BY sort_order ASC, created_at DESC').all()
  return rows.map(mapProgramRow)
}

export function createProgram(payload) {
  const slug = (payload.title || 'kelas')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 28)
  const id = `${payload.languageId || 'cls'}-${slug}-${Date.now().toString().slice(-4)}`
  const minSort = db.prepare('SELECT COALESCE(MIN(sort_order), 1) AS min_sort FROM programs').get().min_sort
  const discountPercent = computeDiscount(payload.originalPrice, payload.price, payload.discountPercent)

  db.prepare(`
    INSERT INTO programs (
      id, language_id, title, level, duration, mode,
      original_price, price, discount_percent, badge, badge_color,
      summary, features, next_batch, is_active, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    payload.languageId,
    payload.title,
    payload.level,
    payload.duration,
    payload.mode,
    Number(payload.originalPrice) || 0,
    Number(payload.price) || 0,
    discountPercent,
    payload.badge || '',
    payload.badgeColor || 'accent',
    payload.summary || '',
    JSON.stringify(Array.isArray(payload.features) ? payload.features : []),
    payload.nextBatch || '',
    payload.isActive === false ? 0 : 1,
    minSort - 1
  )

  return mapProgramRow(db.prepare('SELECT * FROM programs WHERE id = ?').get(id))
}

export function updateProgram(id, payload) {
  const existing = db.prepare('SELECT * FROM programs WHERE id = ?').get(id)
  if (!existing) return null

  const originalPrice = payload.originalPrice !== undefined ? Number(payload.originalPrice) : existing.original_price
  const price = payload.price !== undefined ? Number(payload.price) : existing.price
  const discountPercent = computeDiscount(originalPrice, price)

  db.prepare(`
    UPDATE programs SET
      language_id = ?,
      title = ?,
      level = ?,
      duration = ?,
      mode = ?,
      original_price = ?,
      price = ?,
      discount_percent = ?,
      badge = ?,
      badge_color = ?,
      summary = ?,
      features = ?,
      next_batch = ?,
      is_active = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    payload.languageId ?? existing.language_id,
    payload.title ?? existing.title,
    payload.level ?? existing.level,
    payload.duration ?? existing.duration,
    payload.mode ?? existing.mode,
    originalPrice,
    price,
    discountPercent,
    payload.badge ?? existing.badge,
    payload.badgeColor ?? existing.badge_color,
    payload.summary ?? existing.summary,
    payload.features !== undefined ? JSON.stringify(payload.features) : existing.features,
    payload.nextBatch ?? existing.next_batch,
    payload.isActive === undefined ? existing.is_active : (payload.isActive ? 1 : 0),
    id
  )

  return mapProgramRow(db.prepare('SELECT * FROM programs WHERE id = ?').get(id))
}

export function toggleProgramStatus(id) {
  const existing = db.prepare('SELECT * FROM programs WHERE id = ?').get(id)
  if (!existing) return null
  const nextActive = existing.is_active ? 0 : 1
  db.prepare('UPDATE programs SET is_active = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(nextActive, id)
  return mapProgramRow(db.prepare('SELECT * FROM programs WHERE id = ?').get(id))
}

export function duplicateProgram(id) {
  const existing = mapProgramRow(db.prepare('SELECT * FROM programs WHERE id = ?').get(id))
  if (!existing) return null
  return createProgram({
    ...existing,
    title: `${existing.title} (Salinan)`
  })
}

export function deleteProgram(id) {
  const info = db.prepare('DELETE FROM programs WHERE id = ?').run(id)
  return info.changes > 0
}

export function getAllSchedules() {
  const rows = db.prepare('SELECT * FROM batch_schedules ORDER BY time ASC, id ASC').all()
  return rows.map(mapScheduleRow)
}

function computeScheduleModeText(payload, fallback = '') {
  const delivery = payload.deliveryMode || 'Offline'
  const learning = payload.learningType || 'Reguler'
  if (delivery === 'Online') {
    return `Online • ${learning}`
  }
  const loc = payload.offlineLocation || 'Wordish Center'
  return `Offline (${loc}) • ${learning}` || fallback
}

export function createSchedule(payload) {
  const timeLabel = payload.time ? `${payload.time} WIB` : (payload.timeLabel || '')
  const deliveryMode = payload.deliveryMode || 'Offline'
  const offlineLocation = deliveryMode === 'Offline' ? (payload.offlineLocation || 'Wordish Center') : ''
  const learningType = payload.learningType || 'Reguler'
  const modeText = payload.mode || computeScheduleModeText({ deliveryMode, offlineLocation, learningType })

  const info = db.prepare(`
    INSERT INTO batch_schedules (
      time, time_label, class_name, language, category,
      category_badge_color, age_group, focus, days, mode, modes, quota,
      start_date, end_date, learning_type, delivery_mode, offline_location, tutor_id, tutor_name
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    payload.time,
    timeLabel,
    payload.className,
    payload.language,
    payload.category,
    payload.categoryBadgeColor || 'teal',
    payload.ageGroup || '',
    payload.focus || '',
    payload.days || '',
    modeText,
    JSON.stringify(Array.isArray(payload.modes) ? payload.modes : []),
    payload.quota || '',
    payload.startDate || '2026-11-02',
    payload.endDate || '2026-12-19',
    learningType,
    deliveryMode,
    offlineLocation,
    payload.tutorId ?? null,
    payload.tutorName || ''
  )

  return mapScheduleRow(db.prepare('SELECT * FROM batch_schedules WHERE id = ?').get(info.lastInsertRowid))
}

export function updateSchedule(id, payload) {
  const existing = db.prepare('SELECT * FROM batch_schedules WHERE id = ?').get(id)
  if (!existing) return null

  const time = payload.time ?? existing.time
  const timeLabel = payload.time ? `${payload.time} WIB` : existing.time_label
  const deliveryMode = payload.deliveryMode ?? existing.delivery_mode ?? 'Offline'
  const offlineLocation = deliveryMode === 'Offline'
    ? (payload.offlineLocation ?? existing.offline_location ?? 'Wordish Center')
    : ''
  const learningType = payload.learningType ?? existing.learning_type ?? 'Reguler'
  const modeText = computeScheduleModeText({ deliveryMode, offlineLocation, learningType }, existing.mode)

  db.prepare(`
    UPDATE batch_schedules SET
      time = ?,
      time_label = ?,
      class_name = ?,
      language = ?,
      category = ?,
      category_badge_color = ?,
      age_group = ?,
      focus = ?,
      days = ?,
      mode = ?,
      modes = ?,
      quota = ?,
      start_date = ?,
      end_date = ?,
      learning_type = ?,
      delivery_mode = ?,
      offline_location = ?,
      tutor_id = ?,
      tutor_name = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    time,
    timeLabel,
    payload.className ?? existing.class_name,
    payload.language ?? existing.language,
    payload.category ?? existing.category,
    payload.categoryBadgeColor ?? existing.category_badge_color,
    payload.ageGroup ?? existing.age_group,
    payload.focus ?? existing.focus,
    payload.days ?? existing.days,
    payload.mode || modeText,
    payload.modes !== undefined ? JSON.stringify(payload.modes) : existing.modes,
    payload.quota ?? existing.quota,
    payload.startDate ?? existing.start_date,
    payload.endDate ?? existing.end_date,
    learningType,
    deliveryMode,
    offlineLocation,
    payload.tutorId !== undefined ? payload.tutorId : existing.tutor_id,
    payload.tutorName !== undefined ? payload.tutorName : existing.tutor_name,
    id
  )

  return mapScheduleRow(db.prepare('SELECT * FROM batch_schedules WHERE id = ?').get(id))
}

export function deleteSchedule(id) {
  const info = db.prepare('DELETE FROM batch_schedules WHERE id = ?').run(id)
  return info.changes > 0
}

// --- STUDENTS CRUD ---
export function getAllStudents() {
  const rows = db.prepare('SELECT * FROM students ORDER BY id DESC').all()
  return rows.map(mapStudentRow)
}

export function createStudent(payload) {
  const info = db.prepare(`
    INSERT INTO students (
      name, email, phone, language, program_title, class_mode, schedule, status, notes
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    payload.name,
    payload.email,
    payload.phone,
    payload.language || 'Mandarin',
    payload.programTitle || 'Program Bahasa',
    payload.classMode || 'Regular Class',
    payload.schedule || '',
    payload.status || 'Aktif',
    payload.notes || ''
  )
  return mapStudentRow(db.prepare('SELECT * FROM students WHERE id = ?').get(info.lastInsertRowid))
}

export function updateStudent(id, payload) {
  const existing = db.prepare('SELECT * FROM students WHERE id = ?').get(id)
  if (!existing) return null

  db.prepare(`
    UPDATE students SET
      name = ?,
      email = ?,
      phone = ?,
      language = ?,
      program_title = ?,
      class_mode = ?,
      schedule = ?,
      status = ?,
      notes = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    payload.name ?? existing.name,
    payload.email ?? existing.email,
    payload.phone ?? existing.phone,
    payload.language ?? existing.language,
    payload.programTitle ?? existing.program_title,
    payload.classMode ?? existing.class_mode,
    payload.schedule ?? existing.schedule,
    payload.status ?? existing.status,
    payload.notes ?? existing.notes,
    id
  )
  return mapStudentRow(db.prepare('SELECT * FROM students WHERE id = ?').get(id))
}

export function deleteStudent(id) {
  const info = db.prepare('DELETE FROM students WHERE id = ?').run(id)
  return info.changes > 0
}

// --- TUTORS CRUD ---
export function getAllTutors() {
  const rows = db.prepare('SELECT * FROM tutors ORDER BY id ASC').all()
  return rows.map(mapTutorRow)
}

export function createTutor(payload) {
  const info = db.prepare(`
    INSERT INTO tutors (name, email, phone, language, specialization, status, notes)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    payload.name,
    payload.email || '',
    payload.phone,
    payload.language || 'Mandarin',
    payload.specialization || '',
    payload.status || 'Aktif',
    payload.notes || ''
  )
  return mapTutorRow(db.prepare('SELECT * FROM tutors WHERE id = ?').get(info.lastInsertRowid))
}

export function updateTutor(id, payload) {
  const existing = db.prepare('SELECT * FROM tutors WHERE id = ?').get(id)
  if (!existing) return null

  db.prepare(`
    UPDATE tutors SET
      name = ?,
      email = ?,
      phone = ?,
      language = ?,
      specialization = ?,
      status = ?,
      notes = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(
    payload.name ?? existing.name,
    payload.email ?? existing.email,
    payload.phone ?? existing.phone,
    payload.language ?? existing.language,
    payload.specialization ?? existing.specialization,
    payload.status ?? existing.status,
    payload.notes ?? existing.notes,
    id
  )
  return mapTutorRow(db.prepare('SELECT * FROM tutors WHERE id = ?').get(id))
}

export function deleteTutor(id) {
  const info = db.prepare('DELETE FROM tutors WHERE id = ?').run(id)
  return info.changes > 0
}

export function resetAllToDefaults() {
  db.exec('DELETE FROM programs; DELETE FROM batch_schedules; DELETE FROM students; DELETE FROM tutors; DELETE FROM sqlite_sequence WHERE name IN ("batch_schedules", "students", "tutors");')
  seedPrograms()
  seedTutors()
  seedSchedules()
  seedStudents()
  return {
    programs: getAllPrograms(),
    batchSchedules: getAllSchedules(),
    students: getAllStudents(),
    tutors: getAllTutors()
  }
}

export { DB_PATH }
