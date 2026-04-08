import searchIcon from '../../assets/search-loading-svgrepo-com.svg'

function TopBar({ user, roleLabel }) {
    return (
        <div className="flex items-center justify-between">
            <div>
                <h2 className="text-2xl font-semibold text-blue-900">
                    Hello, {user?.name}
                </h2>
                {roleLabel && (
                    <span className="inline-block mt-0.5 rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-medium text-blue-700 border border-blue-200">
                        {roleLabel}
                    </span>
                )}
            </div>
            <div className="relative">
                <img
                    src={searchIcon}
                    alt=""
                    className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-60"
                />
                <input
                    type="text"
                    placeholder="Search..."
                    className="bg-white rounded-lg border border-gray-300 py-2 pl-10
                     pr-4 text-sm text-gray-600 focus:border-blue-500 focus:outline-none w-64"/>
            </div>
        </div>
    )
}

export default TopBar
