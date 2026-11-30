import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  DB_PATH,
  authenticateAdmin,
  verifyAdminToken,
  revokeAdminToken,
  getAllPrograms,
  createProgram,
  updateProgram,
  toggleProgramStatus,
  duplicateProgram,
  deleteProgram,
  getAllSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  getAllStudents,
  createStudent,
  updateStudent,
  deleteStudent,
  getAllTutors,
  createTutor,
  updateTutor,
  deleteTutor,
  resetAllToDefaults
} from './db.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.resolve(__dirname, '../dist')
const PORT = Number(process.env.PORT) || 3001

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.eot': 'application/vnd.ms-fontobject'
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  })
  res.end(JSON.stringify(data))
}

function getBearerToken(req) {
  const auth = req.headers.authorization || ''
  if (auth.startsWith('Bearer ')) {
    return auth.slice(7).trim()
  }
  return ''
}

function requireAdmin(req, res) {
  const token = getBearerToken(req)
  const admin = verifyAdminToken(token)
  if (!admin) {
    sendJson(res, 401, { error: 'Akses ditolak. Silakan login sebagai Admin terlebih dahulu.' })
    return null
  }
  return admin
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = ''
    req.on('data', (chunk) => {
      raw += chunk
      if (raw.length > 1_000_000) {
        reject(new Error('Payload terlalu besar'))
      }
    })
    req.on('end', () => {
      if (!raw) return resolve({})
      try {
        resolve(JSON.parse(raw))
      } catch {
        reject(new Error('Format JSON tidak valid'))
      }
    })
    req.on('error', reject)
  })
}

