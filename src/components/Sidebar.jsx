import {
  LayoutDashboard,
  Armchair,
  Users,
  ClipboardCheck,
  CalendarDays,
  Settings,
  BookOpen,
  X,
  LogOut,
  UserCheck,
} from "lucide-react";

const menuItems = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Seats", icon: Armchair },
  { name: "Students", icon: Users },
  { name: "Student Approvals", icon: UserCheck },
  { name: "Attendance", icon: ClipboardCheck },
  { name: "Bookings", icon: CalendarDays },
];

export default function Sidebar({
  active,
  setActive,
  open,
  setOpen,
  profile,
  onSignOut,
}) {
  return (
    <>
      {open && (
        <div className="sidebar-overlay" onClick={() => setOpen(false)} />
      )}

      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon">
            <BookOpen size={21} />
          </div>
          <div>
            <h2>StudyRoom</h2>
            <span>MANAGEMENT</span>
          </div>
          <button className="mobile-close" onClick={() => setOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <div className="nav-label">WORKSPACE</div>

        <nav>
          {menuItems.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${active === name ? "active" : ""}`}
              onClick={() => {
                setActive(name);
                setOpen(false);
              }}
            >
              <Icon size={19} />
              <span>{name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <button
            className={`nav-item ${active === "Settings" ? "active" : ""}`}
            onClick={() => {
              setActive("Settings");
              setOpen(false);
            }}
          >
            <Settings size={19} />
            <span>Settings</span>
          </button>

          <div className="sidebar-footer">
            <div className="avatar">
              {(profile?.full_name || "A").charAt(0).toUpperCase()}
            </div>

            <div className="sidebar-user">
              <strong>{profile?.full_name || "Administrator"}</strong>
              <span>{profile?.role || "admin"}</span>
            </div>

            <button
              className="logout-button"
              onClick={onSignOut}
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
