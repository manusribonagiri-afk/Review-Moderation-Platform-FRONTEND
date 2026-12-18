import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function NavBar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    if (!user) return null;

    function handleLogout() {
        logout();
        navigate('/login', { replace: true });
    }

    const home = user.role === 'MODERATOR' ? '/moderator' : '/user';

    return (
        <header className="topbar">
            <Link className="brand" to={home}>
                <span className="brand-mark">R</span>
                <span>Review Moderation</span>
            </Link>
            <div className="nav-right">
                <span className="user-chip">
                    {user.name}
                    <small>{user.role}</small>
                </span>
                <button className="button button-outline button-small" onClick={handleLogout}>
                    Log out
                </button>
            </div>
        </header>
    );
}