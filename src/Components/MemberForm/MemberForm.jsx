import { useState } from 'react'
import { DEPARTMENTS, MEMBER_CATEGORIES, CONTACT_TYPES, CONTACT_PLACEHOLDERS } from '../../data/constants'
import { useMembers } from '../../data/useMembers'

const emptyForm = {
    name: '',
    memberType: 'Congregation',
    phone: '',
    email: '',
    contactInfo: [],
    departments: [],
    status: 'Active',
    lastAttendance: new Date().toISOString().split('T')[0],
    category: 'normal',
}

const emptyContact = { type: 'phone', value: '', label: '' }

function MemberForm({ onClose, existingMember }) {
    const { addMember, updateMember } = useMembers()
    const isEditing = Boolean(existingMember)

    const [form, setForm] = useState(() => {
        if (existingMember) {
            const hasDepartments = existingMember.departments?.length > 0
            return {
                ...emptyForm,
                ...existingMember,
                contactInfo: existingMember.contactInfo || [],
                memberType: hasDepartments ? 'Serving' : existingMember.memberType,
            }
        }
        return { ...emptyForm }
    })
    const [errors, setErrors] = useState({})
    const [showAddContact, setShowAddContact] = useState(false)
    const [newContact, setNewContact] = useState({ ...emptyContact })

    function handleChange(e) {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
    }

    function toggleDepartment(dept) {
        setForm(prev => {
            const has = prev.departments.includes(dept)
            const newDepartments = has
                ? prev.departments.filter(d => d !== dept)
                : [...prev.departments, dept]
            return {
                ...prev,
                departments: newDepartments,
                memberType: newDepartments.length > 0 ? 'Serving' : prev.memberType,
            }
        })
    }

    function handleAddContact() {
        if (!newContact.value.trim()) return
        setForm(prev => ({ ...prev, contactInfo: [...prev.contactInfo, { ...newContact }] }))
        setNewContact({ ...emptyContact })
        setShowAddContact(false)
    }

    function handleRemoveContact(index) {
        setForm(prev => ({ ...prev, contactInfo: prev.contactInfo.filter((_, i) => i !== index) }))
    }

    function validate() {
        const errs = {}
        if (!form.name.trim()) errs.name = 'Full name is required'
        if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
            errs.email = 'Enter a valid email address'
        }
        if (form.memberType === 'Serving' && form.departments.length === 0) {
            errs.departments = 'Select at least one department for a serving member'
        }
        setErrors(errs)
        return Object.keys(errs).length === 0
    }

    function handleSubmit(e) {
        e.preventDefault()
        if (!validate()) return
        const cleaned = { ...form, phone: form.phone.trim() }
        if (isEditing) {
            updateMember(existingMember.id, cleaned)
        } else {
            addMember(cleaned)
        }
        onClose()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
            <div
                className="w-full max-w-lg rounded-3xl bg-white shadow-xl max-h-[90vh] flex flex-col overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex-shrink-0 border-b border-gray-200 px-6 py-4">
                    <h2 className="text-xl font-semibold text-blue-900">
                        {isEditing ? 'Edit Member' : 'Add New Member'}
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {isEditing ? 'Update member details below' : 'Enter the member details below'}
                    </p>
                </div>

                {/* Scrollable body */}
                <div className="overflow-y-auto flex-1">
                    <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">

                        {/* Full Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="e.g. John Smith"
                                className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500
                                    ${errors.name ? 'border-red-400' : 'border-gray-300'}`}
                            />
                            {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}
                        </div>

                        {/* Member Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Member Type</label>
                            <select
                                name="memberType"
                                value={form.memberType}
                                onChange={handleChange}
                                disabled={form.departments.length > 0}
                                className={`w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500
                                    ${form.departments.length > 0 ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                            >
                                <option value="Congregation">Congregation</option>
                                <option value="Serving">Serving</option>
                            </select>
                            {form.departments.length > 0 && (
                                <p className="mt-1 text-xs text-gray-500">Members in departments are automatically Serving members</p>
                            )}
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                {MEMBER_CATEGORIES.map(cat => (
                                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                                ))}
                            </select>
                        </div>

                        {/* Primary Phone */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Phone Number <span className="text-gray-400 font-normal">(optional)</span>
                            </label>
                            <input
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="+44 7911 123456"
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <p className="mt-1 text-xs text-gray-400">Used for SMS notifications. Include country code for international numbers.</p>
                        </div>

                        {/* Primary Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email <span className="text-gray-400 font-normal">(optional)</span>
                            </label>
                            <input
                                name="email"
                                type="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="email@example.com"
                                className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500
                                    ${errors.email ? 'border-red-400' : 'border-gray-300'}`}
                            />
                            {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                        </div>

                        {/* Contact Information */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Additional Contacts</label>
                                    <p className="text-xs text-gray-400 mt-0.5">Phone numbers, emails, or social media handles</p>
                                </div>
                                {!showAddContact && (
                                    <button
                                        type="button"
                                        onClick={() => setShowAddContact(true)}
                                        className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
                                    >
                                        + Add
                                    </button>
                                )}
                            </div>

                            {/* Existing entries */}
                            {form.contactInfo.length > 0 && (
                                <div className="space-y-1.5 mb-2">
                                    {form.contactInfo.map((c, i) => {
                                        const typeInfo = CONTACT_TYPES.find(t => t.value === c.type)
                                        return (
                                            <div key={i} className="flex items-center justify-between rounded-lg bg-gray-50 border border-gray-200 px-3 py-2">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="flex-shrink-0 inline-block rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-700">
                                                        {typeInfo?.label || c.type}
                                                    </span>
                                                    <span className="text-sm text-gray-700 truncate">{c.value}</span>
                                                    {c.label && <span className="text-xs text-gray-400 flex-shrink-0">({c.label})</span>}
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleRemoveContact(i)}
                                                    className="ml-2 flex-shrink-0 text-gray-400 hover:text-red-500 transition-colors"
                                                >
                                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                    </svg>
                                                </button>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}

                            {/* Add contact inline form */}
                            {showAddContact && (
                                <div className="rounded-lg border border-blue-200 bg-blue-50/50 p-3 space-y-2">
                                    <div className="flex flex-wrap gap-2">
                                        <div className="flex-shrink-0">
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
                                                placeholder={CONTACT_PLACEHOLDERS[newContact.type] || 'Contact detail'}
                                                className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                        <div className="min-w-[90px]">
                                            <label className="block text-xs font-medium text-gray-500 mb-1">Label <span className="text-gray-400">(opt)</span></label>
                                            <input
                                                type="text"
                                                value={newContact.label}
                                                onChange={e => setNewContact(prev => ({ ...prev, label: e.target.value }))}
                                                placeholder="e.g. Personal"
                                                className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                            />
                                        </div>
                                    </div>
                                    <div className="flex gap-2 pt-1">
                                        <button
                                            type="button"
                                            onClick={handleAddContact}
                                            disabled={!newContact.value.trim()}
                                            className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50"
                                        >
                                            Save
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => { setShowAddContact(false); setNewContact({ ...emptyContact }) }}
                                            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 transition-colors"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}

                            {form.contactInfo.length === 0 && !showAddContact && (
                                <p className="text-xs text-gray-400 italic">No additional contacts added</p>
                            )}
                        </div>

                        {/* Status */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Attendance Status</label>
                            <select
                                name="status"
                                value={form.status}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>

                        {/* Last Attendance */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Last Attendance Date</label>
                            <input
                                name="lastAttendance"
                                type="date"
                                value={form.lastAttendance}
                                onChange={handleChange}
                                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Departments */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">Departments</label>
                            {errors.departments && <p className="mb-2 text-xs text-red-500">{errors.departments}</p>}
                            <div className="flex flex-wrap gap-2">
                                {DEPARTMENTS.map(dept => {
                                    const selected = form.departments.includes(dept)
                                    return (
                                        <button
                                            key={dept}
                                            type="button"
                                            onClick={() => toggleDepartment(dept)}
                                            className={`rounded-full px-3 py-1 text-xs font-medium border transition-colors
                                                ${selected
                                                    ? 'bg-blue-600 text-white border-blue-600'
                                                    : 'bg-white text-gray-600 border-gray-300 hover:border-blue-400 hover:text-blue-600'
                                                }`}
                                        >
                                            {dept}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2 border-t border-gray-100">
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                            >
                                {isEditing ? 'Save Changes' : 'Add Member'}
                            </button>
                        </div>

                    </form>
                </div>
            </div>
        </div>
    )
}

export default MemberForm
