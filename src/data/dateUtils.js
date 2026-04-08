export function timeAgo(dateString) {
    const now = new Date()
    const date = new Date(dateString)
    const seconds = Math.floor((now - date) / 1000)

    if (seconds < 60) return 'just now'
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    const days = Math.floor(seconds / 86400)
    if (days === 1) return '1 day ago'
    return `${days} days ago`
}

export function formatDateTime(dateString) {
    const d = new Date(dateString)
    return d.toLocaleDateString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
    }) + '  ·  ' + d.toLocaleTimeString('en-GB', {
        hour: '2-digit', minute: '2-digit',
    })
}
