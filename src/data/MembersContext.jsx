import { useState, useMemo, useCallback } from 'react'
import { MembersContext, seedMembers } from './constants'
import { buildSeedRecords, getRecentWeeks, computeAbsentStreak } from './attendanceHelpers'

let nextId = seedMembers.length + 1
let nextRegisterId = 1

export function MembersProvider({ children }) {
    const [members, setMembers] = useState(seedMembers)
    const [attendanceRecords, setAttendanceRecords] = useState(() => buildSeedRecords(seedMembers))
    const [registers, setRegisters] = useState([])

    // ── Member CRUD ──────────────────────────────────────────────
    function addMember(member) {
        const newMember = { ...member, id: nextId++ }
        setMembers(prev => [...prev, newMember])
        return newMember
    }

    function updateMember(id, updates) {
        setMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m))
    }

    function deleteMember(id) {
        setMembers(prev => prev.filter(m => m.id !== id))
    }

    // ── Attendance records ───────────────────────────────────────
    const toggleAttendance = useCallback((memberId, weekOf, day) => {
        setAttendanceRecords(prev => {
            const idx = prev.findIndex(
                r => r.memberId === memberId && r.weekOf === weekOf && r.day === day
            )
            if (idx >= 0) {
                const updated = [...prev]
                updated[idx] = { ...updated[idx], present: !updated[idx].present }
                return updated
            }
            return [...prev, { memberId, weekOf, day, present: true }]
        })
    }, [])

    const getAttendance = useCallback((memberId, weekOf, day) => {
        const rec = attendanceRecords.find(
            r => r.memberId === memberId && r.weekOf === weekOf && r.day === day
        )
        return rec ? rec.present : false
    }, [attendanceRecords])

    // ── Registers ────────────────────────────────────────────────
    function createRegister({ name, serviceDay, date }) {
        const reg = { id: nextRegisterId++, name, serviceDay, date, memberIds: [] }
        setRegisters(prev => [...prev, reg])
        return reg
    }

    function addToRegister(registerId, memberId) {
        setRegisters(prev => prev.map(r =>
            r.id === registerId && !r.memberIds.includes(memberId)
                ? { ...r, memberIds: [...r.memberIds, memberId] }
                : r
        ))
    }

    function removeFromRegister(registerId, memberId) {
        setRegisters(prev => prev.map(r =>
            r.id === registerId
                ? { ...r, memberIds: r.memberIds.filter(id => id !== memberId) }
                : r
        ))
    }

    function deleteRegister(registerId) {
        setRegisters(prev => prev.filter(r => r.id !== registerId))
    }

    // ── Computed: absent members ─────────────────────────────────
    const weeks = useMemo(() => getRecentWeeks(6), [])

    const absentMembers = useMemo(() => {
        const twoWeeksAgo = new Date()
        twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14)
        return members.filter(m => {
            if (!m.lastAttendance) return true
            return new Date(m.lastAttendance) < twoWeeksAgo
        })
    }, [members])

    const absentStreak = useMemo(
        () => computeAbsentStreak(members, attendanceRecords, weeks),
        [members, attendanceRecords, weeks]
    )

    const value = {
        members, addMember, updateMember, deleteMember,
        absentMembers, absentStreak,
        attendanceRecords, toggleAttendance, getAttendance,
        registers, createRegister, addToRegister, removeFromRegister, deleteRegister,
    }

    return (
        <MembersContext.Provider value={value}>
            {children}
        </MembersContext.Provider>
    )
}
