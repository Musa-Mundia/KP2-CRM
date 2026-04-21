import { useState, useEffect, useMemo } from 'react'
import { fetchSoulDetails, updateSoulStatus, updateSoulJourney, transferSoul, toggleTransferHalt, fetchMembers, updateMember } from '../../data/api'
import { SOUL_STATUSES, SOUL_STATUS_STYLES, JOURNEY_STEPS, STEP_STATUS_STYLES, CONTACT_TYPES } from '../../data/constants'
import { useUser } from '../../data/useUser'
import { getRecentWeeks, fmt } from '../../data/attendanceHelpers'
import AddNoteModal from './AddNoteModal'
import AttendanceChart from '../Attendance/AttendanceChart'

function SoulDetailsPage({ soulId, onClose, onSoulUpdated }) {
    const { user, permissions } = useUser()
    const [details, setDetails] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [showNoteModal, setShowNoteModal] = useState(false)
    const [actionLoading, setActionLoading] = useState(false)
    const [mentors, setMentors] = useState([])
    const [selectedMentorId, setSelectedMentorId] = useState('')
    const [showAddContact, setShowAddContact] = useState(false)
    const [newContact, setNewContact] = useState({ type: 'phone', value: '', label: '' })

    const weeks = useMemo(() => getRecentWeeks(6), [])

    useEffect(() => {
        loadDetails()
    }, [soulId])

    // Load potential mentors (Serving members in the same department)
    useEffect(() => {
        if (!details) return
        const dept = details.soul.departments?.includes('New Believers') ? 'New Believers' : 'Follow Up'
        fetchMembers().then(all => {
            setMentors(all.filter(m => m.memberType === 'Serving' && m.departments?.includes(dept)))
        }).catch(() => {})
    }, [details?.soul?.id])

    async function loadDetails() {
        try {
            setLoading(true)
            setError(null)
            const data = await fetchSoulDetails(soulId)
            setDetails(data)
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    async function handleStatusChange(newStatus) {
        if (!details || actionLoading) return
        try {
            setActionLoading(true)
            await updateSoulStatus(soulId, {
                soulStatus: newStatus,
                mentorId: user?.id,
                mentorName: user?.name,
            })
            await loadDetails()
            onSoulUpdated?.()
        } catch (err) {
            alert('Failed to update status: ' + err.message)
        } finally {
            setActionLoading(false)
        }
    }

    async function handleStepChange(newStep, newStepStatus) {
        if (!details || actionLoading) return
        try {
            setActionLoading(true)
            const update = { mentorId: user?.id, mentorName: user?.name }
            if (newStep !== undefined) update.journeyStep = newStep
            if (newStepStatus !== undefined) update.journeyStepStatus = newStepStatus
            await updateSoulJourney(soulId, update)
            await loadDetails()
            onSoulUpdated?.()
        } catch (err) {
            alert('Failed to update journey: ' + err.message)
        } finally {
            setActionLoading(false)
        }
    }

    async function handleTransfer() {
        if (!details || actionLoading) return
        const soul = details.soul
        const currentDept = soul.departments?.includes('New Believers') ? 'New Believers' : 'Follow Up'
        const targetDept = currentDept === 'New Believers' ? 'Follow Up' : 'New Believers'

        if (!confirm(`Transfer ${soul.name} from ${currentDept} to ${targetDept}?`)) return

        try {
            setActionLoading(true)
            await transferSoul(soulId, {
                targetDepartment: targetDept,
                mentorId: user?.id,
                mentorName: user?.name,
            })
            await loadDetails()
            onSoulUpdated?.()
        } catch (err) {
            alert('Failed to transfer: ' + err.message)
        } finally {
            setActionLoading(false)
        }
    }

    async function handleHaltToggle() {
        if (!details || actionLoading) return
        const newValue = details.transferHalted ? null : 'leader'
        try {
            setActionLoading(true)
            await toggleTransferHalt(soulId, newValue)
            await loadDetails()
        } catch (err) {
            alert('Failed to toggle halt: ' + err.message)
        } finally {
            setActionLoading(false)
        }
    }

    function handleNoteAdded() {
        setShowNoteModal(false)
        loadDetails()
        onSoulUpdated?.()
    }

    async function handleAssignMentor() {
        if (!selectedMentorId || actionLoading) return
        const mentor = mentors.find(m => m.id === selectedMentorId)
        if (!mentor) return
        try {
            setActionLoading(true)
            await updateSoulJourney(soulId, {
                journeyStep: 'mentor_assignment',
                journeyStepStatus: 'in_progress',
                assignedMentor: mentor.name,
                mentorId: mentor.id,
                mentorName: user?.name,
            })
            setSelectedMentorId('')
            await loadDetails()
            onSoulUpdated?.()
        } catch (err) {
            alert('Failed to assign mentor: ' + err.message)
        } finally {
            setActionLoading(false)
        }
    }

    async function handleAddContact() {
        if (!newContact.value.trim() || actionLoading) return
        const updated = [...(details.soul.contactInfo || []), { type: newContact.type, value: newContact.value.trim(), label: newContact.label.trim() }]
        try {
            setActionLoading(true)
            await updateMember(soulId, { contactInfo: updated })
            setNewContact({ type: 'phone', value: '', label: '' })
            setShowAddContact(false)
            await loadDetails()
        } catch (err) {
            alert('Failed to add contact: ' + err.message)
        } finally {
            setActionLoading(false)
        }
    }

    async function handleRemoveContact(index) {
        const updated = (details.soul.contactInfo || []).filter((_, i) => i !== index)
        try {
            setActionLoading(true)
            await updateMember(soulId, { contactInfo: updated })
            await loadDetails()
        } catch (err) {
            alert('Failed to remove contact: ' + err.message)
        } finally {
            setActionLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
                <div className="bg-white rounded-2xl p-8">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-200 border-t-blue-600" />
                </div>
            </div>
        )
    }

    if (error || !details) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={onClose}>
                <div className="bg-white rounded-2xl p-8 text-center" onClick={e => e.stopPropagation()}>
                    <p className="text-red-500 mb-4">{error || 'Failed to load soul details'}</p>
                    <button onClick={onClose} className="text-blue-600 hover:underline">Close</button>
                </div>
            </div>
        )
    }

    const { soul, journey, attendance, updates, canTransfer, transferHalted } = details
    const statusStyle = SOUL_STATUS_STYLES[soul.soulStatus] || {}
    const stepStatusStyle = STEP_STATUS_STYLES[journey.stepStatus] || {}
    const currentStepLabel = JOURNEY_STEPS.find(s => s.value === journey.currentStep)?.label || 'Not Started'
    const dept = soul.departments?.includes('New Believers') ? 'New Believers' : 'Follow Up'

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
            <div
                className="w-full max-w-4xl max-h-[90vh] overflow-hidden bg-white rounded-2xl shadow-xl flex flex-col"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex-shrink-0 border-b border-gray-200 px-6 py-4">
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-xl font-semibold text-blue-900">{soul.name}</h2>
                            <div className="flex flex-wrap items-center gap-2 mt-1">
                                <span className="text-sm text-gray-500">{soul.phone}</span>
                                {(soul.contactInfo || []).filter(c => c.type !== 'phone').map((c, i) => {
                                    const typeLabel = CONTACT_TYPES.find(t => t.value === c.type)?.label || c.type
                                    return (
                                        <span key={i} className="text-sm text-gray-400">
                                            • {typeLabel}: {c.value}
                                        </span>
                                    )
                                })}
                                {/* Fallback for souls that only have the old email field */}
                                {!soul.contactInfo?.length && soul.email && (
                                    <span className="text-sm text-gray-400">• {soul.email}</span>
                                )}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 mt-2">
                                <span className="inline-block rounded-full px-3 py-1 text-xs font-medium bg-purple-50 text-purple-600 border border-purple-200">
                                    {dept}
                                </span>
                                {soul.soulStatus && (
                                    <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium border ${statusStyle.badge}`}>
                                        {SOUL_STATUSES.find(s => s.value === soul.soulStatus)?.label}
                                    </span>
                                )}
                                {soul.mentorName && (
                                    <span className="text-xs text-gray-500">Mentor: {soul.mentorName}</span>
                                )}
                            </div>
                        </div>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
                            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Scrollable body */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* Journey Progress */}
                    <div className="rounded-xl border border-gray-200 p-4">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Journey Progress</h3>
                        <div className="flex flex-wrap gap-2">
                            {JOURNEY_STEPS.map((step, idx) => {
                                const isCompleted = journey.stepsCompleted?.includes(step.value)
                                const isCurrent = journey.currentStep === step.value
                                const isUpcoming = !isCompleted && !isCurrent

                                return (
                                    <button
                                        key={step.value}
                                        onClick={() => handleStepChange(step.value, isCurrent ? undefined : 'in_progress')}
                                        disabled={actionLoading}
                                        className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium border transition-colors
                                            ${isCompleted ? 'bg-green-50 text-green-600 border-green-200' : ''}
                                            ${isCurrent ? 'bg-blue-600 text-white border-blue-600' : ''}
                                            ${isUpcoming ? 'bg-gray-50 text-gray-400 border-gray-200 hover:border-blue-300' : ''}
                                        `}
                                    >
                                        {isCompleted && <span>✓</span>}
                                        {isCurrent && <span>●</span>}
                                        {isUpcoming && <span>○</span>}
                                        {step.label}
                                    </button>
                                )
                            })}
                        </div>
                        {journey.currentStep && (
                            <div className="mt-3 flex items-center gap-2">
                                <span className="text-xs text-gray-500">Current step status:</span>
                                <select
                                    value={journey.stepStatus}
                                    onChange={e => handleStepChange(undefined, e.target.value)}
                                    disabled={actionLoading}
                                    className="text-xs rounded-lg border border-gray-300 px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-400"
                                >
                                    <option value="not_started">Not Started</option>
                                    <option value="pending">Pending</option>
                                    <option value="in_progress">In Progress</option>
                                    <option value="completed">Completed</option>
                                </select>
                            </div>
                        )}
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 text-center">
                            <p className="text-2xl font-bold text-blue-600">{attendance.rate}%</p>
                            <p className="text-xs text-blue-500">Attendance Rate</p>
                        </div>
                        <div className="rounded-xl bg-green-50 border border-green-100 p-4 text-center">
                            <p className="text-2xl font-bold text-green-600">{journey.stepsCompleted?.length || 0}</p>
                            <p className="text-xs text-green-500">Steps Completed</p>
                        </div>
                        <div className="rounded-xl bg-purple-50 border border-purple-100 p-4 text-center">
                            <p className="text-2xl font-bold text-purple-600">{updates.length}</p>
                            <p className="text-xs text-purple-500">Total Updates</p>
                        </div>
                    </div>

                    {/* Contact Information */}
                    <div className="rounded-xl border border-gray-200 p-4">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-semibold text-gray-700">Contact Information</h3>
                            <button
                                onClick={() => setShowAddContact(true)}
                                className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
                            >
                                + Add Contact
                            </button>
                        </div>

                        {(soul.contactInfo || []).length === 0 && !soul.email ? (
                            <p className="text-sm text-gray-400">No contact information added yet</p>
                        ) : (
                            <div className="space-y-2">
                                {(soul.contactInfo || []).map((c, i) => {
                                    const typeInfo = CONTACT_TYPES.find(t => t.value === c.type)
                                    return (
                                        <div key={i} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                                            <div className="flex items-center gap-2">
                                                <span className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                                                    {typeInfo?.label || c.type}
                                                </span>
                                                <span className="text-sm text-gray-700">{c.value}</span>
                                                {c.label && <span className="text-xs text-gray-400">({c.label})</span>}
                                            </div>
                                            <button
                                                onClick={() => handleRemoveContact(i)}
                                                disabled={actionLoading}
                                                className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
                                            >
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    )
                                })}
                                {/* Fallback: show old email field if no contactInfo entries */}
                                {!soul.contactInfo?.length && soul.email && (
                                    <div className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2">
                                        <span className="inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">Email</span>
                                        <span className="text-sm text-gray-700">{soul.email}</span>
                                        <span className="text-xs text-gray-400">(legacy)</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {showAddContact && (
                            <div className="mt-3 flex flex-wrap items-end gap-2 rounded-lg border border-blue-200 bg-blue-50/50 p-3">
                                <div>
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Type</label>
                                    <select
                                        value={newContact.type}
                                        onChange={e => setNewContact(prev => ({ ...prev, type: e.target.value }))}
                                        className="rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    >
                                        {CONTACT_TYPES.map(t => (
                                            <option key={t.value} value={t.value}>{t.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex-1 min-w-[140px]">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Value</label>
                                    <input
                                        type="text"
                                        value={newContact.value}
                                        onChange={e => setNewContact(prev => ({ ...prev, value: e.target.value }))}
                                        placeholder={newContact.type === 'phone' ? '+44 7911 123456' : newContact.type === 'instagram' ? '@handle' : 'Contact detail'}
                                        className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                </div>
                                <div className="min-w-[100px]">
                                    <label className="block text-xs font-medium text-gray-500 mb-1">Label (optional)</label>
                                    <input
                                        type="text"
                                        value={newContact.label}
                                        onChange={e => setNewContact(prev => ({ ...prev, label: e.target.value }))}
                                        placeholder="e.g. Personal"
                                        className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    />
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={handleAddContact}
                                        disabled={!newContact.value.trim() || actionLoading}
                                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
                                    >
                                        Save
                                    </button>
                                    <button
                                        onClick={() => { setShowAddContact(false); setNewContact({ type: 'phone', value: '', label: '' }) }}
                                        className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Attendance Chart */}
                    <div className="rounded-xl border border-gray-200 p-4">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Attendance (Last 6 Weeks)</h3>
                        {attendance.records.length > 0 ? (
                            <AttendanceChart members={[soul]} records={attendance.records} weeks={weeks} />
                        ) : (
                            <p className="text-sm text-gray-400">No attendance records found</p>
                        )}
                    </div>

                    {/* Actions */}
                    <div className="rounded-xl border border-gray-200 p-4">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Actions</h3>
                        <div className="flex flex-wrap gap-2">
                            {/* Mentor assignment */}
                            {mentors.length > 0 && (
                                <div className="flex items-center gap-2">
                                    <select
                                        value={selectedMentorId}
                                        onChange={e => setSelectedMentorId(e.target.value)}
                                        disabled={actionLoading}
                                        className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    >
                                        <option value="">Assign Mentor...</option>
                                        {mentors.map(m => (
                                            <option key={m.id} value={m.id}>{m.name}</option>
                                        ))}
                                    </select>
                                    {selectedMentorId && (
                                        <button
                                            onClick={handleAssignMentor}
                                            disabled={actionLoading}
                                            className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
                                        >
                                            Assign
                                        </button>
                                    )}
                                </div>
                            )}
                            {/* Status change */}
                            <select
                                value={soul.soulStatus || ''}
                                onChange={e => handleStatusChange(e.target.value)}
                                disabled={actionLoading}
                                className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                            >
                                <option value="">Set Status...</option>
                                {SOUL_STATUSES.map(s => (
                                    <option key={s.value} value={s.value}>{s.label}</option>
                                ))}
                            </select>

                            {/* Transfer */}
                            {canTransfer && (
                                <button
                                    onClick={handleTransfer}
                                    disabled={actionLoading}
                                    className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-700 hover:bg-amber-100 transition-colors disabled:opacity-50"
                                >
                                    Transfer to {dept === 'New Believers' ? 'Follow Up' : 'New Believers'}
                                </button>
                            )}

                            {/* Halt auto-transfer */}
                            <button
                                onClick={handleHaltToggle}
                                disabled={actionLoading}
                                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50
                                    ${transferHalted
                                        ? 'border-green-300 bg-green-50 text-green-700 hover:bg-green-100'
                                        : 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100'
                                    }`}
                            >
                                {transferHalted ? 'Resume Auto-Transfer' : 'Halt Auto-Transfer'}
                            </button>
                        </div>
                        {transferHalted && (
                            <p className="mt-2 text-xs text-amber-600">Auto-transfer is paused for this soul</p>
                        )}
                    </div>

                    {/* Notes & Updates */}
                    <div className="rounded-xl border border-gray-200 p-4">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-semibold text-gray-700">Notes & Updates</h3>
                            <button
                                onClick={() => setShowNoteModal(true)}
                                className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
                            >
                                + Add Note
                            </button>
                        </div>

                        {updates.length === 0 ? (
                            <p className="text-sm text-gray-400">No updates yet</p>
                        ) : (
                            <div className="space-y-3 max-h-64 overflow-y-auto">
                                {updates.map(upd => (
                                    <div key={upd.id} className="border-l-2 border-blue-200 pl-3 py-1">
                                        <div className="flex items-center gap-2 text-xs text-gray-400">
                                            <span className={`inline-block rounded-full px-2 py-0.5 font-medium border
                                                ${upd.type === 'note' ? 'bg-gray-50 text-gray-600 border-gray-200' : ''}
                                                ${upd.type === 'action' ? 'bg-amber-50 text-amber-600 border-amber-200' : ''}
                                                ${upd.type === 'session' ? 'bg-green-50 text-green-600 border-green-200' : ''}
                                                ${upd.type === 'status_change' ? 'bg-purple-50 text-purple-600 border-purple-200' : ''}
                                                ${upd.type === 'step_change' ? 'bg-blue-50 text-blue-600 border-blue-200' : ''}
                                                ${upd.type === 'transfer' ? 'bg-red-50 text-red-600 border-red-200' : ''}
                                            `}>
                                                {upd.type.replace('_', ' ')}
                                            </span>
                                            <span>{new Date(upd.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                                            {upd.mentorName && <span>by {upd.mentorName}</span>}
                                            {upd.isPrivate && <span className="text-red-400">(private)</span>}
                                        </div>
                                        <p className="text-sm text-gray-700 mt-1">{upd.content}</p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {showNoteModal && (
                <AddNoteModal
                    soulId={soulId}
                    soulName={soul.name}
                    mentorId={user?.id}
                    mentorName={user?.name}
                    onClose={() => setShowNoteModal(false)}
                    onSaved={handleNoteAdded}
                />
            )}
        </div>
    )
}

export default SoulDetailsPage
