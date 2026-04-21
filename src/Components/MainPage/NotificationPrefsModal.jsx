import { useState, useEffect } from 'react'
import { fetchNotificationPrefs, updateNotificationPrefs } from '../../data/api'

const PREFS_CONFIG = [
    {
        key: 'attendanceAlerts',
        label: 'New attendance alerts',
        description: 'Notify me when a member attendance alert is raised',
    },
    {
        key: 'alertResolutions',
        label: 'Alert resolutions',
        description: 'Notify me when an attendance alert is resolved',
    },
]

const CHANNEL_CONFIG = [
    { key: 'sms',   label: 'SMS',   description: 'Receive notifications via text message' },
    { key: 'email', label: 'Email', description: 'Receive notifications via email' },
]

const DEFAULT_PREFS = { sms: true, email: true, attendanceAlerts: true, alertResolutions: true }

function Toggle({ checked, onChange }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${checked ? 'bg-blue-600' : 'bg-gray-300'}`}
        >
            <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
        </button>
    )
}

function NotificationPrefsModal({ userName, onClose }) {
    const [prefs, setPrefs] = useState(DEFAULT_PREFS)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [saved, setSaved] = useState(false)

    useEffect(() => {
        fetchNotificationPrefs(userName)
            .then(p => { if (p) setPrefs({ ...DEFAULT_PREFS, ...p }) })
            .catch(() => {})
            .finally(() => setLoading(false))
    }, [userName])

    function set(key, value) {
        setPrefs(p => ({ ...p, [key]: value }))
        setSaved(false)
    }

    async function handleSave() {
        setSaving(true)
        setError('')
        try {
            await updateNotificationPrefs(userName, prefs)
            setSaved(true)
            setTimeout(onClose, 800)
        } catch {
            setError('Could not save — your preferences will apply next time you log in.')
        } finally {
            setSaving(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
            <div
                className="w-full max-w-md rounded-2xl bg-white shadow-xl"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                    <div>
                        <h2 className="text-base font-semibold text-gray-900">Notification Preferences</h2>
                        <p className="text-xs text-gray-400 mt-0.5">Control how and when you hear from the system</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {loading ? (
                    <div className="flex items-center justify-center py-12">
                        <div className="h-6 w-6 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
                    </div>
                ) : (
                    <div className="px-6 py-5 space-y-6">
                        {/* Delivery channels */}
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Delivery Channels</p>
                            <div className="space-y-3">
                                {CHANNEL_CONFIG.map(({ key, label, description }) => (
                                    <div key={key} className="flex items-center justify-between gap-4">
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">{label}</p>
                                            <p className="text-xs text-gray-400">{description}</p>
                                        </div>
                                        <Toggle checked={!!prefs[key]} onChange={v => set(key, v)} />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="border-t border-gray-100" />

                        {/* Alert types */}
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Alert Types</p>
                            <div className="space-y-3">
                                {PREFS_CONFIG.map(({ key, label, description }) => (
                                    <div key={key} className="flex items-center justify-between gap-4">
                                        <div>
                                            <p className="text-sm font-medium text-gray-800">{label}</p>
                                            <p className="text-xs text-gray-400">{description}</p>
                                        </div>
                                        <Toggle checked={!!prefs[key]} onChange={v => set(key, v)} />
                                    </div>
                                ))}
                            </div>
                        </div>

                        {error && (
                            <p className="text-xs text-red-500 rounded-lg bg-red-50 border border-red-200 px-3 py-2">{error}</p>
                        )}
                    </div>
                )}

                {/* Footer */}
                {!loading && (
                    <div className="flex items-center justify-end gap-3 border-t border-gray-100 px-6 py-4">
                        <button
                            onClick={onClose}
                            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
                        >
                            {saved ? 'Saved!' : saving ? 'Saving...' : 'Save preferences'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}

export default NotificationPrefsModal
