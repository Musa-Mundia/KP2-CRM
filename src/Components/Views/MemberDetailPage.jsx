import { useState, useEffect } from 'react'
import { useMembers } from '../../data/useMembers'
import { useUser } from '../../data/useUser'
import { DEPARTMENTS, MEMBER_CATEGORIES, CATEGORY_STYLES } from '../../data/constants'
import { timeAgo } from '../../data/dateUtils'
import * as api from '../../data/api'
import ConcernForm from './ConcernForm'
import ConcernsPanel from './ConcernsPanel'

const NOTE_TYPE_STYLES = {
    note: 'bg-blue-50 text-blue-600 border-blue-200',
    action: 'bg-amber-50 text-amber-600 border-amber-200',
    status_change: 'bg-green-50 text-green-600 border-green-200',
    concern: 'bg-red-50 text-red-600 border-red-200',
}

function MemberDetailPage({ member, onBack, onMemberUpdated, readOnly = false }) {
    const { updateMember, deleteMember } = useMembers()
    const { user, permissions } = useUser()

    const canDelete = permissions?.canManageMembers === true

    const [editMode, setEditMode] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const [deleting, setDeleting] = useState(false)
    const [deleteError, setDeleteError] = useState('')
    const [form, setForm] = useState({
        name: member.name,
        phone: member.phone,
        email: member.email || '',
        category: member.category || 'normal',
        memberType: member.memberType,
        status: member.status,
        departments: [...(member.departments || [])],
    })
    const [saving, setSaving] = useState(false)

    // Notes
    const [notes, setNotes] = useState([])
    const [loadingNotes, setLoadingNotes] = useState(true)
    const [showNoteInput, setShowNoteInput] = useState(false)
    const [noteContent, setNoteContent] = useState('')
    const [noteType, setNoteType] = useState('note')
    const [savingNote, setSavingNote] = useState(false)
    const [showConcernForm, setShowConcernForm] = useState(false)

    useEffect(() => {
        let cancelled = false
        async function loadNotes() {
            try {
                const data = await api.fetchMemberNotes(member.id)
                if (!cancelled) setNotes(data)
            } catch (err) {
                console.warn('Failed to load notes:', err)
            } finally {
                if (!cancelled) setLoadingNotes(false)
            }
        }
        loadNotes()
        return () => { cancelled = true }
    }, [member.id])

    const catMeta = MEMBER_CATEGORIES.find(c => c.value === (form.category || 'normal'))
    const catStyle = CATEGORY_STYLES[catMeta?.color || 'blue']

    async function handleSave() {
        setSaving(true)
        try {
            await updateMember(member.id, {
                name: form.name,
                phone: form.phone,
                email: form.email,
                category: form.category,
                memberType: form.memberType,
                status: form.status,
                departments: form.departments,
            })
            setEditMode(false)
            if (onMemberUpdated) onMemberUpdated()
        } catch (err) {
            console.error('Failed to update member:', err)
        } finally {
            setSaving(false)
        }
    }

    function handleCancel() {
        setForm({
            name: member.name,
            phone: member.phone,
            email: member.email || '',
            category: member.category || 'normal',
            memberType: member.memberType,
            status: member.status,
            departments: [...(member.departments || [])],
        })
        setEditMode(false)
    }

    async function handleDelete() {
        setDeleting(true)
        setDeleteError('')
        try {
            // Pass the acting user so the deletion is attributed in the audit log (S4).
            await deleteMember(member.id, {
                _performedBy: user?.name,
                _performedByRole: user?.role,
            })
            if (onBack) onBack()
        } catch (err) {
            // deleteMember now rethrows on failure, so a failed delete shows an
            // error and keeps the member on screen instead of silently "working" (B1).
            console.error('Failed to delete member:', err)
            setDeleteError('Could not delete this member. Please try again.')
            setDeleting(false)
        }
    }

    function toggleDepartment(dept) {
        setForm(prev => {
            const has = prev.departments.includes(dept)
            const next = has ? prev.departments.filter(d => d !== dept) : [...prev.departments, dept]
            return {
                ...prev,
                departments: next,
                memberType: next.length > 0 ? 'Serving' : prev.memberType,
            }
        })
    }

    async function handleAddNote() {
        if (!noteContent.trim()) return
        setSavingNote(true)
        try {
            const saved = await api.addMemberNote(member.id, {
                content: noteContent.trim(),
                type: noteType,
                createdBy: user?.name || '',
            })
            setNotes(prev => [saved, ...prev])
            setNoteContent('')
            setNoteType('note')
            setShowNoteInput(false)
        } catch (err) {
            console.error('Failed to add note:', err)
        } finally {
            setSavingNote(false)
        }
    }

    return (
        <div className="space-y-6">
            {/* ── Back button ── */}
            <button
                onClick={onBack}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-blue-600 transition-colors"
            >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                Back to list
            </button>

            {/* ── Header Card ── */}
            <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex items-start gap-4">
                        {/* Avatar */}
                        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-bold text-white ${
                            form.memberType === 'Serving' ? 'bg-blue-500' : 'bg-gray-400'
                        }`}>
                            {(form.name || '?').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
                        </div>

                        <div className="space-y-1.5">
                            {editMode ? (
                                <input
                                    type="text"
                                    value={form.name}
                                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                    className="text-xl font-semibold text-blue-900 border-b-2 border-blue-300 bg-transparent focus:outline-none"
                                />
                            ) : (
                                <h2 className="text-xl font-semibold text-blue-900">{form.name}</h2>
                            )}

                            <div className="flex items-center gap-2 flex-wrap">
                                {editMode ? (
                                    <>
                                        <input
                                            type="tel"
                                            value={form.phone}
                                            onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                                            placeholder="Phone"
                                            className="rounded-lg border border-gray-300 px-2 py-1 text-sm w-36 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                        />
                                        <input
                                            type="email"
                                            value={form.email}
                                            onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                                            placeholder="Email"
                                            className="rounded-lg border border-gray-300 px-2 py-1 text-sm w-48 focus:outline-none focus:ring-1 focus:ring-blue-400"
                                        />
                                    </>
                                ) : (
                                    <>
                                        {form.phone && <span className="text-sm text-gray-500">{form.phone}</span>}
                                        {form.email && <span className="text-sm text-gray-400">· {form.email}</span>}
                                    </>
                                )}
                            </div>

                            {/* Badges */}
                            <div className="flex items-center gap-2 flex-wrap">
                                <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-medium border ${
                                    form.memberType === 'Serving'
                                        ? 'bg-blue-50 text-blue-600 border-blue-200'
                                        : 'bg-gray-50 text-gray-600 border-gray-200'
                                }`}>
                                    {form.memberType}
                                </span>
                                <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-medium border ${
                                    form.status === 'Active'
                                        ? 'bg-green-50 text-green-600 border-green-200'
                                        : 'bg-red-50 text-red-500 border-red-200'
                                }`}>
                                    {form.status}
                                </span>
                                <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-medium border ${catStyle?.badge || ''}`}>
                                    {catMeta?.label || 'Normal'}
                                </span>
                            </div>

                            {/* Department chips */}
                            {form.departments.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mt-1">
                                    {form.departments.map(d => (
                                        <span key={d} className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs text-blue-600 border border-blue-100">
                                            {d}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Edit / Save / Delete buttons */}
                    {!readOnly && (
                        <div className="flex gap-2 shrink-0">
                            {editMode ? (
                                <>
                                    <button
                                        onClick={handleCancel}
                                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSave}
                                        disabled={saving}
                                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                                    >
                                        {saving ? 'Saving...' : 'Save'}
                                    </button>
                                </>
                            ) : (
                                <>
                                    {canDelete && !showDeleteConfirm && (
                                        <button
                                            onClick={() => setShowDeleteConfirm(true)}
                                            className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
                                        >
                                            Delete
                                        </button>
                                    )}
                                    <button
                                        onClick={() => setEditMode(true)}
                                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors flex items-center gap-1.5"
                                    >
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                        </svg>
                                        Edit
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* ── Delete confirmation ── */}
            {showDeleteConfirm && (
                <div className="rounded-xl border border-red-200 bg-red-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-sm font-semibold text-red-700">Delete {member.name}?</p>
                        <p className="text-xs text-red-500 mt-0.5">This action cannot be undone. All associated notes will be removed.</p>
                        {deleteError && (
                            <p className="text-xs font-semibold text-red-700 mt-2">{deleteError}</p>
                        )}
                    </div>
                    <div className="flex gap-2 shrink-0">
                        <button
                            onClick={() => setShowDeleteConfirm(false)}
                            disabled={deleting}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-white transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleDelete}
                            disabled={deleting}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
                        >
                            {deleting ? 'Deleting...' : 'Yes, Delete'}
                        </button>
                    </div>
                </div>
            )}

            {/* ── Actions Card (edit mode only) ── */}
            {editMode && !readOnly && (
                <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6 space-y-5">
                    <h3 className="text-sm font-semibold text-gray-900">Member Settings</h3>

                    {/* Status */}
                    <div className="flex items-center gap-3">
                        <label className="text-sm text-gray-600 w-28 shrink-0">Status</label>
                        <select
                            value={form.status}
                            onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>

                    {/* Member Type */}
                    <div className="flex items-center gap-3">
                        <label className="text-sm text-gray-600 w-28 shrink-0">Member Type</label>
                        <select
                            value={form.memberType}
                            onChange={e => setForm(f => ({
                                ...f,
                                memberType: e.target.value,
                                departments: e.target.value === 'Congregation' ? [] : f.departments,
                            }))}
                            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            <option value="Congregation">Congregation</option>
                            <option value="Serving">Serving</option>
                        </select>
                    </div>

                    {/* Category */}
                    <div className="flex items-center gap-3">
                        <label className="text-sm text-gray-600 w-28 shrink-0">Category</label>
                        <select
                            value={form.category}
                            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                            className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            {MEMBER_CATEGORIES.map(c => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Departments */}
                    {form.memberType === 'Serving' && (
                        <div>
                            <label className="text-sm text-gray-600 mb-2 block">Departments</label>
                            <div className="flex flex-wrap gap-2">
                                {DEPARTMENTS.map(dept => {
                                    const active = form.departments.includes(dept)
                                    return (
                                        <button
                                            key={dept}
                                            type="button"
                                            onClick={() => toggleDepartment(dept)}
                                            className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors ${
                                                active
                                                    ? 'bg-blue-600 text-white border-blue-600'
                                                    : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'
                                            }`}
                                        >
                                            {dept}
                                        </button>
                                    )
                                })}
                            </div>
                            {form.departments.length === 0 && form.memberType === 'Serving' && (
                                <p className="text-xs text-amber-600 mt-2">Serving members should have at least one department.</p>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* ── Flag Concern Button ── */}
            {permissions?.canCreateConcerns && (
                <button
                    className="rounded-lg border border-red-300 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-700 hover:bg-red-100 transition-colors"
                    onClick={() => setShowConcernForm(true)}
                >
                    Flag Concern
                </button>
            )}

            {showConcernForm && (
                <ConcernForm
                    member={member}
                    onClose={() => setShowConcernForm(false)}
                />
            )}

            {/* ── Concerns for this member (leaders+ only) ── */}
            {(permissions?.canViewConcerns === true || permissions?.canViewConcerns === 'department') && (
                <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
                    <h3 className="text-sm font-semibold text-gray-900 mb-4">Concerns</h3>
                    <ConcernsPanel memberId={member.id} />
                </div>
            )}

            {/* ── Notes Card ── */}
            <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-900">
                        Notes
                        {notes.length > 0 && <span className="text-gray-400 font-normal ml-1">({notes.length})</span>}
                    </h3>
                    {!showNoteInput && (
                        <button
                            onClick={() => setShowNoteInput(true)}
                            className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-100 border border-blue-200 transition-colors"
                        >
                            + Add Note
                        </button>
                    )}
                </div>

                {/* Inline note form */}
                {showNoteInput && (
                    <div className="mb-4 rounded-lg border border-gray-200 p-3 space-y-2 bg-gray-50">
                        <textarea
                            value={noteContent}
                            onChange={e => setNoteContent(e.target.value)}
                            placeholder="Write a note..."
                            rows={3}
                            autoFocus
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                        />
                        <div className="flex items-center justify-between gap-2">
                            <select
                                value={noteType}
                                onChange={e => setNoteType(e.target.value)}
                                className="rounded-lg border border-gray-300 px-2 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-400"
                            >
                                <option value="note">Note</option>
                                <option value="action">Action</option>
                                <option value="status_change">Status Change</option>
                            </select>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => { setShowNoteInput(false); setNoteContent(''); setNoteType('note') }}
                                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAddNote}
                                    disabled={!noteContent.trim() || savingNote}
                                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-50 transition-colors"
                                >
                                    {savingNote ? 'Saving...' : 'Save Note'}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Notes list */}
                {loadingNotes ? (
                    <div className="text-center text-gray-400 py-8 text-sm">Loading notes...</div>
                ) : notes.length === 0 ? (
                    <div className="text-center text-gray-400 py-8 text-sm">No notes yet.</div>
                ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                        {[...notes].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).map((note, idx) => (
                            <div key={note._id || idx} className="flex gap-3 rounded-lg border border-gray-100 p-3 bg-gray-50">
                                <div className={`w-1 shrink-0 rounded-full ${
                                    note.type === 'action' ? 'bg-amber-400' :
                                    note.type === 'status_change' ? 'bg-green-400' :
                                    note.type === 'concern' ? 'bg-red-400' : 'bg-blue-400'
                                }`} />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium border ${NOTE_TYPE_STYLES[note.type] || NOTE_TYPE_STYLES.note}`}>
                                            {note.type}
                                        </span>
                                        {note.createdBy && (
                                            <span className="text-[10px] text-gray-400">{note.createdBy}</span>
                                        )}
                                        <span className="text-[10px] text-gray-400">{timeAgo(note.createdAt)}</span>
                                    </div>
                                    <p className="text-sm text-gray-700 mt-1 whitespace-pre-wrap">{note.content}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default MemberDetailPage