function serveStatic(reqPath, res) {
  if (!fs.existsSync(DIST_DIR)) {
    sendJson(res, 404, { error: 'Route tidak ditemukan' })
    return
  }

  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '')
  let filePath = path.join(DIST_DIR, safePath === '/' ? 'index.html' : safePath)

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html')
  }

  const ext = path.extname(filePath).toLowerCase()
  const contentType = MIME_TYPES[ext] || 'application/octet-stream'
  res.writeHead(200, { 'Content-Type': contentType })
  fs.createReadStream(filePath).pipe(res)
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {})
    return
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
  const pathname = url.pathname

  try {
    // Health check
    if (req.method === 'GET' && pathname === '/api/health') {
      sendJson(res, 200, { ok: true, dbPath: DB_PATH })
      return
    }

    // --- ADMIN AUTH API ---
    if (req.method === 'POST' && pathname === '/api/admin/login') {
      const body = await readBody(req)
      if (!body.identifier || !body.password) {
        sendJson(res, 400, { error: 'Username/email dan password wajib diisi' })
        return
      }
      const session = authenticateAdmin(body.identifier, body.password)
      if (!session) {
        sendJson(res, 401, { error: 'Username/email atau password salah' })
        return
      }
      sendJson(res, 200, { data: session })
      return
    }

    if (req.method === 'GET' && pathname === '/api/admin/me') {
      const admin = requireAdmin(req, res)
      if (!admin) return
      sendJson(res, 200, { data: admin })
      return
    }

    if (req.method === 'POST' && pathname === '/api/admin/logout') {
      revokeAdminToken(getBearerToken(req))
      sendJson(res, 200, { ok: true })
      return
    }

    // --- PROGRAMS API ---
    if (req.method === 'GET' && pathname === '/api/programs') {
      sendJson(res, 200, { data: getAllPrograms() })
      return
    }

    if (req.method === 'POST' && pathname === '/api/programs') {
      if (!requireAdmin(req, res)) return
      const body = await readBody(req)
      if (!body.title || !body.languageId) {
        sendJson(res, 400, { error: 'Nama program dan bahasa wajib diisi' })
        return
      }
      const created = createProgram(body)
      sendJson(res, 201, { data: created })
      return
    }

    const progToggleMatch = pathname.match(/^\/api\/programs\/([^/]+)\/toggle$/)
    if (req.method === 'PATCH' && progToggleMatch) {
      if (!requireAdmin(req, res)) return
      const updated = toggleProgramStatus(decodeURIComponent(progToggleMatch[1]))
      if (!updated) return sendJson(res, 404, { error: 'Program tidak ditemukan' })
      sendJson(res, 200, { data: updated })
      return
    }

    const progDupMatch = pathname.match(/^\/api\/programs\/([^/]+)\/duplicate$/)
    if (req.method === 'POST' && progDupMatch) {
      if (!requireAdmin(req, res)) return
      const copy = duplicateProgram(decodeURIComponent(progDupMatch[1]))
      if (!copy) return sendJson(res, 404, { error: 'Program tidak ditemukan' })
      sendJson(res, 201, { data: copy })
      return
    }

    const progIdMatch = pathname.match(/^\/api\/programs\/([^/]+)$/)
    if (progIdMatch) {
      const id = decodeURIComponent(progIdMatch[1])
      if (req.method === 'PUT') {
        if (!requireAdmin(req, res)) return
        const body = await readBody(req)
        const updated = updateProgram(id, body)
        if (!updated) return sendJson(res, 404, { error: 'Program tidak ditemukan' })
        sendJson(res, 200, { data: updated })
        return
      }
      if (req.method === 'DELETE') {
        if (!requireAdmin(req, res)) return
        const ok = deleteProgram(id)
        if (!ok) return sendJson(res, 404, { error: 'Program tidak ditemukan' })
        sendJson(res, 200, { deleted: true })
        return
      }
    }

    // --- SCHEDULES API ---
    if (req.method === 'GET' && pathname === '/api/schedules') {
      sendJson(res, 200, { data: getAllSchedules() })
      return
    }

    if (req.method === 'POST' && pathname === '/api/schedules') {
      if (!requireAdmin(req, res)) return
      const body = await readBody(req)
      if (!body.time || !body.className) {
        sendJson(res, 400, { error: 'Jam dan nama kelas wajib diisi' })
        return
      }
      const created = createSchedule(body)
      sendJson(res, 201, { data: created })
      return
    }

    const schedIdMatch = pathname.match(/^\/api\/schedules\/(\d+)$/)
    if (schedIdMatch) {
      const id = Number(schedIdMatch[1])
      if (req.method === 'PUT') {
        if (!requireAdmin(req, res)) return
        const body = await readBody(req)
        const updated = updateSchedule(id, body)
        if (!updated) return sendJson(res, 404, { error: 'Jadwal tidak ditemukan' })
        sendJson(res, 200, { data: updated })
        return
      }
      if (req.method === 'DELETE') {
        if (!requireAdmin(req, res)) return
        const ok = deleteSchedule(id)
        if (!ok) return sendJson(res, 404, { error: 'Jadwal tidak ditemukan' })
        sendJson(res, 200, { deleted: true })
        return
      }
    }

    // --- STUDENTS API ---
    if (req.method === 'GET' && pathname === '/api/students') {
      sendJson(res, 200, { data: getAllStudents() })
      return
    }

    if (req.method === 'POST' && pathname === '/api/students') {
      if (!requireAdmin(req, res)) return
      const body = await readBody(req)
      if (!body.name || !body.phone) {
        sendJson(res, 400, { error: 'Nama dan nomor telepon/WhatsApp siswa wajib diisi' })
        return
      }
      const created = createStudent(body)
      sendJson(res, 201, { data: created })
      return
    }

    const studentIdMatch = pathname.match(/^\/api\/students\/(\d+)$/)
    if (studentIdMatch) {
      const id = Number(studentIdMatch[1])
      if (req.method === 'PUT') {
        if (!requireAdmin(req, res)) return
        const body = await readBody(req)
        const updated = updateStudent(id, body)
        if (!updated) return sendJson(res, 404, { error: 'Data siswa tidak ditemukan' })
        sendJson(res, 200, { data: updated })
        return
      }
      if (req.method === 'DELETE') {
        if (!requireAdmin(req, res)) return
        const ok = deleteStudent(id)
        if (!ok) return sendJson(res, 404, { error: 'Data siswa tidak ditemukan' })
        sendJson(res, 200, { deleted: true })
        return
      }
    }

    // --- TUTORS API ---
    if (req.method === 'GET' && pathname === '/api/tutors') {
      sendJson(res, 200, { data: getAllTutors() })
      return
    }

    if (req.method === 'POST' && pathname === '/api/tutors') {
      if (!requireAdmin(req, res)) return
      const body = await readBody(req)
      if (!body.name || !body.phone) {
        sendJson(res, 400, { error: 'Nama dan nomor telepon/WhatsApp pengajar wajib diisi' })
        return
      }
      const created = createTutor(body)
      sendJson(res, 201, { data: created })
      return
    }

    const tutorIdMatch = pathname.match(/^\/api\/tutors\/(\d+)$/)
    if (tutorIdMatch) {
      const id = Number(tutorIdMatch[1])
      if (req.method === 'PUT') {
        if (!requireAdmin(req, res)) return
        const body = await readBody(req)
        const updated = updateTutor(id, body)
        if (!updated) return sendJson(res, 404, { error: 'Data pengajar tidak ditemukan' })
        sendJson(res, 200, { data: updated })
        return
      }
      if (req.method === 'DELETE') {
        if (!requireAdmin(req, res)) return
        const ok = deleteTutor(id)
        if (!ok) return sendJson(res, 404, { error: 'Data pengajar tidak ditemukan' })
        sendJson(res, 200, { deleted: true })
        return
      }
    }

    // --- RESET ---
    if (req.method === 'POST' && pathname === '/api/reset') {
      if (!requireAdmin(req, res)) return
      const resetData = resetAllToDefaults()
      sendJson(res, 200, { data: resetData })
      return
    }

    if (pathname.startsWith('/api/')) {
      sendJson(res, 404, { error: 'Endpoint API tidak ditemukan' })
      return
    }

    serveStatic(pathname, res)
  } catch (err) {
    sendJson(res, 500, { error: err.message || 'Terjadi kesalahan server' })
  }
})

const HOST = process.env.HOST || '0.0.0.0'
server.listen(PORT, HOST, () => {
  console.log(`Wordish SQLite API server running at http://${HOST}:${PORT}`)
  console.log(`Database file: ${DB_PATH}`)
})
