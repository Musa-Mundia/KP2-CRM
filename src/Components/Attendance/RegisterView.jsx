import { useState } from 'react'
import { SERVICE_DAYS, MEMBER_CATEGORIES, CATEGORY_STYLES } from '../../data/constants'
import { useMembers } from '../../data/useMembers'
import PrintRegister from './PrintRegister'
import searchIcon from '../../assets/search-loading-svgrepo-com.svg'

function RegisterView() {
    const { members, registers, createRegister, addToRegister, removeFromRegister, deleteRegister } = useMembers()
    const [selectedId, setSelectedId] = useState(null)
    const [showCreate, setShowCreate] = useState(false)
    const [createForm, setCreateForm] = useState({ serviceDay: 'Wednesday', date: new Date().toISOString().split('T')[0] })
    const [showMemberPicker, setShowMemberPicker] = useState(false)
    const [pickerSearch, setPickerSearch] = useState('')
    const [pickerCategory, setPickerCategory] = useState('all')

    const selectedRegister = registers.find(r => r.id === selectedId)

    function handleCreateRegister(e) {
        e.preventDefault()
        const date = new Date(createForm.date)
        const name = `${createForm.serviceDay} ${date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} Register`
        const reg = createRegister({ name, serviceDay: createForm.serviceDay, date: createForm.date })
        setSelectedId(reg.id)
        setShowCreate(false)
        setCreateForm({ serviceDay: 'Wednesday', date: new Date().toISOString().split('T')[0] })
    }

    function handlePrint() {
        window.print()
    }

    function toggleMemberInRegister(memberId) {
        if (!selectedRegister) return
        if (selectedRegister.memberIds.includes(memberId)) {
            removeFromRegister(selectedRegister.id, memberId)
        } else {
            addToRegister(selectedRegister.id, memberId)
        }
    }

    // Filter members for the picker panel
    const filteredPickerMembers = members.filter(m => {
        const matchesSearch = !pickerSearch.trim() || m.name.toLowerCase().includes(pickerSearch.toLowerCase())
        const matchesCategory = pickerCategory === 'all' || m.category === pickerCategory
        return matchesSearch && matchesCategory
    })

    return (
        <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h3 className="text-base font-semibold text-gray-800">Service Registers</h3>
                <button
                    onClick={() => setShowCreate(true)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors w-full sm:w-auto"
                >
                    + Create Register
                </button>
            </div>

            {/* Create register form */}
            {showCreate && (
                <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-5">
                    <h4 className="text-sm font-semibold text-gray-800 mb-3">New Register</h4>
                    <form onSubmit={handleCreateRegister} className="flex flex-wrap items-end gap-4">
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Service Day</label>
                            <select
                                value={createForm.serviceDay}
                                onChange={e => setCreateForm(prev => ({ ...prev, serviceDay: e.target.value }))}
                                className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:border-blue-500"
                            >
                                {SERVICE_DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Date</label>
                            <input
                                type="date"
                                value={createForm.date}
                                onChange={e => setCreateForm(prev => ({ ...prev, date: e.target.value }))}
                                className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:border-blue-500"
                            />
                        </div>
                        <button
                            type="submit"
                            className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                        >
                            Create
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowCreate(false)}
                            className="rounded-lg px-4 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                            Cancel
                        </button>
                    </form>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Register list */}
                <div className="space-y-2">
                    {registers.length === 0 && (
                        <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-6 text-center text-sm text-gray-400">
                            No registers created yet. Click "+ Create Register" to get started.
                        </div>
                    )}
                    {registers.map(reg => (
                        <button
                            key={reg.id}
                            onClick={() => { setSelectedId(reg.id); setShowMemberPicker(false) }}
                            className={`w-full text-left rounded-xl border p-4 shadow-sm transition-all
                                ${selectedId === reg.id
                                    ? 'bg-blue-50 border-blue-300 shadow-md'
                                    : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-md'
                                }`}
                        >
                            <p className="text-sm font-semibold text-gray-800">{reg.name}</p>
                            <p className="text-xs text-gray-500 mt-1">
                                {reg.serviceDay} &mdash; {new Date(reg.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </p>
                            <span className="inline-block mt-2 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600 border border-blue-100">
                                {reg.memberIds.length} member{reg.memberIds.length !== 1 ? 's' : ''}
                            </span>
                        </button>
                    ))}
                </div>

                {/* Selected register detail */}
                <div className="lg:col-span-2">
                    {selectedRegister ? (
                        <div className="rounded-xl bg-white shadow-sm border border-gray-200 overflow-hidden">
                            {/* Register header */}
                            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between px-4 sm:px-6 py-4 border-b border-gray-200">
                                <div>
                                    <h4 className="text-lg font-semibold text-gray-800">{selectedRegister.name}</h4>
                                    <p className="text-xs text-gray-500">
                                        {selectedRegister.serviceDay} &mdash; {new Date(selectedRegister.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <button
                                        onClick={() => { setShowMemberPicker(!showMemberPicker); setPickerSearch(''); setPickerCategory('all') }}
                                        className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors no-print
                                            ${showMemberPicker
                                                ? 'bg-blue-600 text-white border-blue-600'
                                                : 'border-blue-200 text-blue-600 hover:bg-blue-50'
                                            }`}
                                    >
                                        {showMemberPicker ? 'Done Adding' : '+ Add Members'}
                                    </button>
                                    <button
                                        onClick={handlePrint}
                                        className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 transition-colors no-print"
                                    >
                                        Print
                                    </button>
                                    <button
                                        onClick={() => { deleteRegister(selectedRegister.id); setSelectedId(null) }}
                                        className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 transition-colors no-print"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>

                            {/* Member picker panel — full scrollable list of all church members */}
                            {showMemberPicker && (
                                <div className="border-b border-gray-200">
                                    {/* Search + category filter */}
                                    <div className="px-6 py-3 bg-gray-50 border-b border-gray-100 flex flex-wrap items-center gap-3">
                                        <div className="relative flex-1 min-w-0 w-full sm:min-w-[180px] sm:w-auto">
                                            <img
                                                src={searchIcon}
                                                alt=""
                                                className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                                            />
                                            <input
                                                type="text"
                                                placeholder="Search members by name..."
                                                value={pickerSearch}
                                                onChange={e => setPickerSearch(e.target.value)}
                                                className="w-full rounded-lg border border-gray-200 py-1.5 pl-10 pr-3 text-sm text-gray-600 focus:border-blue-500 focus:outline-none"
                                            />
                                        </div>
                                        <select
                                            value={pickerCategory}
                                            onChange={e => setPickerCategory(e.target.value)}
                                            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-700 focus:outline-none focus:border-blue-500"
                                        >
                                            <option value="all">All Categories</option>
                                            {MEMBER_CATEGORIES.map(cat => (
                                                <option key={cat.value} value={cat.value}>{cat.label}</option>
                                            ))}
                                        </select>
                                        <span className="text-xs text-gray-400">
                                            {selectedRegister.memberIds.length} selected
                                        </span>
                                    </div>

                                    {/* Scrollable member list with checkboxes */}
                                    <div className="max-h-64 overflow-y-auto">
                                        {filteredPickerMembers.length === 0 ? (
                                            <div className="px-6 py-6 text-center text-sm text-gray-400">
                                                No members match your search.
                                            </div>
                                        ) : (
                                            filteredPickerMembers.map((m, idx) => {
                                                const isAdded = selectedRegister.memberIds.includes(m.id)
                                                const cat = MEMBER_CATEGORIES.find(c => c.value === m.category)
                                                const styles = cat ? CATEGORY_STYLES[cat.color] : null

                                                return (
                                                    <button
                                                        key={m.id}
                                                        onClick={() => toggleMemberInRegister(m.id)}
                                                        className={`w-full text-left flex items-center gap-3 px-6 py-2.5 text-sm transition-colors border-b border-gray-50
                                                            ${isAdded ? 'bg-blue-50' : idx % 2 === 1 ? 'bg-gray-50/50' : 'bg-white'}
                                                            hover:bg-blue-50`}
                                                    >
                                                        {/* Checkbox indicator */}
                                                        <span className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center text-xs transition-colors
                                                            ${isAdded
                                                                ? 'bg-blue-600 border-blue-600 text-white'
                                                                : 'border-gray-300 bg-white'
                                                            }`}>
                                                            {isAdded && '\u2713'}
                                                        </span>

                                                        {/* Name */}
                                                        <span className={`font-medium ${isAdded ? 'text-blue-900' : 'text-gray-800'}`}>
                                                            {m.name}
                                                        </span>

                                                        {/* Category badge */}
                                                        {styles && (
                                                            <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium border ${styles.badge}`}>
                                                                {cat.label}
                                                            </span>
                                                        )}

                                                        {/* Phone, shown small */}
                                                        {m.phone && (
                                                            <span className="ml-auto text-xs text-gray-400">{m.phone}</span>
                                                        )}
                                                    </button>
                                                )
                                            })
                                        )}
                                    </div>

                                    {/* Quick-add all / remove all */}
                                    <div className="px-6 py-2 bg-gray-50 border-t border-gray-100 flex items-center gap-3">
                                        <button
                                            onClick={() => {
                                                for (const m of filteredPickerMembers) {
                                                    if (!selectedRegister.memberIds.includes(m.id)) {
                                                        addToRegister(selectedRegister.id, m.id)
                                                    }
                                                }
                                            }}
                                            className="text-xs font-medium text-blue-600 hover:text-blue-800 transition-colors"
                                        >
                                            Add all shown ({filteredPickerMembers.filter(m => !selectedRegister.memberIds.includes(m.id)).length})
                                        </button>
                                        <span className="text-gray-300">|</span>
                                        <button
                                            onClick={() => {
                                                for (const m of filteredPickerMembers) {
                                                    if (selectedRegister.memberIds.includes(m.id)) {
                                                        removeFromRegister(selectedRegister.id, m.id)
                                                    }
                                                }
                                            }}
                                            className="text-xs font-medium text-red-500 hover:text-red-700 transition-colors"
                                        >
                                            Remove all shown
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Register members list */}
                            {selectedRegister.memberIds.length === 0 ? (
                                <div className="px-6 py-8 text-center text-sm text-gray-400">
                                    No members added yet. Click "+ Add Members" to browse and select from your church members list.
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">
                                                <th className="px-6 py-3 font-medium">#</th>
                                                <th className="px-6 py-3 font-medium">Name</th>
                                                <th className="px-6 py-3 font-medium">Category</th>
                                                <th className="px-6 py-3 font-medium text-right">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedRegister.memberIds.map((mId, idx) => {
                                                const m = members.find(mem => mem.id === mId)
                                                if (!m) return null
                                                const cat = MEMBER_CATEGORIES.find(c => c.value === m.category)
                                                const styles = cat ? CATEGORY_STYLES[cat.color] : null
                                                return (
                                                    <tr key={m.id} className={`border-b border-gray-100 ${idx % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}>
                                                        <td className="px-6 py-3 text-gray-400">{idx + 1}</td>
                                                        <td className="px-6 py-3 font-medium text-gray-800">{m.name}</td>
                                                        <td className="px-6 py-3">
                                                            {styles && (
                                                                <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium border ${styles.badge}`}>
                                                                    {cat.label}
                                                                </span>
                                                            )}
                                                        </td>
                                                        <td className="px-6 py-3 text-right">
                                                            <button
                                                                onClick={() => removeFromRegister(selectedRegister.id, m.id)}
                                                                className="text-xs text-red-500 hover:text-red-700 font-medium transition-colors"
                                                            >
                                                                Remove
                                                            </button>
                                                        </td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            {/* Print version */}
                            <PrintRegister register={selectedRegister} members={members} />
                        </div>
                    ) : (
                        <div className="rounded-xl bg-white shadow-sm border border-gray-200 p-12 text-center">
                            <p className="text-sm text-gray-400">Select a register from the list to view details</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default RegisterView
