import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to={token ? (role === 'doctor' ? '/doctor' : '/my-appointments') : '/'} className="brand">
          <span className="brand-mark">M</span>
          <span>MediSlot</span>
        </NavLink>

        <nav className="nav-links" aria-label="Main navigation">
          {!token && (
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
              Login
            </NavLink>
          )}

          {token && role === 'patient' && (
            <>
              <NavLink
                to="/book"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                Book Appointment
              </NavLink>
              <NavLink
                to="/my-appointments"
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                My Appointments
              </NavLink>
            </>
          )}

          {token && role === 'doctor' && (
            <NavLink
              to="/doctor"
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              Doctor Panel
            </NavLink>
          )}
        </nav>

        {token && user && (
          <div className="nav-user">
            <span>{user.name}</span>
            <span className="role-pill">{role}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
