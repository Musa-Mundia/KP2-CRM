import { useState } from 'react'
import { ROLES, ROLE_LABELS } from '../../data/roles'

// TODO: Replace with AWS Cognito / Amplify Auth
// import { signIn } from 'aws-amplify/auth'
async function authenticateUser(username, password) {
    // Placeholder — swap this body for AWS Cognito call:
    //   const { isSignedIn, nextStep } = await signIn({ username, password })
    return { success: true }
}

function LoginPage({ onLogin }) {
    const [userName, setUserName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [role, setRole] = useState(ROLES.ADMIN)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    async function submit(e) {
        e.preventDefault()

        if (!userName || !password) {
            setError('Please enter both username and password')
            return
        }

        setLoading(true)
        setError('')

        try {
            const res = await authenticateUser(userName, password)

            if (res.success) {
                if (onLogin) onLogin(userName, role)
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
        <div className="bg-blue-600 min-h-screen flex items-center justify-center">
            <div className="bg-white rounded-2xl shadow-lg p-12 w-full max-w-md">
                <form onSubmit={submit}>
                    <h2 className="text-2xl font-semibold text-center text-blue-800 mb-1">
                        ChurchCRM
                    </h2>
                    <p className="text-sm text-center text-gray-400 mb-1">Sign in to your account</p>
                    <div className="mx-auto mb-6 h-1 w-12 rounded bg-blue-600" />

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
                        <div>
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
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="mt-6 w-full rounded-lg bg-blue-600 py-2.5 text-white font-medium hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
                    >
                        {loading ? 'Signing in…' : 'Sign In'}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default LoginPage
