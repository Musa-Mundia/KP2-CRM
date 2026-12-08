const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

function normalizeId(doc) {
    if (!doc) return doc
    if (doc._id && !doc.id) {
        const { _id, ...rest } = doc
        return { id: _id, ...rest }
    }
    return doc
}

async function request(path, options = {}) {
    const url = `${BASE_URL}${path}`
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...options.headers },
        ...options,
    })
    if (!res.ok) {
        const body = await res.text().catch(() => '')
        throw new Error(`API ${options.method || 'GET'} ${path} failed (${res.status}): ${body}`)
    }
    if (res.status === 204) return null
    const data = await res.json()
    return data
}

function normalizeList(data) {
    return Array.isArray(data) ? data.map(normalizeId) : []
}

// ── Members ──────────────────────────────────────────────────────

export async function fetchMembers() {
    const data = await request('/members')
    return normalizeList(data)
}

export async function createMember(member) {
    const data = await request('/members', { method: 'POST', body: JSON.stringify(member) })
    return normalizeId(data)
}

export async function updateMember(id, updates) {
    const data = await request(`/members/${id}`, { method: 'PUT', body: JSON.stringify(updates) })
    return normalizeId(data)
}

export async function deleteMember(id, actor = {}) {
    // Pass the acting user through to the server so the AuditLog records WHO
    // performed the deletion (finding S4) instead of 'System'. The DELETE route
    // reads these from the query string (Server/Routes/members.js).
    const params = new URLSearchParams()
    if (actor._performedBy) params.set('_performedBy', actor._performedBy)
    if (actor._performedByRole) params.set('_performedByRole', actor._performedByRole)
    const qs = params.toString()
    await request(`/members/${id}${qs ? `?${qs}` : ''}`, { method: 'DELETE' })
}

// ── Member Notes ────────────────────────────────────────────────

export async function fetchMemberNotes(memberId) {
    const data = await request(`/members/${memberId}/notes`)
    return Array.isArray(data) ? data : []
}

export async function addMemberNote(memberId, note) {
    return await request(`/members/${memberId}/notes`, {
        method: 'POST',
        body: JSON.stringify(note),
    })
}

// ── Attendance ───────────────────────────────────────────────────

export async function fetchAttendance(params = {}) {
    const qs = new URLSearchParams(params).toString()
    const data = await request(`/attendance${qs ? `?${qs}` : ''}`)
    return normalizeList(data)
}

export async function upsertAttendance(record) {
    const data = await request('/attendance', { method: 'POST', body: JSON.stringify(record) })
    return normalizeId(data)
}

export async function toggleAttendance(record) {
    const data = await request('/attendance/toggle', { method: 'POST', body: JSON.stringify(record) })
    return normalizeId(data)
}

// ── Messages ─────────────────────────────────────────────────────

export async function fetchMessages(params = {}) {
    const qs = new URLSearchParams(params).toString()
    const data = await request(`/messages${qs ? `?${qs}` : ''}`)
    return normalizeList(data)
}

export async function fetchSystemLogs(reveal = false) {
    const qs = reveal ? '?reveal=true' : ''
    const data = await request(`/messages/system-logs${qs}`)
    return normalizeList(data)
}

export async function createMessage(message) {
    const data = await request('/messages', { method: 'POST', body: JSON.stringify(message) })
    return normalizeId(data)
}

export async function resolveMessage(id, resolvedBy) {
    const data = await request(`/messages/${id}/resolve`, {
        method: 'PUT',
        body: JSON.stringify({ resolvedBy }),
    })
    return normalizeId(data)
}

export async function deleteMessage(id) {
    await request(`/messages/${id}`, { method: 'DELETE' })
}

export async function deleteMessages(ids) {
    await request('/messages', { method: 'DELETE', body: JSON.stringify({ ids }) })
}

// ── Registers ────────────────────────────────────────────────────

export async function fetchRegisters() {
    const data = await request('/registers')
    return normalizeList(data)
}

export async function createRegister(register) {
    const data = await request('/registers', { method: 'POST', body: JSON.stringify(register) })
    return normalizeId(data)
}

export async function updateRegister(id, updates) {
    const data = await request(`/registers/${id}`, { method: 'PUT', body: JSON.stringify(updates) })
    return normalizeId(data)
}

export async function deleteRegister(id) {
    await request(`/registers/${id}`, { method: 'DELETE' })
}

// ── Department Roles ────────────────────────────────────────────

export async function fetchDepartmentRoles() {
    const data = await request('/department-roles')
    return normalizeList(data)
}

