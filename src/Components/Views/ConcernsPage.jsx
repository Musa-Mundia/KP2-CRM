import { useState } from 'react'
import ConcernsPanel from './ConcernsPanel'
import ConcernForm from './ConcernForm'

const TABS = [
    { key: 'active', label: 'Active Requests' },
    { key: 'raise', label: 'Raise a Concern' },
]

function ConcernsPage() {
    const [activeTab, setActiveTab] = useState('active')

    function handleSaved() {
        setActiveTab('active')
    }

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-semibold text-blue-900">Concerns</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                    View active concerns or raise a new one
                </p>
            </div>

            <div className="flex gap-2">
                {TABS.map(tab => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`rounded-full px-4 py-1.5 text-sm font-medium border transition-colors
                            ${activeTab === tab.key
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-white text-gray-600 border-gray-200 hover:border-blue-400'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {activeTab === 'active' && <ConcernsPanel />}

            {activeTab === 'raise' && (
                <ConcernForm
                    inline
                    onClose={() => setActiveTab('active')}
                    onSaved={handleSaved}
                />
            )}
        </div>
    )
}

export default ConcernsPage
