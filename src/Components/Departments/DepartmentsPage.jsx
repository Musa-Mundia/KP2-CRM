import { useState } from 'react'
import { DEPARTMENTS } from '../../data/constants'
import { useMembers } from '../../data/useMembers'
import { useUser } from '../../data/useUser'
import { useDepartmentRoles } from '../../data/useDepartmentRoles'
import MemberForm from '../MemberForm/MemberForm'

function DepartmentsPage() {
    const { members } = useMembers()
    const { permissions } = useUser()
    const { departmentRoles, assignRole } = useDepartmentRoles()
    const [activeDept, setActiveDept] = useState(null)
    const [showForm, setShowForm] = useState(false)
    const [editingMember, setEditingMember] = useState(null)
    const [assigningLead, setAssigningLead] = useState(false)
    const [assigningSublead, setAssigningSublead] = useState(false)
    const canAssign = permissions?.canAssignLeaders

    function closeForm() {
        setShowForm(false)
        setEditingMember(null)
    }

    function openEdit(member) {
        setEditingMember(member)
        setShowForm(true)
    }

    // ── Drill-in view: selected department ──────────────────────
    if (activeDept) {
        const roles = departmentRoles[activeDept] || {}
        const lead = roles.lead || null
        const sublead = roles.sublead || null
        const deptMembers = members.filter(m => m.departments.includes(activeDept))

        async function handleAssignLead(memberId) {
            await assignRole(activeDept, { lead: memberId || null })
            setAssigningLead(false)
        }
        async function handleAssignSublead(memberId) {
            await assignRole(activeDept, { sublead: memberId || null })
            setAssigningSublead(false)
        }

        return (
            <div className="space-y-6">
                {/* Back + header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => { setActiveDept(null); setAssigningLead(false); setAssigningSublead(false) }}
                            className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 transition-colors"
                        >
                            &larr; Back
                        </button>
                        <div>
                            <h2 className="text-xl md:text-2xl font-semibold text-blue-900">{activeDept}</h2>
                            <p className="text-sm text-gray-500">{deptMembers.length} member{deptMembers.length !== 1 ? 's' : ''}</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowForm(true)}
                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors w-full sm:w-auto"
                    >
                        + Add Member
                    </button>
                </div>

                {/* Lead / Sublead cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className={`rounded-xl border p-5 ${lead ? 'bg-white border-blue-200' : 'bg-gray-50 border-dashed border-gray-300'}`}>
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">Department Lead</p>
                            {canAssign && !assigningLead && (
                                <button onClick={() => setAssigningLead(true)} className="text-xs text-blue-500 hover:text-blue-700 font-medium">
                                    {lead ? 'Change' : 'Assign'}
                                </button>
                            )}
                        </div>
                        {assigningLead ? (
                            <div className="space-y-2">
                                <select
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    defaultValue={lead?.id || ''}
                                    onChange={e => handleAssignLead(e.target.value)}
                                >
                                    <option value="">— Unassign —</option>
                                    {deptMembers.filter(m => m.memberType === 'Serving').map(m => (
                                        <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                                </select>
                                <button onClick={() => setAssigningLead(false)} className="text-xs text-gray-400 hover:text-gray-600">Cancel</button>
                            </div>
                        ) : lead ? (
                            <div onClick={() => openEdit(lead)} className="cursor-pointer hover:bg-blue-50 rounded-lg p-2 -m-2 transition-colors">
                                <p className="text-lg font-semibold text-gray-800">{lead.name}</p>
                                <p className="text-sm text-gray-500">{lead.phone}</p>
                                {lead.email && <p className="text-sm text-gray-500">{lead.email}</p>}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400">No lead assigned</p>
                        )}
                    </div>
                    <div className={`rounded-xl border p-5 ${sublead ? 'bg-white border-blue-200' : 'bg-gray-50 border-dashed border-gray-300'}`}>
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-xs uppercase tracking-wide text-blue-600 font-semibold">Sublead</p>
                            {canAssign && !assigningSublead && (
                                <button onClick={() => setAssigningSublead(true)} className="text-xs text-blue-500 hover:text-blue-700 font-medium">
                                    {sublead ? 'Change' : 'Assign'}
                                </button>
                            )}
                        </div>
                        {assigningSublead ? (
                            <div className="space-y-2">
                                <select
                                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                                    defaultValue={sublead?.id || ''}
                                    onChange={e => handleAssignSublead(e.target.value)}
                                >
                                    <option value="">— Unassign —</option>
                                    {deptMembers.filter(m => m.memberType === 'Serving').map(m => (
                                        <option key={m.id} value={m.id}>{m.name}</option>
                                    ))}
                                </select>
                                <button onClick={() => setAssigningSublead(false)} className="text-xs text-gray-400 hover:text-gray-600">Cancel</button>
                            </div>
                        ) : sublead ? (
                            <div onClick={() => openEdit(sublead)} className="cursor-pointer hover:bg-blue-50 rounded-lg p-2 -m-2 transition-colors">
                                <p className="text-lg font-semibold text-gray-800">{sublead.name}</p>
                                <p className="text-sm text-gray-500">{sublead.phone}</p>
                                {sublead.email && <p className="text-sm text-gray-500">{sublead.email}</p>}
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400">No sublead assigned</p>
                        )}
                    </div>
                </div>

                {/* Members table */}
                <div className="rounded-xl bg-white shadow-sm">
                    <div className="border-b border-gray-200 px-6 py-4">
                        <h3 className="text-lg font-semibold text-gray-800">Members</h3>
                    </div>

                    {deptMembers.length === 0 ? (
                        <div className="px-6 py-12 text-center text-gray-400">
                            No members in this department yet.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">
                                        <th className="px-4 md:px-6 py-3 font-medium">Name</th>
                                        <th className="hidden md:table-cell px-6 py-3 font-medium">Type</th>
                                        <th className="px-4 md:px-6 py-3 font-medium">Phone</th>
                                        <th className="hidden md:table-cell px-6 py-3 font-medium">Email</th>
                                        <th className="px-4 md:px-6 py-3 font-medium">Status</th>
                                        <th className="hidden md:table-cell px-6 py-3 font-medium">All Departments</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {deptMembers.map((m, idx) => (
                                        <tr
                                            key={m.id}
                                            onClick={() => openEdit(m)}
                                            className={`border-b border-gray-100 cursor-pointer transition-colors hover:bg-blue-50
                                                ${idx % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}
                                        >
                                            <td className="px-4 md:px-6 py-3 font-medium text-gray-800">{m.name}</td>
                                            <td className="hidden md:table-cell px-6 py-3 text-gray-600">{m.memberType}</td>
                                            <td className="px-4 md:px-6 py-3 text-gray-600">{m.phone}</td>
                                            <td className="hidden md:table-cell px-6 py-3 text-gray-600">{m.email || '—'}</td>
                                            <td className="px-4 md:px-6 py-3">
                                                <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium
                                                    ${m.status === 'Active'
                                                        ? 'bg-green-50 text-green-600 border border-green-200'
                                                        : 'bg-red-50 text-red-500 border border-red-200'
                                                    }`}>
                                                    {m.status}
                                                </span>
                                            </td>
                                            <td className="hidden md:table-cell px-6 py-3">
                                                <div className="flex flex-wrap gap-1">
                                                    {m.departments.map(d => (
                                                        <span key={d} className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-600 border border-blue-100">
                                                            {d}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {showForm && (
                    <MemberForm onClose={closeForm} existingMember={editingMember} />
                )}
            </div>
        )
    }

    // ── Cards grid view: all departments ────────────────────────
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl md:text-2xl font-semibold text-blue-900">Departments</h2>
                    <p className="text-sm text-gray-500 mt-0.5">Select a department to view its members</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors w-full sm:w-auto"
                >
                    + Add Member
                </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {DEPARTMENTS.map(dept => {
                    const count = members.filter(m => m.departments.includes(dept)).length
                    const roles = departmentRoles[dept] || {}
                    const lead = roles.lead || null

                    return (
                        <button
                            key={dept}
                            onClick={() => setActiveDept(dept)}
                            className="text-left rounded-xl bg-white border border-gray-200 p-5 shadow-sm hover:shadow-md hover:border-blue-300 transition-all group"
                        >
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-base font-semibold text-gray-800 group-hover:text-blue-700 transition-colors">
                                    {dept}
                                </h3>
                                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600 border border-blue-100">
                                    {count}
                                </span>
                            </div>
                            <div className="text-sm text-gray-500">
                                {lead ? (
                                    <span>Lead: <span className="text-gray-700 font-medium">{lead.name}</span></span>
                                ) : (
                                    <span className="text-gray-400">No lead assigned</span>
                                )}
                            </div>
                        </button>
                    )
                })}
            </div>

            {showForm && (
                <MemberForm onClose={closeForm} existingMember={editingMember} />
            )}
        </div>
    )
}

export default DepartmentsPage
