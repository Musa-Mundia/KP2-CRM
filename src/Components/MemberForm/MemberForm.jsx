import { useState } from 'react'
import { DEPARTMENTS, MEMBER_CATEGORIES } from '../../data/constants'
import { useMembers } from '../../data/useMembers'

const emptyForm = {
    name: '',
    memberType: 'Congregation',
    phone: '',
    email: '',
    departments: [],
    status: 'Active',
    lastAttendance: new Date().toISOString().split('T')[0],
    category: 'normal',
}

function MemberForm({ onClose, existingMember }) {
    const { addMember, updateMember } = useMembers()
    const isEditing = Boolean(existingMember)

    const [form, setForm] = useState(() => {
        if (existingMember) {
            // Enforce: members with departments are always Serving
            const hasDepartments = existingMember.departments?.length > 0
            return {
                ...existingMember,
                memberType: hasDepartments ? 'Serving' : existingMember.memberType,
            }
        }
        return { ...emptyForm }
    })
    const [errors, setErrors] = useState({})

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
                // Auto-set to Serving when any department is selected
                memberType: newDepartments.length > 0 ? 'Serving' : prev.memberType,
            }
        })
    }

    function validate() {
        const errs = {}
        if (!form.name.trim()) errs.name = 'Full name is required'
        // UK phone: 07xxx xxxxxx → 11 digits
        const digits = form.phone.replace(/\s/g, '')
        if (!/^0\d{10}$/.test(digits)) errs.phone = 'Enter a valid UK phone number (11 digits starting with 0)'
        if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Enter a valid email'
        if (form.memberType === 'Serving' && form.departments.length === 0) errs.departments = 'Select at least one department for a serving member'
        setErrors(errs)
        return Object.keys(errs).length === 0
    }

    function handleSubmit(e) {
        e.preventDefault()
        if (!validate()) return

        const cleaned = { ...form, phone: form.phone.replace(/\s/g, '') }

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
                {/* Header — fixed, never scrolls */}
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

                    {/* Phone Number */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                        <input
                            name="phone"
                            value={form.phone}
                            onChange={handleChange}
                            placeholder="07XXXXXXXXX"
                            className={`w-full rounded-lg border px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500
                                ${errors.phone ? 'border-red-400' : 'border-gray-300'}`}
                        />
                        {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone}</p>}
                    </div>

                    {/* Email (optional) */}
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

                    {/* Departments (multi-select chips) */}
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
                </div>{/* end scrollable body */}
            </div>
        </div>
    )
}

export default MemberForm
