import { useState } from 'react'
import { useUser } from '../../data/useUser'
import { useConcerns } from '../../data/useConcerns'
import { ROLE_LABELS } from '../../data/roles'
import { CONCERN_CATEGORIES, getEscalationTarget } from '../../data/concernHelpers'

const SEVERITIES = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' },
]

function ConcernForm({ member = null, onClose, onSaved, inline = false }) {
    const { user, role, department } = useUser()
    const { createConcern } = useConcerns()

    const [form, setForm] = useState({
        category: 'general_inquiry',
        severity: 'medium',
        description: '',
        isConfidential: false,
        memberName: '',
        tags: [],
    })
    const [tagInput, setTagInput] = useState('')
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const escalationTarget = getEscalationTarget(role, form.category)

    function handleAddTag() {
        const tag = tagInput.trim()
        if (tag && !form.tags.includes(tag)) {
            setForm(f => ({ ...f, tags: [...f.tags, tag] }))
        }
        setTagInput('')
    }

    function handleRemoveTag(tag) {
        setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }))
    }

    function handleTagKeyDown(e) {
        if (e.key === 'Enter') {
            e.preventDefault()
            handleAddTag()
        }
    }

    async function handleSubmit(e) {
        e.preventDefault()
        if (!form.description.trim()) {
            setError('Please provide a description of the concern.')
            return
        }
        if (!member && !form.memberName.trim()) {
            setError('Please provide a subject for the concern.')
            return
        }

        setSaving(true)
        setError('')
        try {
            await createConcern({
                memberId: member?.id || null,
                memberName: member?.name || form.memberName.trim(),
                reportedBy: user.name,
                reportedByRole: role,
                reportedByDepartment: department || null,
                recipientRole: escalationTarget,
                category: form.category,
                severity: form.severity,
                description: form.description.trim(),
                isConfidential: form.isConfidential,
                tags: form.tags,
            })
            if (onSaved) onSaved()
            onClose()
        } catch (err) {
            setError(err.message || 'Failed to submit concern.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <>
            {!inline && <div className="fixed inset-0 z-50 bg-black/40" onClick={onClose} />}
            <div className={inline
                ? 'rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden'
                : 'fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 mx-auto max-w-lg rounded-2xl bg-white shadow-xl overflow-hidden'
            }>
                <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-gray-900">Flag a Concern</h3>
                    {!inline && (
                        <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-600">
                            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    )}
                </div>

                <form onSubmit={handleSubmit} className={`p-6 space-y-4 ${inline ? '' : 'max-h-[70vh] overflow-y-auto'}`}>
                    {/* Subject — member name or free text */}
                    {member ? (
                        <div className="rounded-lg bg-gray-50 px-4 py-3 border border-gray-200">
                            <p className="text-xs text-gray-500 uppercase tracking-wide font-medium">Regarding</p>
                            <p className="text-sm font-semibold text-gray-800 mt-0.5">{member.name}</p>
                        </div>
                    ) : (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                            <input
                                type="text"
                                value={form.memberName}
                                onChange={e => setForm(f => ({ ...f, memberName: e.target.value }))}
                                placeholder="What is this concern about?"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                        </div>
                    )}

                    {/* Escalation target info */}
                    <div className="rounded-lg bg-blue-50 px-4 py-3 border border-blue-200">
                        <p className="text-xs text-blue-600">
                            This concern will be raised to: <span className="font-semibold">{ROLE_LABELS[escalationTarget] || escalationTarget}</span>
                        </p>
                    </div>

                    {error && (
                        <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600 border border-red-200">
                            {error}
                        </div>
                    )}

                    {/* Category */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                        <select
                            value={form.category}
                            onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                        >
                            {CONCERN_CATEGORIES.map(c => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Severity */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Severity</label>
                        <div className="flex gap-2">
                            {SEVERITIES.map(s => (
                                <button
                                    key={s.value}
                                    type="button"
                                    onClick={() => setForm(f => ({ ...f, severity: s.value }))}
                                    className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium border transition-colors ${
                                        form.severity === s.value
                                            ? s.value === 'low' ? 'bg-green-50 text-green-700 border-green-300'
                                            : s.value === 'medium' ? 'bg-yellow-50 text-yellow-700 border-yellow-300'
                                            : s.value === 'high' ? 'bg-orange-50 text-orange-700 border-orange-300'
                                            : 'bg-red-50 text-red-700 border-red-300'
                                            : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                    }`}
                                >
                                    {s.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                        <textarea
                            value={form.description}
                            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                            placeholder="Describe the concern in detail..."
                            rows={4}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 resize-none"
                        />
                    </div>

                    {/* Tags */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={tagInput}
                                onChange={e => setTagInput(e.target.value)}
                                onKeyDown={handleTagKeyDown}
                                placeholder="Add a tag and press Enter"
                                className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                            <button
                                type="button"
                                onClick={handleAddTag}
                                disabled={!tagInput.trim()}
                                className="rounded-lg bg-gray-100 px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-200 disabled:opacity-50 transition-colors"
                            >
                                Add
                            </button>
                        </div>
                        {form.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                                {form.tags.map(tag => (
                                    <span
                                        key={tag}
                                        className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs text-blue-700 border border-blue-200"
                                    >
                                        {tag}
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveTag(tag)}
                                            className="hover:text-blue-900"
                                        >
                                            &times;
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Confidential toggle */}
                    <label className="flex items-start gap-3 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.isConfidential}
                            onChange={e => setForm(f => ({ ...f, isConfidential: e.target.checked }))}
                            className="mt-0.5 h-4 w-4 rounded border-gray-300"
                        />
                        <div>
                            <p className="text-sm font-medium text-gray-700">Mark as confidential</p>
                            <p className="text-xs text-gray-400">Only you and the recipient will be able to see this concern.</p>
                        </div>
                    </label>

                    {/* Actions */}
                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving || !form.description.trim()}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            {saving ? 'Submitting...' : 'Submit Concern'}
                        </button>
                    </div>
                </form>
            </div>
        </>
    )
}

export default ConcernForm
