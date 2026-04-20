import { useContext } from 'react'
import { ConcernContext } from './ConcernContext'

export function useConcerns() {
    const ctx = useContext(ConcernContext)
    if (!ctx) throw new Error('useConcerns must be used within a ConcernProvider')
    return ctx
}
