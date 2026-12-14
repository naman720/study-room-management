import { Menu, Search, Bell } from "lucide-react";

export default function Header({ title, setOpen }) {
  return (
    <header className="topbar">
      <div className="header-left">
        <button
          className="icon-button menu-button"
          onClick={() => setOpen(true)}
          aria-label="Open navigation"
        >
          <Menu size={21} />
        </button>

        <div>
          <h1>{title}</h1>
          <p>Manage your study space efficiently.</p>
        </div>
      </div>

      <div className="header-actions">
        <button className="icon-button search-button" aria-label="Search">
          <Search size={20} />
        </button>
        <button
          className="icon-button notification-button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot" />
        </button>
        <div className="header-avatar">A</div>
      </div>
    </header>
  );
}
