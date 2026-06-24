import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Header() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="brand">
          <span className="brand__mark">InkWell</span>
          <span className="brand__tag">post &amp; discuss</span>
        </Link>

        <nav className="nav">
          <Link to="/">Home</Link>
          {user ? (
            <>
              <Link to="/posts/new">Write</Link>
              <Link to="/my-posts">My posts</Link>
              <span className="nav__user">@{user.username}</span>
              <button className="btn-link" onClick={handleLogout}>
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register" className="btn btn--primary btn--sm">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
