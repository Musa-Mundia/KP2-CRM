import { MEMBER_CATEGORIES } from '../../data/constants'

function PrintRegister({ register, members }) {
    const registerMembers = members.filter(m => register.memberIds.includes(m.id))

    const dateStr = new Date(register.date).toLocaleDateString('en-GB', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })

    return (
        <div className="print-only print-register">
            <div style={{ padding: '24px', fontFamily: 'Arial, sans-serif' }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <h1 style={{ fontSize: '22px', fontWeight: 'bold', marginBottom: '4px' }}>ChurchCRM</h1>
                    <h2 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '2px' }}>{register.name}</h2>
                    <p style={{ fontSize: '13px', color: '#666' }}>{dateStr} &mdash; {register.serviceDay} Service</p>
                </div>

                {/* Register table */}
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
                    <thead>
                        <tr>
                            <th style={{ border: '1px solid #333', padding: '8px', width: '40px', textAlign: 'center' }}>#</th>
                            <th style={{ border: '1px solid #333', padding: '8px', textAlign: 'left' }}>Name</th>
                            <th style={{ border: '1px solid #333', padding: '8px', textAlign: 'left' }}>Category</th>
                            <th style={{ border: '1px solid #333', padding: '8px', width: '120px', textAlign: 'center' }}>Present</th>
                            <th style={{ border: '1px solid #333', padding: '8px', width: '160px', textAlign: 'center' }}>Signature</th>
                        </tr>
                    </thead>
                    <tbody>
                        {registerMembers.map((m, idx) => {
                            const cat = MEMBER_CATEGORIES.find(c => c.value === m.category)
                            return (
                                <tr key={m.id}>
                                    <td style={{ border: '1px solid #333', padding: '8px', textAlign: 'center' }}>{idx + 1}</td>
                                    <td style={{ border: '1px solid #333', padding: '8px' }}>{m.name}</td>
                                    <td style={{ border: '1px solid #333', padding: '8px' }}>{cat?.label || 'Normal Members'}</td>
                                    <td style={{ border: '1px solid #333', padding: '8px' }}></td>
                                    <td style={{ border: '1px solid #333', padding: '8px' }}></td>
                                </tr>
                            )
                        })}
                        {/* Extra empty rows for walk-ins */}
                        {[...Array(5)].map((_, i) => (
                            <tr key={`empty-${i}`}>
                                <td style={{ border: '1px solid #333', padding: '8px', textAlign: 'center' }}>{registerMembers.length + i + 1}</td>
                                <td style={{ border: '1px solid #333', padding: '8px' }}></td>
                                <td style={{ border: '1px solid #333', padding: '8px' }}></td>
                                <td style={{ border: '1px solid #333', padding: '8px' }}></td>
                                <td style={{ border: '1px solid #333', padding: '8px' }}></td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {/* Footer */}
                <div style={{ marginTop: '24px', fontSize: '12px', color: '#666', display: 'flex', justifyContent: 'space-between' }}>
                    <span>Total registered: {registerMembers.length}</span>
                    <span>Printed: {new Date().toLocaleDateString('en-GB')}</span>
                </div>
            </div>
        </div>
    )
}

export default PrintRegister
