import { useState } from 'react'
import { addSoulUpdate } from '../../data/api'
import { NOTE_TYPES } from '../../data/constants'

function AddNoteModal({ soulId, soulName, mentorId, mentorName, onClose, onSaved }) {
    const [form, setForm] = useState({
        content: '',
        type: 'note',
        category: '',
        isPrivate: false,
        isScheduled: false,
        scheduledFor: '',
    })
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState(null)

    function handleChange(e) {
        const { name, value, type, checked } = e.target
        setForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }))
    }

    async function handleSubmit(e) {
        e.preventDefault()
        if (!form.content.trim()) {
            setError('Note content is required')
            return
        }

        try {
            setSaving(true)
            setError(null)
            await addSoulUpdate(soulId, {
                ...form,
                mentorId,
                mentorName,
                scheduledFor: form.isScheduled && form.scheduledFor ? new Date(form.scheduledFor).toISOString() : null,
            })
            onSaved()
        } catch (err) {
            setError(err.message)
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
            <div
                className="w-full max-w-md bg-white rounded-2xl shadow-xl"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="border-b border-gray-200 px-6 py-4">
                    <h2 className="text-lg font-semibold text-blue-900">Add Note</h2>
                    <p className="text-sm text-gray-500 mt-0.5">For {soulName}</p>
                </div>

                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
                    {error && (
                        <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {/* Note content */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
                        <textarea
                            name="content"
                            value={form.content}
                            onChange={handleChange}
                            rows={4}
                            placeholder="Write your note here..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
                    </div>

                    {/* Type */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                        <select
                            name="type"
                            value={form.type}
                            onChange={handleChange}
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {NOTE_TYPES.map(t => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Category */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Category <span className="text-gray-400 font-normal">(optional)</span>
                        </label>
                        <input
                            name="category"
                            value={form.category}
                            onChange={handleChange}
                            placeholder="e.g., Follow-up, Prayer request, Milestone"
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    {/* Private checkbox */}
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            name="isPrivate"
                            id="isPrivate"
                            checked={form.isPrivate}
                            onChange={handleChange}
                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor="isPrivate" className="text-sm text-gray-700">
                            This is a private note
                        </label>
                    </div>

                    {/* Schedule checkbox */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                name="isScheduled"
                                id="isScheduled"
                                checked={form.isScheduled}
                                onChange={handleChange}
                                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <label htmlFor="isScheduled" className="text-sm text-gray-700">
                                Schedule this note
                            </label>
                        </div>
                        {form.isScheduled && (
                            <input
                                type="datetime-local"
                                name="scheduledFor"
                                value={form.scheduledFor}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
                        >
                            {saving ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default AddNoteModal
