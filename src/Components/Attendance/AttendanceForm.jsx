import { useState } from 'react'
import { MEMBER_CATEGORIES } from '../../data/constants'
import { useMembers } from '../../data/useMembers'

function AttendanceForm({ onClose, defaultCategory = 'normal', selectedWeek, selectedDay }) {
    const { addMember, toggleAttendance } = useMembers()

    const [form, setForm] = useState({
        name: '',
        category: defaultCategory,
        phone: '',
        notes: '',
    })
    const [errors, setErrors] = useState({})

    function handleChange(e) {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }))
    }

    function validate() {
        const errs = {}
        if (!form.name.trim()) errs.name = 'Name is required'
        if (form.phone && !/^0\d{10}$/.test(form.phone.replace(/\s/g, ''))) {
            errs.phone = 'Enter a valid UK phone number'
        }
        setErrors(errs)
        return Object.keys(errs).length === 0
    }

    function handleSubmit(e) {
        e.preventDefault()
        if (!validate()) return

        const newMember = addMember({
            name: form.name.trim(),
            category: form.category,
            phone: form.phone.replace(/\s/g, ''),
            email: '',
            memberType: 'Congregation',
            departments: [],
            status: 'Active',
            lastAttendance: new Date().toISOString().split('T')[0],
            notes: form.notes,
        })

        if (selectedWeek && selectedDay && newMember) {
            toggleAttendance(newMember.id, selectedWeek, selectedDay)
        }

        onClose()
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
            <div
                className="w-full max-w-lg rounded-3xl bg-white shadow-xl max-h-[90vh] flex flex-col overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                {/* Header — fixed */}
                <div className="flex-shrink-0 border-b border-gray-200 px-6 py-4">
                    <h2 className="text-xl font-semibold text-blue-900">Add Person to Attendance</h2>
                    <p className="text-sm text-gray-500 mt-0.5">Enter their details below</p>
                </div>

                {/* Scrollable body */}
                <div className="overflow-y-auto flex-1">
                <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
                    {/* Name */}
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

                    {/* Phone */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Phone <span className="text-gray-400 font-normal">(optional)</span>
                        </label>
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

                    {/* Notes */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Notes <span className="text-gray-400 font-normal">(optional)</span>
                        </label>
                        <textarea
                            name="notes"
                            value={form.notes}
                            onChange={handleChange}
                            rows={2}
                            placeholder="Any additional notes..."
                            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                        />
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
                            Add Person
                        </button>
                    </div>
                </form>
                </div>{/* end scrollable body */}
            </div>
        </div>
    )
}

export default AttendanceForm
