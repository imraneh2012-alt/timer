import '../Style/SideBar.css';

// Material UI Components
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import TimerIcon from '@mui/icons-material/Timer';
//== Material UI Components ==

export default function Sidebar({ active, onChange }) {

    const PAGES = [
    { id: "stopwatch", label: "Stopwatch", icon: <TimerIcon/> },
    { id: "countdown", label: "Countdown", icon: <HourglassTopIcon/> },
    ];

    return (
        <nav className="sidebar">
            {PAGES.map((page) => (
                <button
                    key={page.id}
                    className={"nav-item" + (active === page.id ? " active" : "")}
                    onClick={() => onChange(page.id)}
                    aria-current={active === page.id ? "page" : undefined}
                >
                <span className="icon" aria-hidden="true">{page.icon}</span>
                    {page.label}
                </button>
            ))}
        </nav>
    );
}
