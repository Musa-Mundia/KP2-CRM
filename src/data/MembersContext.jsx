
import { useState, useMemo, useCallback, useEffect, useContext } from 'react'
import { MembersContext, seedMembers } from './constants'
import { buildSeedRecords, getRecentWeeks, computeAbsentStreak } from './attendanceHelpers'
import * as api from './api'
import { MessageContext } from './MessageContext'

export function MembersProvider({ children }) {
    // Get resolvedMemberIds from MessageContext if available
    let resolvedMemberIds = new Set()
    try {
        const msgCtx = useContext(MessageContext)
        if (msgCtx && msgCtx.resolvedMemberIds) {
            resolvedMemberIds = msgCtx.resolvedMemberIds
        }
    } catch {}
    const [members, setMembers] = useState([])
    const [attendanceRecords, setAttendanceRecords] = useState([])
    const [registers, setRegisters] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // ── Fetch from API on mount, fall back to seed data ─────────
    useEffect(() => {
        let cancelled = false
        let retryTimer = null

        async function load(attempt = 0) {
            try {
                const [apiMembers, apiAttendance, apiRegisters] = await Promise.all([
                    api.fetchMembers(),
                    api.fetchAttendance(),
                    api.fetchRegisters(),
                ])
                if (cancelled) return
                setMembers(apiMembers.length > 0 ? apiMembers : seedMembers)
                setAttendanceRecords(apiAttendance.length > 0 ? apiAttendance : buildSeedRecords(seedMembers))
                setRegisters(apiRegisters)
                setError(null)
            } catch (err) {
                if (cancelled) return
                console.warn('API unavailable, using seed data:', err.message)
                setMembers(seedMembers)
                setAttendanceRecords(buildSeedRecords(seedMembers))
                setRegisters([])
                setError(err.message)
                // Auto-retry once after 5s — handles npm run dev startup race
                // (Vite loads ~1s, MongoDB Atlas connects ~4s)
                if (attempt === 0) {
                    retryTimer = setTimeout(() => { if (!cancelled) load(1) }, 5000)
                }
                return
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        load()
        return () => {
            cancelled = true
            clearTimeout(retryTimer)
        }
    }, [])

    // ── Member CRUD ──────────────────────────────────────────────
    async function addMember(member) {
        try {
            const created = await api.createMember(member)
            setMembers(prev => [...prev, created])
            return created
        } catch (err) {
            console.error('Failed to create member:', err)
            // Fallback: add locally with temp id
            const fallback = { ...member, id: `temp_${Date.now()}` }
            setMembers(prev => [...prev, fallback])
            return fallback
        }
    }

    async function updateMember(id, updates) {
        try {
            const updated = await api.updateMember(id, updates)
            setMembers(prev => prev.map(m => m.id === id ? updated : m))
        } catch (err) {
            console.error('Failed to update member:', err)
            setMembers(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m))
        }
    }

    async function deleteMember(id, actor = {}) {
        // Only remove from local state AFTER the server confirms the delete, and
        // rethrow on failure so the caller can surface an error (finding B1).
        // Previously this swallowed API errors and removed the member anyway, so a
        // failed delete looked successful and the member reappeared on reload.
        await api.deleteMember(id, actor)
        setMembers(prev => prev.filter(m => m.id !== id))
    }

    // ── Attendance records ───────────────────────────────────────
    const toggleAttendance = useCallback(async (memberId, weekOf, day) => {
        // Optimistic local update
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

        try {
            await api.toggleAttendance({ memberId, weekOf, day })
        } catch (err) {
            console.error('Failed to toggle attendance:', err)
        }
    }, [])

    const getAttendance = useCallback((memberId, weekOf, day) => {
        const rec = attendanceRecords.find(
            r => r.memberId === memberId && r.weekOf === weekOf && r.day === day
        )
        return rec ? rec.present : false
    }, [attendanceRecords])

    // ── Registers ────────────────────────────────────────────────
    async function createRegister({ name, serviceDay, date }) {
        try {
            const reg = await api.createRegister({ name, serviceDay, date })
            setRegisters(prev => [...prev, reg])
            return reg
        } catch (err) {
            console.error('Failed to create register:', err)
            const fallback = { id: `temp_${Date.now()}`, name, serviceDay, date, memberIds: [] }
            setRegisters(prev => [...prev, fallback])
            return fallback
        }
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

    async function deleteRegister(registerId) {
        try {
            await api.deleteRegister(registerId)
        } catch (err) {
            console.error('Failed to delete register:', err)
        }
        setRegisters(prev => prev.filter(r => r.id !== registerId))
    }

    const refreshMembers = useCallback(async () => {
        try {
            const [apiMembers, apiAttendance, apiRegisters] = await Promise.all([
                api.fetchMembers(),
                api.fetchAttendance(),
                api.fetchRegisters(),
            ])
            setMembers(apiMembers.length > 0 ? apiMembers : seedMembers)
            setAttendanceRecords(apiAttendance.length > 0 ? apiAttendance : buildSeedRecords(seedMembers))
            setRegisters(apiRegisters)
            setError(null)
        } catch (err) {
            console.warn('API refresh failed, keeping existing data:', err.message)
        }
    }, [])

    // ── Computed: absent members ─────────────────────────────────
    const weeks = useMemo(() => getRecentWeeks(6), [])

    const absentMembers = useMemo(() => {
        const twoWeeksAgo = new Date()
        twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14)
        return members.filter(m => {
            if (resolvedMemberIds.has(m.id)) return false
            if (!m.lastAttendance) return true
            return new Date(m.lastAttendance) < twoWeeksAgo
        })
    }, [members, resolvedMemberIds])

    const absentStreak = useMemo(
        () => computeAbsentStreak(members, attendanceRecords, weeks).filter(m => !resolvedMemberIds.has(m.id)),
        [members, attendanceRecords, weeks, resolvedMemberIds]
    )

    const value = {
        members, addMember, updateMember, deleteMember,
        absentMembers, absentStreak,
        attendanceRecords, toggleAttendance, getAttendance,
        registers, createRegister, addToRegister, removeFromRegister, deleteRegister,
        loading, error, refreshMembers,
    }

    return (
        <MembersContext.Provider value={value}>
            {children}
        </MembersContext.Provider>
    )
}
