import { createContext, useState, useEffect, useCallback, useMemo } from 'react'
import { useUser } from './useUser'
import * as api from './api'

export const ConcernContext = createContext(null)

export function ConcernProvider({ children }) {
    const { user, role, department } = useUser()
    const [concerns, setConcerns] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    useEffect(() => {
        if (!user) return
        let cancelled = false
        async function load() {
            try {
                const data = await api.fetchConcerns({
                    userName: user.name,
                    userRole: role,
                    userDepartment: department || '',
                })
                if (!cancelled) {
                    setConcerns(data)
                    setError(null)
                }
            } catch (err) {
                if (!cancelled) setError(err.message)
            } finally {
                if (!cancelled) setLoading(false)
            }
        }
        load()
        return () => { cancelled = true }
    }, [user, role, department])

    const createConcern = useCallback(async (concernData) => {
        const saved = await api.createConcern(concernData)
        setConcerns(prev => [saved, ...prev])
        return saved
    }, [])

    const updateConcern = useCallback(async (id, updates) => {
        const updated = await api.updateConcern(id, updates)
        setConcerns(prev => prev.map(c => c.id === id ? updated : c))
        return updated
    }, [])

    const escalateConcern = useCallback(async (id, escalation) => {
        const updated = await api.escalateConcern(id, escalation)
        setConcerns(prev => prev.map(c => c.id === id ? updated : c))
        return updated
    }, [])

    const resolveConcern = useCallback(async (id, resolution) => {
        const updated = await api.resolveConcern(id, resolution)
        setConcerns(prev => prev.map(c => c.id === id ? updated : c))
        return updated
    }, [])

    const deleteConcern = useCallback(async (id) => {
        await api.deleteConcern(id)
        setConcerns(prev => prev.filter(c => c.id !== id))
    }, [])

    const openConcernCount = useMemo(
        () => concerns.filter(c => c.status === 'open' || c.status === 'under_review').length,
        [concerns]
    )

    const value = {
        concerns, loading, error,
        createConcern, updateConcern, escalateConcern, resolveConcern, deleteConcern,
        openConcernCount,
    }

    return (
        <ConcernContext.Provider value={value}>
            {children}
        </ConcernContext.Provider>
    )
}
