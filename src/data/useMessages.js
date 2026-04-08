import { useContext } from 'react'
import { MessageContext } from './MessageContext'

export function useMessages() {
    const ctx = useContext(MessageContext)
    if (!ctx) throw new Error('useMessages must be used within a MessageProvider')
    return ctx
}
