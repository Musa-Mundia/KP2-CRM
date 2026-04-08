import { SERVICE_DAYS } from './constants'

/** Get the Monday of the week containing `date` */
export function getWeekStart(date) {
    const d = new Date(date)
    const day = d.getDay()
    const diff = d.getDate() - day + (day === 0 ? -6 : 1)
    d.setDate(diff)
    d.setHours(0, 0, 0, 0)
    return d
}

/** Format a Date as YYYY-MM-DD */
export function fmt(date) {
    return date.toISOString().split('T')[0]
}

/** Build the last N week-start dates (Monday of each week) */
export function getRecentWeeks(count = 6) {
    const weeks = []
    const now = new Date()
    for (let i = 0; i < count; i++) {
        const d = new Date(now)
        d.setDate(d.getDate() - i * 7)
        weeks.push(getWeekStart(d))
    }
    return weeks.reverse()
}

/** Generate seed attendance records for all members over 6 weeks */
export function buildSeedRecords(members) {
    const weeks = getRecentWeeks(6)
    const records = []
    for (const member of members) {
        for (const week of weeks) {
            for (const day of SERVICE_DAYS) {
                records.push({
                    memberId: member.id,
                    weekOf: fmt(week),
                    day,
                    present: Math.random() > 0.3,
                })
            }
        }
    }
    return records
}

/** Compute members absent 2+ consecutive weeks across both services */
export function computeAbsentStreak(members, records, weeks) {
    const lastTwoWeeks = weeks.slice(-2).map(w => fmt(w))
    return members.filter(member =>
        lastTwoWeeks.every(week =>
            SERVICE_DAYS.every(day => {
                const rec = records.find(
                    r => r.memberId === member.id && r.weekOf === week && r.day === day
                )
                return !rec || !rec.present
            })
        )
    )
}
