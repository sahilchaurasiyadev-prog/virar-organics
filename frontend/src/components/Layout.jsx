import { Link, Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
  return (
    <div className="app-shell">
      <div className="announcement">
        <span className="announcement-dot" /> Good food, grown with care <span className="announcement-divider">·</span> Thoughtfully sourced in India
      </div>
      <Navbar />
      <main className="page-main">
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="footer-inner">
          <Link className="footer-brand" to="/">Virar Organics</Link>
          <span>Honest ingredients. Better everyday living.</span>
          <span>© {new Date().getFullYear()} Virar Organics</span>
        </div>
      </footer>
    </div>
  );
}