export async function updateDepartmentRole(department, updates) {
    const data = await request(`/department-roles/${encodeURIComponent(department)}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
    })
    return normalizeId(data)
}

// ── Health ───────────────────────────────────────────────────────

export async function checkHealth() {
    const data = await request('/health')
    return data
}

// ── Souls ────────────────────────────────────────────────────────

export async function fetchJourneyStats(department = null) {
    const qs = department ? `?department=${encodeURIComponent(department)}` : ''
    const data = await request(`/souls/journey-stats${qs}`)
    return data
}

export async function fetchSoulDetails(soulId) {
    const data = await request(`/souls/${soulId}/details`)
    return {
        ...data,
        soul: normalizeId(data.soul),
        updates: normalizeList(data.updates),
        attendance: {
            ...data.attendance,
            records: normalizeList(data.attendance?.records || []),
        },
    }
}

export async function addSoulUpdate(soulId, update) {
    const data = await request(`/souls/${soulId}/updates`, {
        method: 'POST',
        body: JSON.stringify(update),
    })
    return normalizeId(data)
}

export async function fetchSoulUpdates(soulId, params = {}) {
    const qs = new URLSearchParams(params).toString()
    const data = await request(`/souls/${soulId}/updates${qs ? `?${qs}` : ''}`)
    return normalizeList(data)
}

export async function updateSoulStatus(soulId, statusData) {
    const data = await request(`/souls/${soulId}/status`, {
        method: 'PUT',
        body: JSON.stringify(statusData),
    })
    return normalizeId(data)
}

export async function updateSoulJourney(soulId, journeyData) {
    const data = await request(`/souls/${soulId}/journey`, {
        method: 'PUT',
        body: JSON.stringify(journeyData),
    })
    return normalizeId(data)
}

export async function transferSoul(soulId, transferData) {
    const data = await request(`/souls/${soulId}/transfer`, {
        method: 'POST',
        body: JSON.stringify(transferData),
    })
    return normalizeId(data)
}

export async function toggleTransferHalt(soulId, haltedBy) {
    const data = await request(`/souls/${soulId}/halt-transfer`, {
        method: 'PUT',
        body: JSON.stringify({ haltedBy }),
    })
    return normalizeId(data)
}

// ── Form Integrations ───────────────────────────────────────────

export async function fetchFormIntegrations() {
    const data = await request('/form-integrations')
    return normalizeList(data)
}

export async function createFormIntegration(integration) {
    const data = await request('/form-integrations', {
        method: 'POST',
        body: JSON.stringify(integration),
    })
    return normalizeId(data)
}

export async function deleteFormIntegration(id) {
    await request(`/form-integrations/${id}`, { method: 'DELETE' })
}

// ── Concerns ────────────────────────────────────────────────────

export async function fetchConcerns(params = {}) {
    const qs = new URLSearchParams(params).toString()
    const data = await request(`/concerns${qs ? `?${qs}` : ''}`)
    return normalizeList(data)
}

export async function createConcern(concern) {
    const data = await request('/concerns', { method: 'POST', body: JSON.stringify(concern) })
    return normalizeId(data)
}

export async function updateConcern(id, updates) {
    const data = await request(`/concerns/${id}`, { method: 'PUT', body: JSON.stringify(updates) })
    return normalizeId(data)
}

export async function escalateConcern(id, escalation) {
    const data = await request(`/concerns/${id}/escalate`, { method: 'PUT', body: JSON.stringify(escalation) })
    return normalizeId(data)
}

export async function resolveConcern(id, resolution) {
    const data = await request(`/concerns/${id}/resolve`, { method: 'PUT', body: JSON.stringify(resolution) })
    return normalizeId(data)
}

export async function deleteConcern(id) {
    await request(`/concerns/${id}`, { method: 'DELETE' })
}

// ── Auth ───────────────────────────────────────────────────────

export function getLoginUrl() {
    return `${BASE_URL}/auth/login`
}

export async function authMe() {
    const url = `${BASE_URL}/auth/me`
    const res = await fetch(url, { credentials: 'include' })
    if (!res.ok) return null
    const { user } = await res.json()
    return user
}

export async function fetchNotificationPrefs(name) {
    const data = await request(`/members/prefs?name=${encodeURIComponent(name)}`)
    return data?.notificationPrefs ?? null
}

export async function updateNotificationPrefs(name, prefs) {
    const data = await request('/members/prefs', {
        method: 'PATCH',
        body: JSON.stringify({ name, prefs }),
    })
    return data?.notificationPrefs ?? null
}

export async function devLogin(name, role, department) {
    const url = `${BASE_URL}/auth/dev-login`
    const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, role, department: department || null }),
    })
    if (!res.ok) throw new Error('Dev login failed')
    const { user } = await res.json()
    return user
}

export async function authLogout() {
    const url = `${BASE_URL}/auth/logout`
    const res = await fetch(url, {
        method: 'POST',
        credentials: 'include',
    })
    if (!res.ok) throw new Error('Logout failed')
    return res.json()
}

// ── Site notifications ────────────────────────────────────────────

export async function fetchSiteNotifications(name, role) {
    const params = new URLSearchParams()
    if (name) params.set('name', name)
    if (role) params.set('role', role)
    return request(`/site-notifications?${params}`)
}

export async function markNotificationRead(id) {
    return request(`/site-notifications/${id}/read`, { method: 'PATCH' })
}

export async function markAllNotificationsRead(name, role) {
    return request('/site-notifications/read-all', {
        method: 'PATCH',
        body: JSON.stringify({ name, role }),
    })
}

export async function sendTestAlert() {
    return request('/site-notifications/test-alert', { method: 'POST' })
}
