import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ROLES, ROLE_LABELS, ROLES_REQUIRING_DEPARTMENT } from '../../data/roles'
import { DEPARTMENTS } from '../../data/constants'
import { devLogin } from '../../data/api'
import DoveLogo from '../../assets/DoveLogo'

// TODO: Replace with AWS Cognito / Amplify Auth
// import { signIn } from 'aws-amplify/auth'
async function authenticateUser(username, password) {
    // Placeholder — swap this body for AWS Cognito call:
    //   const { isSignedIn, nextStep } = await signIn({ username, password })
    return { success: true }
}

// Quick-login presets for testing (without needing to set up Cognito users) 
const TEST_PRESETS = [
    { label: 'System Admin',       name: 'Admin',           role: ROLES.SYSTEM_ADMIN,       department: null },
    { label: 'Org Head',           name: 'Pastor James',    role: ROLES.ORG_HEAD,           department: null },
    { label: 'Admin Dept',         name: 'Priya Patel',     role: ROLES.ADMIN_DEPT,         department: null },
    { label: 'Leader (Media)',     name: 'Marvin McKinney', role: ROLES.LEADER,             department: 'Media' },
    { label: 'Leader (Music)',     name: 'Jane Cooper',     role: ROLES.LEADER,             department: 'Music Ministry' },
    { label: 'NB Leader',         name: 'Sarah Thompson',  role: ROLES.NB_LEADER,          department: 'New Believers' },
    { label: 'NB Member',         name: 'Samuel Adams',    role: ROLES.NB_MEMBER,          department: 'New Believers' },
    { label: 'Follow-Up Leader',  name: 'Rebecca Phillips', role: ROLES.FOLLOWUP_LEADER,   department: 'Follow Up' },
    { label: 'Follow-Up Member',  name: 'Emmanuel Grant',  role: ROLES.FOLLOWUP_MEMBER,    department: 'Follow Up' },
]

function LoginPage({ onLogin, onCognitoLogin }) {
    const [userName, setUserName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [role, setRole] = useState(ROLES.SYSTEM_ADMIN)
    const [department, setDepartment] = useState(DEPARTMENTS[0])
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const needsDepartment = ROLES_REQUIRING_DEPARTMENT.includes(role)

    async function quickLogin(preset) {
        setLoading(true)
        setError('')
        try {
            await devLogin(preset.name, preset.role, preset.department)
            if (onLogin) onLogin(preset.name, preset.role, preset.department)
        } catch (err) {
            console.error('Quick login error:', err)
            // Fall back to local-only login if server is unreachable
            if (onLogin) onLogin(preset.name, preset.role, preset.department)
        } finally {
            setLoading(false)
        }
    }

    async function submit(e) {
        e.preventDefault()

        if (!userName || !password) {
            setError('Please enter both username and password')
            return
        }

        if (needsDepartment && !department) {
            setError('Please select a department')
            return
        }

        setLoading(true)
        setError('')

        try {
            const res = await authenticateUser(userName, password)

            if (res.success) {
                const dept = needsDepartment ? department : null
                await devLogin(userName, role, dept)
                if (onLogin) onLogin(userName, role, dept)
            } else {
                setError(res.message || 'Login failed')
            }
        } catch (err) {
            console.error('Login error:', err)
            setError('Login failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="bg-blue-600 min-h-screen flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-12 w-full max-w-md">
                <form onSubmit={submit}>
                    <div className="flex flex-col items-center mb-6">
                        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-md">
                            <DoveLogo className="w-10 h-10 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold text-blue-900 mb-0.5">KP2 CRM</h2>
                        <p className="text-xs font-semibold text-blue-500 uppercase tracking-widest">Church Management Platform</p>
                    </div>
                    <p className="text-sm text-center text-gray-400 mb-4">Sign in to your account</p>

                    {error && (
                        <div className="mb-4 rounded bg-red-100 p-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    <div className="space-y-4">
                        <input
                            type="text"
                            placeholder="Username"
                            value={userName}
                            onChange={e => setUserName(e.target.value)}
                            disabled={loading}
                            required
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 focus:border-blue-500 focus:outline-none"
                        />

                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            disabled={loading}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 focus:border-blue-500 focus:outline-none"
                        />

                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            disabled={loading}
                            required
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 focus:border-blue-500 focus:outline-none"
                        />

                        {/* Role selector — will be replaced by Cognito group claims in production */}
                        {/* <div>
                            <label className="block text-xs font-medium text-gray-500 mb-1">Sign in as</label>
                            <select
                                value={role}
                                onChange={e => setRole(e.target.value)}
                                disabled={loading}
                                className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 focus:border-blue-500 focus:outline-none"
                            >
                                {Object.entries(ROLE_LABELS).map(([value, label]) => (
                                    <option key={value} value={value}>{label}</option>
                                ))}
                            </select>
                            <p className="text-xs text-gray-400 mt-1">
                                Role selection is temporary — will be set by Cognito when auth is connected.
                            </p>
                        </div> */}

                        {/* Department selector — shown for leader and member roles */}
                        {needsDepartment && (
                            <div>
                                <label className="block text-xs font-medium text-gray-500 mb-1">Department</label>
                                <select
                                    value={department}
                                    onChange={e => setDepartment(e.target.value)}
                                    disabled={loading}
                                    className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-800 focus:border-blue-500 focus:outline-none"
                                >
                                    {DEPARTMENTS.map(dept => (
                                        <option key={dept} value={dept}>{dept}</option>
                                    ))}
                                </select>
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-6 w-full rounded-lg bg-blue-600 py-2.5 text-white font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>

                    {onCognitoLogin && (
                        <button
                            type="button"
                            onClick={onCognitoLogin}
                            className="mt-3 w-full rounded-lg border border-gray-300 bg-white py-2.5 text-gray-700 font-medium hover:bg-gray-50 transition-colors"
                        >
                            Sign in with Cognito
                        </button>
                    )}
                </form>

                <div className="mt-4 text-center">
                    <Link
                        to="/"
                        className="text-xs text-gray-400 hover:text-blue-600 transition-colors"
                    >
                        ← Back to Landing Page
                    </Link>
                </div>

                {/* Quick-login test presets */}
                <div className="mt-6 border-t border-gray-200 pt-4">
                    <p className="text-xs font-medium text-gray-400 mb-3 text-center">Quick Login (Testing)</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                        {TEST_PRESETS.map(p => (
                            <button
                                key={p.label}
                                type="button"
                                onClick={() => quickLogin(p)}
                                className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-600 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-600 transition-colors"
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default LoginPage
