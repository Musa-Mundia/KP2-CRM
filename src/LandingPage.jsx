import { Link } from 'react-router-dom'
import DoveLogo from './assets/DoveLogo'

const LandingPage = () => {
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 flex flex-col items-center justify-center relative overflow-hidden">

            {/* Decorative  blobs */}
            <div className="absolute top-0 left-0 w-[32rem] h-[32rem] bg-blue-700/25 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-[28rem] h-[28rem] bg-blue-500/20 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl pointer-events-none" />
            <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />

            {/* Ring decorations */}
            <div className="absolute top-12 right-12 w-32 h-32 rounded-full border border-white/10 pointer-events-none" />
            <div className="absolute top-12 right-12 w-20 h-20 rounded-full border border-white/10 translate-x-6 translate-y-6 pointer-events-none" />
            <div className="absolute bottom-16 left-16 w-24 h-24 rounded-full border border-white/10 pointer-events-none" />

            {/* Sign-in card */}
            <div className="relative z-10 bg-white rounded-3xl shadow-2xl px-10 py-12 max-w-md w-full mx-4 text-center">

                {/* Dove logo */}
                <div className="w-20 h-20 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <DoveLogo className="w-12 h-12 text-white" />
                </div>

                <h1 className="text-3xl font-bold text-blue-900 mb-1">KP2 CRM</h1>
                <p className="text-xs font-semibold text-blue-500 uppercase tracking-widest mb-6">Church Management Platform</p>

                <p className="text-gray-500 text-sm leading-relaxed mb-8">
                    Track souls, members, attendance, and more — all in one place.<br />
                    Built for the church, by the church.
                </p>

                <Link
                    to="/login"
                    className="block w-full bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white 
                    font-semibold py-3 px-6 rounded-xl text-base transition-colors duration-200 shadow-md hover:shadow-lg">
                        
                    Sign In
                </Link>

                <div className="flex items-center justify-center gap-4 mt-6">
                    {['Secure access', 'Role-based', 'Cloud-backed'].map(tag => (
                        <span key={tag} className="text-xs text-gray-400 flex items-center gap-1">
                            <span className="w-1 h-1 rounded-full bg-blue-300 inline-block" />
                            {tag}
                        </span>
                    ))}
                </div>
            </div>

            <p className="relative z-10 text-blue-300/60 text-xs mt-8">
                &copy; {new Date().getFullYear()} KP2 CRM. All rights reserved.
            </p>
        </div>
    )
}

export default LandingPage
