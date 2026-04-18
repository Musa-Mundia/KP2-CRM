import { useState, useEffect, useCallback } from 'react'
import * as api from './api'

export function useDepartmentRoles() {
    const [departmentRoles, setDepartmentRoles] = useState({})
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let cancelled = false
        api.fetchDepartmentRoles()
            .then(roles => {
                if (cancelled) return
                const map = {}
                for (const r of roles) {
                    map[r.department] = { lead: r.lead, sublead: r.sublead, id: r.id }
                }
                setDepartmentRoles(map)
            })
            .catch(err => console.warn('Failed to fetch department roles:', err))
            .finally(() => { if (!cancelled) setLoading(false) })
        return () => { cancelled = true }
    }, [])

    const assignRole = useCallback(async (department, updates) => {
        try {
            const result = await api.updateDepartmentRole(department, updates)
            setDepartmentRoles(prev => ({
                ...prev,
                [department]: { lead: result.lead, sublead: result.sublead, id: result.id },
            }))
            return result
        } catch (err) {
            console.error('Failed to assign role:', err)
            throw err
        }
    }, [])

    return { departmentRoles, assignRole, loading }
}
