import { useState, useEffect } from 'react'
import { useUser } from '../../data/useUser'
import searchIcon from '../../assets/search-loading-svgrepo-com.svg'

const STATUSES = ['following up', 'connected', 'inactive']

const STATUS_STYLES = {
    'following up': 'bg-yellow-50 text-yellow-700 border border-yellow-200',
    connected: 'bg-green-50 text-green-600 border border-green-200',
    inactive: 'bg-red-50 text-red-500 border border-red-200',
}

function getStorageKey(userName) {
    return `personalTracker_${userName}`
}

function loadTracker(userName) {
    try {
        const raw = localStorage.getItem(getStorageKey(userName))
        return raw ? JSON.parse(raw) : []
    } catch { return [] }
}

function saveTracker(userName, data) {
    localStorage.setItem(getStorageKey(userName), JSON.stringify(data))
}

function PersonalSoulTracker() {
    const { user } = useUser()
    const userName = user?.name || 'unknown'

    const [souls, setSouls] = useState(() => loadTracker(userName))
    const [search, setSearch] = useState('')
    const [showForm, setShowForm] = useState(false)
    const [editingId, setEditingId] = useState(null)
    const [form, setForm] = useState({ name: '', phone: '', notes: '', status: 'following up' })

    useEffect(() => { saveTracker(userName, souls) }, [userName, souls])

    function resetForm() {
        setForm({ name: '', phone: '', notes: '', status: 'following up' })
        setEditingId(null)
        setShowForm(false)
    }

    function handleSubmit(e) {
        e.preventDefault()
        if (!form.name.trim()) return

        if (editingId) {
            setSouls(prev => prev.map(s => s.id === editingId ? { ...s, ...form } : s))
        } else {
            setSouls(prev => [...prev, { ...form, id: crypto.randomUUID(), addedAt: new Date().toISOString() }])
        }
        resetForm()
    }

    function startEdit(soul) {
        setForm({ name: soul.name, phone: soul.phone, notes: soul.notes, status: soul.status })
        setEditingId(soul.id)
        setShowForm(true)
    }

    function handleDelete(id) {
        setSouls(prev => prev.filter(s => s.id !== id))
    }

    const filtered = souls.filter(s =>
        !search.trim() || s.name.toLowerCase().includes(search.toLowerCase())
    )

    const countByStatus = STATUSES.reduce((acc, st) => {
        acc[st] = souls.filter(s => s.status === st).length
        return acc
    }, {})

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl md:text-2xl font-semibold text-blue-900">Personal Soul Tracker</h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        Track people you're personally following up on.
                    </p>
                </div>
                <button
                    onClick={() => { resetForm(); setShowForm(true) }}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors w-full sm:w-auto"
                >
                    + Add Person
                </button>
            </div>

            {/* Quick stats */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {STATUSES.map(st => (
                    <div key={st} className="rounded-xl bg-white p-4 shadow-sm border border-gray-200">
                        <p className="text-xs text-gray-500 capitalize">{st}</p>
                        <p className="text-2xl font-bold text-gray-800">{countByStatus[st]}</p>
                    </div>
                ))}
            </div>

            {/* Add/Edit form */}
            {showForm && (
                <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-6">
                    <h3 className="text-base font-semibold text-gray-800 mb-4">
                        {editingId ? 'Edit Person' : 'Add Person'}
                    </h3>
                    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <input
                            type="text"
                            placeholder="Name *"
                            value={form.name}
                            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                            required
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                        />
                        <input
                            type="text"
                            placeholder="Phone"
                            value={form.phone}
                            onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                        />
                        <select
                            value={form.status}
                            onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                        >
                            {STATUSES.map(st => (
                                <option key={st} value={st} className="capitalize">{st}</option>
                            ))}
                        </select>
                        <input
                            type="text"
                            placeholder="Notes"
                            value={form.notes}
                            onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                            className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm text-gray-800 focus:border-blue-500 focus:outline-none"
                        />
                        <div className="flex gap-2 md:col-span-2">
                            <button
                                type="submit"
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                            >
                                {editingId ? 'Save Changes' : 'Add'}
                            </button>
                            <button
                                type="button"
                                onClick={resetForm}
                                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Table */}
            <div className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 border-b border-gray-200">
                    <h3 className="text-base font-semibold text-gray-800">
                        People
                        <span className="ml-2 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600 border border-blue-100">
                            {souls.length}
                        </span>
                    </h3>
                    <div className="relative">
                        <img src={searchIcon} alt="" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60" />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            className="w-full sm:w-48 rounded-lg border border-gray-200 py-1.5 pl-10 pr-3 text-sm text-gray-600 focus:border-blue-500 focus:outline-none"
                        />
                    </div>
                </div>

                {filtered.length === 0 ? (
                    <div className="px-6 py-12 text-center">
                        <p className="text-sm font-medium text-gray-500">
                            {souls.length === 0 ? 'No people tracked yet. Click "+ Add Person" to start.' : 'No results match your search.'}
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">
                                    <th className="px-4 md:px-6 py-3 font-medium">Name</th>
                                    <th className="hidden md:table-cell px-6 py-3 font-medium">Phone</th>
                                    <th className="px-4 md:px-6 py-3 font-medium">Status</th>
                                    <th className="hidden md:table-cell px-6 py-3 font-medium">Notes</th>
                                    <th className="px-4 md:px-6 py-3 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((s, idx) => (
                                    <tr key={s.id} className={`border-b border-gray-100 ${idx % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}>
                                        <td className="px-4 md:px-6 py-3 font-medium text-gray-800">{s.name}</td>
                                        <td className="hidden md:table-cell px-6 py-3 text-gray-600">{s.phone || '—'}</td>
                                        <td className="px-4 md:px-6 py-3">
                                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium capitalize ${STATUS_STYLES[s.status]}`}>
                                                {s.status}
                                            </span>
                                        </td>
                                        <td className="hidden md:table-cell px-6 py-3 text-gray-600 max-w-xs truncate">{s.notes || '—'}</td>
                                        <td className="px-4 md:px-6 py-3">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => startEdit(s)}
                                                    className="text-xs font-medium text-blue-600 hover:text-blue-800"
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(s.id)}
                                                    className="text-xs font-medium text-red-500 hover:text-red-700"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}

export default PersonalSoulTracker
