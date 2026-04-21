import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useMembers } from '../../data/useMembers'
import MemberForm from '../MemberForm/MemberForm'
import MemberDetailPage from '../Views/MemberDetailPage'
import searchIcon from '../../assets/search-loading-svgrepo-com.svg'
import { CONTACT_TYPES } from '../../data/constants'

function primaryContact(m) {
    if (m.phone) return m.phone
    const first = m.contactInfo?.[0]
    if (!first) return '—'
    const label = CONTACT_TYPES.find(t => t.value === first.type)?.label || first.type
    return `${label}: ${first.value}`
}

const PAGE_SIZE = 30

function AllMembersPage({ readOnly = false }) {
    const [searchParams] = useSearchParams()
    const { members } = useMembers()
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)
    const [showForm, setShowForm] = useState(false)
    const [selectedMember, setSelectedMember] = useState(null)
    const [statusFilter, setStatusFilter] = useState(searchParams.get('statusFilter') ?? 'all')
    const [attendanceFilter, setAttendanceFilter] = useState(searchParams.get('attendanceFilter') ?? 'all')

    useEffect(() => {
        const sf = searchParams.get('statusFilter')
        const af = searchParams.get('attendanceFilter')
        setSearch('')
        setPage(1)
        setSelectedMember(null)
        if (sf) setStatusFilter(sf)
        else setStatusFilter('all')
        if (af) setAttendanceFilter(af)
        else setAttendanceFilter('all')
    }, [searchParams])

    const baseMembers = useMemo(
        () => readOnly ? members.filter(m => m.memberType === 'Congregation') : members,
        [members, readOnly]
    )

    const twoWeeksAgo = useMemo(() => {
        const date = new Date()
        date.setDate(date.getDate() - 14)
        return date
    }, [])

    const filtered = useMemo(() => {
        let list = [...baseMembers]

        if (statusFilter !== 'all') {
            list = list.filter(m => m.status === statusFilter)
        }

        if (attendanceFilter === 'absent2Weeks') {
            list = list.filter(m => !m.lastAttendance || new Date(m.lastAttendance) < twoWeeksAgo)
        }

        if (search.trim()) {
            const q = search.toLowerCase()
            list = list.filter(m =>
                m.name.toLowerCase().includes(q) ||
                m.email?.toLowerCase().includes(q) ||
                m.phone.includes(q) ||
                m.memberType.toLowerCase().includes(q)
            )
        }
        return list
    }, [baseMembers, search, statusFilter, attendanceFilter, twoWeeksAgo])

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
    const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)

    function handleSearch(e) {
        setSearch(e.target.value)
        setPage(1)
    }

    function clearFilters() {
        setStatusFilter('all')
        setAttendanceFilter('all')
        setSearch('')
        setPage(1)
    }

    const hasActiveFilters = statusFilter !== 'all' || attendanceFilter !== 'all'

    // ── Detail view ──
    if (selectedMember) {
        return (
            <MemberDetailPage
                member={selectedMember}
                onBack={() => setSelectedMember(null)}
                onMemberUpdated={() => setSelectedMember(null)}
                readOnly={readOnly}
            />
        )
    }

    // ── List view ──
    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-xl md:text-2xl font-semibold text-blue-900">{readOnly ? 'Congregation' : 'All Members'}</h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                        {readOnly
                            ? `${baseMembers.length} congregation member${baseMembers.length !== 1 ? 's' : ''}`
                            : `Every church member — serving and congregation (${members.length} total)`}
                    </p>
                </div>
                {!readOnly && (
                <button
                    onClick={() => setShowForm(true)}
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors w-full sm:w-auto"
                >
                    + Add Member
                </button>
                )}
            </div>

            <div className="rounded-xl bg-white shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-200 px-4 sm:px-6 py-4">
                    <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm text-gray-500">{filtered.length} member{filtered.length !== 1 ? 's' : ''}</p>
                        {attendanceFilter === 'absent2Weeks' && (
                            <span className="rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-600">
                                Absent 2+ weeks
                            </span>
                        )}
                        {statusFilter !== 'all' && (
                            <span className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-600">
                                Status: {statusFilter}
                            </span>
                        )}
                        {hasActiveFilters && (
                            <button
                                onClick={clearFilters}
                                className="rounded-full border border-gray-200 bg-white px-2.5 py-0.5 text-xs font-medium text-gray-600 transition-colors hover:bg-gray-100"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                    <div className="relative">
                        <img
                            src={searchIcon}
                            alt=""
                            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                        />
                        <input
                            type="text"
                            placeholder="Search by name, type, email..."
                            value={search}
                            onChange={handleSearch}
                            className="w-full sm:w-64 rounded-lg border border-gray-200 py-1.5 pl-10 pr-3 text-sm text-gray-600 focus:border-blue-500 focus:outline-none"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">
                                <th className="px-4 md:px-6 py-3 font-medium">Name</th>
                                <th className="hidden md:table-cell px-6 py-3 font-medium">Type</th>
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
                                        onClick={() => setSelectedMember(m)}
                                        className={`border-b border-gray-200 transition-colors cursor-pointer hover:bg-blue-50
                                            ${idx % 2 === 1 ? 'bg-gray-50' : 'bg-white'}`}
                                    >
                                        <td className="px-4 md:px-6 py-3 font-medium text-gray-800">{m.name}</td>
                                        <td className="hidden md:table-cell px-6 py-3">
                                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium
                                                ${m.memberType === 'Serving'
                                                    ? 'bg-blue-50 text-blue-600 border border-blue-200'
                                                    : 'bg-gray-50 text-gray-600 border border-gray-200'
                                                }`}>
                                                {m.memberType}
                                            </span>
                                        </td>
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
            </div>

            {!readOnly && showForm && (
                <MemberForm onClose={() => setShowForm(false)} existingMember={null} />
            )}
        </div>
    )
}

export default AllMembersPage
