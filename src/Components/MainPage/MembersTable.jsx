import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMembers } from '../../data/useMembers'
import MemberForm from '../MemberForm/MemberForm'
import searchIcon from '../../assets/search-loading-svgrepo-com.svg'
import { CONTACT_TYPES } from '../../data/constants'

function primaryContact(m) {
    if (m.phone) return m.phone
    const first = m.contactInfo?.[0]
    if (!first) return '—'
    const label = CONTACT_TYPES.find(t => t.value === first.type)?.label || first.type
    return `${label}: ${first.value}`
}

const PAGE_SIZE = 8

function MembersTable() {
    const [searchParams] = useSearchParams()
    const { members } = useMembers()
    const [search, setSearch] = useState('')
    const [sortOrder, setSortOrder] = useState('Newest')
    const [page, setPage] = useState(1)
    const [showForm, setShowForm] = useState(false)
    const [editingMember, setEditingMember] = useState(null)
    const [statusFilter, setStatusFilter] = useState(searchParams.get('statusFilter') ?? 'all')

    useEffect(() => {
        const sf = searchParams.get('statusFilter')
        setSearch('')
        setPage(1)
        if (sf) setStatusFilter(sf)
        else setStatusFilter('all')
    }, [searchParams])

    const filtered = useMemo(() => {
        let list = [...members]

        if (statusFilter !== 'all') {
            list = list.filter(m => m.status === statusFilter)
        }

        if (search.trim()) {
            const q = search.toLowerCase()
            list = list.filter(m =>
                m.name.toLowerCase().includes(q) ||
                m.email?.toLowerCase().includes(q) ||
                m.phone.includes(q) ||
                m.departments.some(d => d.toLowerCase().includes(q))
            )
        }

        list.sort((a, b) => sortOrder === 'Newest' ? b.id - a.id : a.id - b.id)

        return list
    }, [members, search, sortOrder, statusFilter])

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    function handleSearch(e) {
        setSearch(e.target.value)
        setPage(1)
    }

    function openEdit(member) {
        setEditingMember(member)
        setShowForm(true)
    }

    function closeForm() {
        setShowForm(false)
        setEditingMember(null)
    }

    function clearFilters() {
        setStatusFilter('all')
        setSearch('')
        setPage(1)
    }

    return (
        <div className="rounded-xl bg-white shadow-sm">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-300 px-4 sm:px-8 py-5 sm:py-7">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800">All Members</h3>
                    <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm text-blue-600">{members.filter(m => m.status === 'Active').length} Active Members</p>
                        {statusFilter !== 'all' && (
                            <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600">
                                Showing: {statusFilter}
                            </span>
                        )}
                        {statusFilter !== 'all' && (
                            <button
                                onClick={clearFilters}
                                className="rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-4 flex-wrap">
                    <div className="relative flex-1 sm:flex-none">
                        <img
                            src={searchIcon}
                            alt=""
                            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                        />
                        <input
                            type="text"
                            placeholder="Search"
                            value={search}
                            onChange={handleSearch}
                            className="w-full sm:w-auto rounded-lg border border-gray-200 py-1.5 pl-10 pr-3 text-sm text-gray-600 focus:border-blue-500 focus:outline-none"
                        />
                    </div>
                    <select
                        value={sortOrder}
                        onChange={e => setSortOrder(e.target.value)}
                        className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm text-gray-600 focus:outline-none"
                    >
                        <option>Newest</option>
                        <option>Oldest</option>
                    </select>
                    <button
                        onClick={() => setShowForm(true)}
                        className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-blue-700 transition-colors whitespace-nowrap"
                    >
                        + Add Member
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b border-gray-300 text-xs uppercase text-gray-400">
                            <th className="px-4 md:px-6 py-3 font-medium">Member Name</th>
                            <th className="px-4 md:px-6 py-3 font-medium">Type</th>
                            <th className="px-4 md:px-6 py-3 font-medium">Contact</th>
                            <th className="hidden md:table-cell px-6 py-3 font-medium">Email</th>
                            <th className="hidden md:table-cell px-6 py-3 font-medium">Departments</th>
                            <th className="px-4 md:px-6 py-3 font-medium">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {paged.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-gray-400">
                                    No members found.
                                </td>
                            </tr>
                        ) : (
                            paged.map((m, idx) => (
                                <tr
                                    key={m.id}
                                    onClick={() => openEdit(m)}
                                    className={`border-b border-gray-200 cursor-pointer transition-colors hover:bg-blue-50
                                        ${idx % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}
                                >
                                    <td className="px-4 md:px-6 py-3 font-medium text-gray-800">{m.name}</td>
                                    <td className="px-4 md:px-6 py-3 text-gray-600">{m.memberType}</td>
                                    <td className="px-4 md:px-6 py-3 text-gray-600">{primaryContact(m)}</td>
                                    <td className="hidden md:table-cell px-6 py-3 text-gray-600">{m.email || '—'}</td>
                                    <td className="hidden md:table-cell px-6 py-3">
                                        <div className="flex flex-wrap gap-1">
                                            {m.departments.length > 0
                                                ? m.departments.map(d => (
                                                    <span key={d} className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-600 border border-blue-100">
                                                        {d}
                                                    </span>
                                                ))
                                                : <span className="text-gray-400 text-xs">—</span>
                                            }
                                        </div>
                                    </td>
                                    <td className="px-4 md:px-6 py-3">
                                        <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium
                                            ${m.status === 'Active'
                                                ? 'bg-green-50 text-green-600 border border-green-200'
                                                : 'bg-red-50 text-red-500 border border-red-200'
                                            }`}>
                                            {m.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-100 px-4 sm:px-6 py-3">
                <p className="text-xs text-gray-400">
                    Showing {filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1} to{' '}
                    {Math.min(page * PAGE_SIZE, filtered.length)} of {filtered.length} entries
                </p>
                <div className="flex items-center gap-1">
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="rounded px-2 py-1 text-sm text-gray-400 hover:bg-gray-100 disabled:opacity-40"
                    >
                        &lt;
                    </button>
                    {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(n => (
                        <button
                            key={n}
                            onClick={() => setPage(n)}
                            className={`rounded px-2.5 py-1 text-sm font-medium
                                ${n === page
                                    ? 'bg-blue-600 text-white'
                                    : 'text-gray-500 hover:bg-gray-100'
                                }`}
                        >
                            {n}
                        </button>
                    ))}
                    {totalPages > 5 && <span className="text-gray-400 px-1">…</span>}
                    <button
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="rounded px-2 py-1 text-sm text-gray-400 hover:bg-gray-100 disabled:opacity-40"
                    >
                        &gt;
                    </button>
                </div>
            </div>

            {/* Form modal */}
            {showForm && (
                <MemberForm onClose={closeForm} existingMember={editingMember} />
            )}
        </div>
    )
}

export default MembersTable
