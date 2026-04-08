import { useState } from 'react'

/**
 * FormIntegrationsPage (Admin only)
 *
 * Framework for connecting external intake forms (e.g. Google Forms, Typeform)
 * to CRM views so that new submissions automatically populate as members
 * assigned to a specific worker/role.
 *
 * Current state: UI scaffold with add/remove integration placeholders.
 * When AWS backend is connected:
 *   – Each integration will have a webhook URL or polling endpoint.
 *   – Incoming payloads will be parsed, mapped to the member schema, and
 *     added via addMember() with assignedCounsellor set appropriately.
 *   – The "sync status" indicators will reflect live data.
 *
 * To extend:
 *   – Add integration config to MembersContext (integrations state).
 *   – Create a backend Lambda / API route to receive form webhooks.
 *   – Map form fields to member fields via the field-mapping UI (placeholder below).
 */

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

    function handleChange(e) {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))
    }

    function handleAdd(e) {
        e.preventDefault()
        if (!form.name.trim() || !form.formUrl.trim()) return
        setIntegrations(prev => [...prev, { ...form, id: Date.now(), status: 'not_connected' }])
        setForm({ ...emptyIntegration })
        setShowAdd(false)
    }

    function removeIntegration(id) {
        setIntegrations(prev => prev.filter(i => i.id !== id))
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold text-blue-900">Form Integrations</h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        Connect intake forms so that new submissions automatically appear in worker views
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
                    <li>Add a form integration below (e.g. a Google Form used for new believer sign-ups).</li>
                    <li>Choose which worker view new submissions should flow into (New Believers or Follow Up).</li>
                    <li>When the backend is connected, each submission is mapped to a new member record and automatically assigned to the appropriate worker.</li>
                    <li>Workers will see new souls appear in their <strong>My Souls</strong> view without any manual data entry.</li>
                </ol>
                <p className="text-xs text-blue-500 mt-2">
                    <em>Note: Live sync requires the AWS backend integration to be active. Until then, new entries can be added manually.</em>
                </p>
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
                            <label className="block text-xs font-medium text-gray-500 mb-1">Form URL / Webhook URL</label>
                            <input
                                name="formUrl"
                                value={form.formUrl}
                                onChange={handleChange}
                                placeholder="https://forms.gle/..."
                                required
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

                        {/* Field mapping placeholder */}
                        <div className="rounded-lg bg-gray-50 border border-dashed border-gray-300 px-4 py-3">
                            <p className="text-xs font-medium text-gray-600 mb-1">Field Mapping</p>
                            <p className="text-xs text-gray-400">
                                Map form fields to member fields (Name, Phone, Category, etc.).
                                This UI will be enabled once the backend integration is active.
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
                                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                            >
                                Save Integration
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Integrations list */}
            {integrations.length === 0 && !showAdd ? (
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
                            <div key={integration.id} className="rounded-xl bg-white shadow-sm border border-gray-200 px-6 py-4 flex items-center justify-between">
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h4 className="text-sm font-semibold text-gray-800">{integration.name}</h4>
                                        <span className="rounded-full bg-amber-50 text-amber-600 border border-amber-200 px-2 py-0.5 text-[10px] font-medium">
                                            Pending backend
                                        </span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-0.5">
                                        {provider?.label} → {target?.label}
                                    </p>
                                    <p className="text-xs text-gray-400 mt-0.5 truncate max-w-sm">{integration.formUrl}</p>
                                </div>
                                <button
                                    onClick={() => removeIntegration(integration.id)}
                                    className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors"
                                >
                                    Remove
                                </button>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}

export default FormIntegrationsPage
