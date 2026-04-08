import { useContext } from 'react'
import { MembersContext } from './constants'

export function useMembers() {
    const ctx = useContext(MembersContext)
    if (!ctx) throw new Error('useMembers must be used within MembersProvider')
    return ctx
}
