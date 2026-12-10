import { NavLink, Link } from "react-router-dom";
import { Footprints, LayoutDashboard, Compass, Heart, LogOut, Menu, X, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Layout({ children }) {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const links = [
    ["/", "Overview", LayoutDashboard],
    ["/routes", "Find routes", Compass],
    ["/favourites", "Saved routes", Heart],
    ...(user?.role === "admin" ? [["/admin", "Admin panel", ShieldCheck]] : []),
  ];
  return <div className="shell">
    <header className="topbar">
      <Link className="brand" to="/"><b><Footprints /></b>fittrack<span>.</span></Link>
      <button className="mobile icon" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X /> : <Menu />}</button>
      <nav className={open ? "nav open" : "nav"} aria-label="Main navigation">
        {links.map(([to, label, Icon]) => <NavLink key={to} to={to} end={to === "/"} onClick={() => setOpen(false)}><Icon size={17} />{label}</NavLink>)}
      </nav>
      <div className="account">
        {user ? <><span className="avatar">{user.name?.[0]?.toUpperCase()}</span><span className="account-name">{user.name?.split(" ")[0]}{user.role === "admin" ? " · Admin" : ""}</span><button className="icon" onClick={logout} title="Sign out" aria-label="Sign out"><LogOut size={17} /></button></> : <Link className="btn small dark" to="/login">Sign in</Link>}
      </div>
    </header>
    <main>{children}</main>
    <footer><b>✳ FitTrack</b><span>Move with confidence. Find your flow.</span><small>Community ratings are informational, not a safety guarantee.</small></footer>
  </div>;
}
