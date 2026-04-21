import { useState, useEffect } from 'react'
import { fetchFormIntegrations, createFormIntegration, deleteFormIntegration } from '../../data/api'

const INTEGRATION_TARGETS = [
    { value: 'new_believers', label: 'New Believers View' },
    { value: 'follow_up', label: 'Follow Up View' },
]

const FORM_PROVIDERS = [
    { value: 'google_forms', label: 'Google Forms' },
    { value: 'typeform', label: 'Typeform' },
    { value: 'microsoft_forms', label: 'Microsoft Forms' },
    { value: 'custom_webhook', label: 'Custom Webhook' },
]

const emptyIntegration = {
    name: '',
    provider: 'google_forms',
    formUrl: '',
    target: 'new_believers',
}

function FormIntegrationsPage() {
    const [integrations, setIntegrations] = useState([])
    const [showAdd, setShowAdd] = useState(false)
    const [form, setForm] = useState({ ...emptyIntegration })
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    useEffect(() => { loadIntegrations() }, [])

    async function loadIntegrations() {
        try {
            setLoading(true)
            const data = await fetchFormIntegrations()
            setIntegrations(data)
        } catch (err) {
            console.error('Failed to load integrations:', err)
        } finally {
            setLoading(false)
        }
    }

    function handleChange(e) {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))
    }

    async function handleAdd(e) {
        e.preventDefault()
        if (!form.name.trim() || saving) return
        try {
            setSaving(true)
            await createFormIntegration(form)
            setForm({ ...emptyIntegration })
            setShowAdd(false)
            await loadIntegrations()
        } catch (err) {
            alert('Failed to create integration: ' + err.message)
        } finally {
            setSaving(false)
        }
    }

    async function removeIntegration(id) {
        if (!confirm('Remove this integration? Its webhook URL will stop working.')) return
        try {
            await deleteFormIntegration(id)
            await loadIntegrations()
        } catch (err) {
            alert('Failed to remove: ' + err.message)
        }
    }

    function copyWebhookUrl(url) {
        navigator.clipboard.writeText(url)
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold text-blue-900">Form Integrations</h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        Connect intake forms so that new submissions automatically appear as unassigned souls
                    </p>
                </div>
                <button
                    onClick={() => setShowAdd(true)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                >
                    + Add Integration
                </button>
            </div>

            {/* How it works banner */}
            <div className="rounded-xl bg-blue-50 border border-blue-200 px-6 py-4">
                <h4 className="text-sm font-semibold text-blue-800 mb-1">How it works</h4>
                <ol className="text-xs text-blue-700 space-y-1 list-decimal list-inside">
                    <li>Add a form integration below (e.g. for a new believer sign-up form).</li>
                    <li>Choose which department new submissions should flow into (New Believers or Follow Up).</li>
                    <li>Copy the generated <strong>Webhook URL</strong> and paste it into your form provider's webhook settings.</li>
                    <li>When someone submits the form, the data is sent to the webhook and a new <strong>unassigned soul</strong> is created automatically.</li>
                    <li>Leaders can then assign a mentor and route the soul through the people flow.</li>
                </ol>
            </div>

            {/* Add integration form */}
            {showAdd && (
                <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-6">
                    <h4 className="text-sm font-semibold text-gray-800 mb-4">New Integration</h4>
                    <form onSubmit={handleAdd} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Integration Name</label>
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Sunday New Believers Form"
                                    required
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Form Provider</label>
                                <select
                                    name="provider"
                                    value={form.provider}
                                    onChange={handleChange}
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    {FORM_PROVIDERS.map(p => (
                                        <option key={p.value} value={p.value}>{p.label}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Form URL (optional reference)</label>
                            <input
                                name="formUrl"
                                value={form.formUrl}
                                onChange={handleChange}
                                placeholder="https://forms.gle/..."
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Send submissions to</label>
                            <select
                                name="target"
                                value={form.target}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {INTEGRATION_TARGETS.map(t => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Webhook info */}
                        <div className="rounded-lg bg-gray-50 border border-dashed border-gray-300 px-4 py-3">
                            <p className="text-xs font-medium text-gray-600 mb-1">Webhook URL</p>
                            <p className="text-xs text-gray-400">
                                A unique webhook URL will be generated when you save. Send a POST request with
                                <code className="bg-gray-200 px-1 rounded mx-0.5">{"{ name, phone }"}</code>
                                JSON body to create an unassigned soul. Optional fields:
                                <code className="bg-gray-200 px-1 rounded mx-0.5">email</code>,
                                <code className="bg-gray-200 px-1 rounded mx-0.5">{"contactInfo: [{ type, value, label? }]"}</code>
                                where type is phone, email, whatsapp, instagram, facebook, or other.
                            </p>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={() => setShowAdd(false)}
                                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
                            >
                                {saving ? 'Saving...' : 'Save Integration'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Integrations list */}
            {loading ? (
                <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-12 text-center">
                    <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600 mx-auto" />
                    <p className="text-sm text-gray-400 mt-2">Loading integrations...</p>
                </div>
            ) : integrations.length === 0 && !showAdd ? (
                <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-12 text-center">
                    <p className="text-sm font-medium text-gray-500 mb-1">No integrations configured</p>
                    <p className="text-xs text-gray-400">
                        Click "+ Add Integration" to connect your first form.
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {integrations.map(integration => {
                        const provider = FORM_PROVIDERS.find(p => p.value === integration.provider)
                        const target = INTEGRATION_TARGETS.find(t => t.value === integration.target)
                        return (
                            <div key={integration.id} className="rounded-xl bg-white shadow-sm border border-gray-200 px-6 py-4">
                                <div className="flex items-start justify-between">
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-3">
                                            <h4 className="text-sm font-semibold text-gray-800">{integration.name}</h4>
                                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium border ${
                                                integration.status === 'active'
                                                    ? 'bg-green-50 text-green-600 border-green-200'
                                                    : 'bg-gray-50 text-gray-500 border-gray-200'
                                            }`}>
                                                {integration.status === 'active' ? 'Active' : 'Paused'}
                                            </span>
                                            <span className="rounded-full bg-purple-50 text-purple-600 border border-purple-200 px-2 py-0.5 text-[10px] font-medium">
                                                {integration.submissionCount} submission{integration.submissionCount !== 1 ? 's' : ''}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            {provider?.label} → {target?.label}
                                        </p>
                                        {integration.webhookUrl && (
                                            <div className="flex items-center gap-2 mt-2">
                                                <input
                                                    type="text"
                                                    readOnly
                                                    value={integration.webhookUrl}
                                                    className="flex-1 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs text-gray-600 font-mono truncate"
                                                />
                                                <button
                                                    onClick={() => copyWebhookUrl(integration.webhookUrl)}
                                                    className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-gray-100 transition-colors whitespace-nowrap"
                                                >
                                                    Copy
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => removeIntegration(integration.id)}
                                        className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors ml-4"
                                    >
                                        Remove
                                    </button>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default FormIntegrationsPage
