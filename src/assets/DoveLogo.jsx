import rawSvg from './dove.svg?raw'

function DoveLogo({ className = 'w-8 h-8' }) {
    return (
        <span
            className={`inline-block ${className}`}
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: rawSvg }}
            aria-hidden="true"
        />
    )
}

export default DoveLogo
