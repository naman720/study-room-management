import { useEffect, useState } from "react";
import {
  Users,
  Armchair,
  ClipboardCheck,
  Clock3,
  CheckCircle2,
  CircleDot,
  Plus,
  CalendarDays,
  Search,
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import "./App.css";
import { supabase } from "./lib/superbase";

function StatCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <div className={`stat-icon ${color}`}>
        <Icon size={21} />
      </div>
      <p className="stat-title">{title}</p>
      <h2>{value}</h2>
      <span className="stat-subtitle">{subtitle}</span>
    </div>
  );
}

function Overview({
  seats,
  profile,
  studentCount,
  todayBookings,
  recentActivity,
}) {
  const activeSeats = seats.filter((s) => s.isActive);
  const occupied = activeSeats.filter((s) => s.status === "Occupied").length;
  const available = activeSeats.length - occupied;

  return (
    <>
      <div className="welcome-section">
        <div>
          <span className="eyebrow">YOUR STUDY SPACE</span>
          <h2>Good afternoon, {profile.full_name} 👋</h2>
          <p>Here's what's happening in your study room today.</p>
        </div>
        <div className="date-chip">
          <CalendarDays size={17} />
          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })}
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Total Students"
          value={studentCount}
          subtitle="Registered students"
          icon={Users}
          color="purple"
        />

        <StatCard
          title="Total Seats"
          value={seats.filter((s) => s.isActive).length}
          subtitle="Active seats"
          icon={Armchair}
          color="blue"
        />

        <StatCard
          title="Available Seats"
          value={available}
          subtitle="Ready for booking today"
          icon={CheckCircle2}
          color="green"
        />

        <StatCard
          title="Today's Bookings"
          value={todayBookings}
          subtitle="Active bookings today"
          icon={ClipboardCheck}
          color="orange"
        />
      </div>

      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Seat availability</h3>
              <p>Current room occupancy</p>
            </div>
            <span className="live-label">
              <span /> DATABASE
            </span>
          </div>

          <div className="occupancy">
            <div className="occupancy-number">
              <strong>{occupied}</strong>
              <span> / {activeSeats.length} occupied</span>
            </div>
            <span>
              {activeSeats.length
                ? Math.round((occupied / activeSeats.length) * 100)
                : 0}
              % full
            </span>
          </div>

          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${
                  activeSeats.length ? (occupied / activeSeats.length) * 100 : 0
                }%`,
              }}
            />
          </div>

          <div className="seat-grid">
            {seats.map((seat) => (
              <div
                key={seat.id}
                className={`seat-tile ${
                  seat.status === "Occupied" ? "seat-occupied" : "seat-free"
                }`}
                title={seat.student || "Available"}
              >
                <Armchair size={19} />
                <strong>{seat.id}</strong>
              </div>
            ))}
          </div>

          <div className="seat-legend">
            <span>
              <i className="legend-dot occupied-dot" /> Occupied
            </span>
            <span>
              <i className="legend-dot free-dot" /> Available
            </span>
          </div>
        </section>

        <section className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent activity</h3>
              <p>Sample activity feed</p>
            </div>
            <Clock3 size={19} className="muted-icon" />
          </div>
          {recentActivity.length === 0 ? (
            <p className="activity-note">No booking activity yet.</p>
          ) : (
            recentActivity.map((activity, index) => (
              <div className="activity-item" key={`${activity.date}-${index}`}>
                <div className="activity-icon">
                  <CircleDot size={17} />
                </div>

                <div className="activity-info">
                  <strong>{activity.name}</strong>
                  <span>
                    {activity.status === "booked"
                      ? `Booked seat ${activity.seat}`
                      : `Cancelled seat ${activity.seat}`}
                  </span>
                </div>

                <time>
                  {new Date(activity.date + "T00:00:00").toLocaleDateString(
                    "en-IN",
                    { day: "numeric", month: "short" },
                  )}
                </time>
              </div>
            ))
          )}
          {/* {[
            ["Rahul Sharma", "Checked in", "09:05 AM"],
            ["Priya Singh", "Checked in", "09:20 AM"],
            ["Aman Kumar", "Checked out", "11:30 AM"],
            ["Sneha Das", "Checked in", "12:15 PM"],
          ].map(([name, action, time]) => (
            <div className="activity-item" key={name}>
              <div className="activity-icon">
                <CircleDot size={17} />
              </div>
              <div className="activity-info">
                <strong>{name}</strong>
                <span>{action}</span>
              </div>
              <time>{time}</time>
            </div>
          ))}

          <div className="activity-note">
            <Clock3 size={15} />
            Activity is currently demo data.
          </div> */}
        </section>
      </div>
    </>
  );
}

function Seats({ seats, onRefresh }) {
  const [newLabel, setNewLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const activeSeats = seats.filter((seat) => seat.isActive);
  const inactiveSeats = seats.filter((seat) => !seat.isActive);

  async function addSeat(e) {
    e.preventDefault();

    const label = newLabel.trim().toUpperCase();

    if (!/^[A-Z0-9-]{2,10}$/.test(label)) {
      setError("Enter a valid seat label.");
      return;
    }

    setBusy(true);
    setMessage("");
    setError("");

    const { error } = await supabase
      .from("seats")
      .insert({ label, is_active: true });

    if (error) {
      setError(
        error.code === "23505"
          ? "This seat label already exists."
          : error.message,
      );
    } else {
      setMessage(`${label} added successfully.`);
      setNewLabel("");
      onRefresh();
    }

    setBusy(false);
  }

  async function changeSeatStatus(seat, isActive) {
    if (seat.student) {
      setError("Cannot change an occupied seat.");
      return;
    }

    setBusy(true);
    setMessage("");
    setError("");

    const { error } = await supabase
      .from("seats")
      .update({ is_active: isActive })
      .eq("id", seat.dbId);

    if (error) {
      setError(error.message);
    } else {
      setMessage(`${seat.id} ${isActive ? "reactivated" : "deactivated"}.`);
      onRefresh();
    }

    setBusy(false);
  }

  async function deleteSeat(seat) {
    if (seat.student) {
      setError("Cannot delete an occupied seat.");
      return;
    }

    const confirmed = window.confirm(
      `Permanently delete seat ${seat.id}? This cannot be undone.`,
    );

    if (!confirmed) return;

    setBusy(true);
    setMessage("");
    setError("");

    const { error } = await supabase.from("seats").delete().eq("id", seat.dbId);

    if (error) {
      setError(
        "This seat may have booking history and cannot be deleted. Deactivate it instead.",
      );
    } else {
      setMessage(`${seat.id} permanently deleted.`);
      onRefresh();
    }

    setBusy(false);
  }

  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <h3>Seat management</h3>
          <p>Manage your study room seats.</p>
        </div>
      </div>

      <form className="add-seat-form" onSubmit={addSeat}>
        <input
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="Enter seat label (e.g. C01)"
          maxLength={10}
        />

        <button className="primary-button" disabled={busy}>
          <Plus size={17} />
          Add seat
        </button>
      </form>

      {message && <p className="booking-success">{message}</p>}
      {error && <p className="booking-error">{error}</p>}

      <div className="seat-management-grid">
        {activeSeats.map((seat) => (
          <div className="management-seat" key={seat.dbId}>
            <div className="management-seat-top">
              <Armchair size={22} />

              <span
                className={`status-pill ${
                  seat.status === "Occupied" ? "status-occupied" : "status-free"
                }`}
              >
                {seat.status}
              </span>
            </div>

            <h3>{seat.id}</h3>
            <p>{seat.student || "No student assigned"}</p>

            <div className="seat-admin-actions">
              {seat.status === "Occupied" ? (
                <span>Currently occupied</span>
              ) : (
                <>
                  <button
                    disabled={busy}
                    onClick={() => changeSeatStatus(seat, false)}
                  >
                    Deactivate
                  </button>

                  <button
                    className="delete-seat-button"
                    disabled={busy}
                    onClick={() => deleteSeat(seat)}
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
      {inactiveSeats.length > 0 && (
        <div className="inactive-seats-section">
          <h3>Deactivated seats</h3>
          <p>These seats are hidden from student booking.</p>

          <div className="seat-management-grid">
            {inactiveSeats.map((seat) => (
              <div className="management-seat inactive-seat" key={seat.dbId}>
                <div className="management-seat-top">
                  <Armchair size={22} />
                  <span className="status-pill">Inactive</span>
                </div>

                <h3>{seat.id}</h3>

                <button
                  disabled={busy}
                  onClick={() => changeSeatStatus(seat, true)}
                >
                  Reactivate seat
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

function Placeholder({ title }) {
  return (
    <section className="empty-state panel">
      <div className="empty-icon">
        <ClipboardCheck size={30} />
      </div>
      <h2>{title}</h2>
      <p>This section will be implemented in our next development steps.</p>
    </section>
  );
}

function Students() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [bookingHistory, setBookingHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    async function loadStudents() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase.rpc("get_registered_students");

      if (error) {
        setError(error.message);
      } else {
        setStudents(data || []);
      }

      setLoading(false);
    }

    loadStudents();
  }, []);

  const filteredStudents = students.filter((student) =>
    (student.full_name || "").toLowerCase().includes(search.toLowerCase()),
  );
  async function loadBookingHistory(studentId) {
    setHistoryLoading(true);
    setBookingHistory([]);

    const { data, error } = await supabase.rpc("get_student_booking_history", {
      p_student_id: studentId,
    });

    if (error) {
      setError(error.message);
    } else {
      setBookingHistory(data || []);
    }

    setHistoryLoading(false);
  }

  async function cancelBooking(bookingId) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) return;

    setError("");

    const { data, error } = await supabase.rpc("admin_cancel_booking", {
      p_booking_id: bookingId,
    });

    if (error) {
      setError(error.message);
      return;
    }

    if (!data) {
      setError("This booking could not be cancelled.");
      return;
    }

    await loadBookingHistory(selectedStudent.id);
  }

  if (loading) {
    return <div className="panel">Loading students...</div>;
  }

  if (error) {
    return <div className="panel">Unable to load students: {error}</div>;
  }

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h2>Registered Students</h2>
          <p>{students.length} students registered</p>
        </div>
      </div>
      {actionError && <p className="error-message">{actionError}</p>}
      <div className="search-box">
        <Search size={18} />
        <input
          type="text"
          placeholder="Search students by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <>
        {filteredStudents.length === 0 ? (
          <p>No students found.</p>
        ) : (
          <div className="student-list">
            {filteredStudents.map((student) => (
              <div className="student-row" key={student.id}>
                <div>
                  <strong>{student.full_name || "Unnamed Student"}</strong>
                  <p>
                    Registered:{" "}
                    {new Date(student.created_at).toLocaleDateString()}
                  </p>
                </div>

                <button
                  className="student-view-btn"
                  onClick={() => {
                    setSelectedStudent(student);
                    loadBookingHistory(student.id);
                  }}
                >
                  View details
                </button>
              </div>
            ))}
          </div>
        )}

        {selectedStudent && (
          <div className="student-details">
            <h3>Student Details</h3>

            <p>
              <strong>Name:</strong>{" "}
              {selectedStudent.full_name || "Not provided"}
            </p>

            <p>
              <strong>Student ID:</strong> {selectedStudent.id}
            </p>

            <p>
              <strong>Registration Date:</strong>{" "}
              {new Date(selectedStudent.created_at).toLocaleDateString()}
            </p>

            <h4>Booking History</h4>

            {historyLoading ? (
              <p>Loading booking history...</p>
            ) : bookingHistory.length === 0 ? (
              <p>No booking history found.</p>
            ) : (
              <>
                <p>
                  Total bookings: <strong>{bookingHistory.length}</strong>
                </p>

                <div className="student-booking-history">
                  {bookingHistory.map((booking, index) => (
                    <div
                      className="student-history-row"
                      key={booking.booking_id}
                    >
                      <div>
                        <strong>{booking.seat_label}</strong>
                        <p>
                          {new Date(
                            booking.booking_date + "T00:00:00",
                          ).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="student-history-actions">
                        <span
                          className={
                            booking.status === "booked"
                              ? "history-booked"
                              : "history-cancelled"
                          }
                        >
                          {booking.status}
                        </span>

                        {booking.status === "booked" &&
                          new Date(booking.booking_date + "T00:00:00") >=
                            new Date(new Date().setHours(0, 0, 0, 0)) && (
                            <button
                              className="booking-cancel-btn"
                              onClick={() => cancelBooking(booking.booking_id)}
                            >
                              Cancel
                            </button>
                          )}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <button
              onClick={() => {
                setSelectedStudent(null);
                setBookingHistory([]);
              }}
            >
              Close
            </button>
          </div>
        )}
      </>
    </div>
  );
}

function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");

  const [actionError, setActionError] = useState("");

  async function cancelBooking(bookingId) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?",
    );

    if (!confirmed) return;

    setActionError("");

    const { error } = await supabase.rpc("admin_cancel_booking", {
      p_booking_id: bookingId,
    });

    if (error) {
      setActionError(error.message);
      return;
    }

    setBookings((prev) =>
      prev.map((booking) =>
        booking.id === bookingId
          ? { ...booking, status: "cancelled" }
          : booking,
      ),
    );
  }

  useEffect(() => {
    async function loadBookings() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("bookings")
        .select("id, student_id, seat_id, booking_date, status")
        .order("booking_date", { ascending: false });

      if (error) {
        setError(error.message);
      } else {
        const bookingData = data || [];

        const studentIds = [...new Set(bookingData.map((b) => b.student_id))];
        const seatIds = [...new Set(bookingData.map((b) => b.seat_id))];

        const { data: students, error: studentError } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", studentIds);

        const { data: seats, error: seatError } = await supabase
          .from("seats")
          .select("id, label")
          .in("id", seatIds);

        if (studentError) {
          setError(studentError.message);
        } else if (seatError) {
          setError(seatError.message);
        } else {
          const formattedBookings = bookingData.map((booking) => ({
            ...booking,
            studentName:
              students.find((s) => s.id === booking.student_id)?.full_name ||
              "Unknown student",
            seatLabel:
              seats.find((s) => s.id === booking.seat_id)?.label ||
              "Unknown seat",
          }));

          setBookings(formattedBookings);
        }
      }

      setLoading(false);
    }

    loadBookings();
  }, []);

  const filteredBookings = bookings.filter((booking) => {
    const matchesSearch = (booking.studentName || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || booking.status === statusFilter;

    const matchesDate = !dateFilter || booking.booking_date === dateFilter;

    return matchesSearch && matchesStatus && matchesDate;
  });

  if (loading) return <p>Loading bookings...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h3>All Bookings</h3>
          <p>View and manage student bookings</p>
        </div>
        <div className="booking-filters">
          <div className="search-box">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search by student name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="booking-filter"
          >
            <option value="all">All Statuses</option>
            <option value="booked">Booked</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <input
            type="date"
            className="booking-filter"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
          <button
            className="booking-clear-btn"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
              setDateFilter("");
            }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      {bookings.length === 0 ? (
        <p>No bookings found.</p>
      ) : (
        <>
          <p>
            Showing {filteredBookings.length} of {bookings.length} bookings
          </p>

          <div className="booking-table">
            <div className="booking-table-row booking-table-header">
              <strong>Student</strong>
              <strong>Seat</strong>
              <strong>Date</strong>
              <strong>Status</strong>
              <strong>Action</strong>
            </div>

            {filteredBookings.map((booking) => (
              <div className="booking-table-row" key={booking.id}>
                <span>{booking.studentName}</span>
                <span>{booking.seatLabel}</span>
                <span>
                  {new Date(
                    booking.booking_date + "T00:00:00",
                  ).toLocaleDateString("en-IN")}
                </span>
                <span
                  className={
                    booking.status === "booked"
                      ? "history-booked"
                      : "history-cancelled"
                  }
                >
                  {booking.status}
                </span>
                {booking.status === "booked" &&
                new Date(booking.booking_date + "T00:00:00") >=
                  new Date(new Date().setHours(0, 0, 0, 0)) ? (
                  <button
                    className="booking-cancel-btn"
                    onClick={() => cancelBooking(booking.id)}
                  >
                    Cancel
                  </button>
                ) : (
                  <span>—</span>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function StudentApprovals() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("pending");
  const [processingId, setProcessingId] = useState(null);

  async function loadStudents() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, account_status, created_at")
      .eq("role", "student")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setStudents(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadStudents();
  }, []);

  async function updateStatus(studentId, newStatus) {
    setProcessingId(studentId);
    setError("");
    setMessage("");

    const { error } = await supabase
      .from("profiles")
      .update({ account_status: newStatus })
      .eq("id", studentId);

    if (error) {
      setError(error.message);
    } else {
      setMessage(
        newStatus === "approved"
          ? "Student approved successfully."
          : "Student blocked successfully.",
      );
      await loadStudents();
    }

    setProcessingId(null);
  }

  const filteredStudents = students.filter(
    (student) => student.account_status === filter,
  );

  const counts = {
    pending: students.filter((s) => s.account_status === "pending").length,
    approved: students.filter((s) => s.account_status === "approved").length,
    blocked: students.filter((s) => s.account_status === "blocked").length,
  };

  return (
    <div className="page-content approval-page">
      <div className="approval-header">
        <div>
          <h2>Student Approvals</h2>
          <p>Review and manage student registrations.</p>
        </div>

        <button className="approval-refresh" onClick={loadStudents}>
          Refresh
        </button>
      </div>

      <div className="approval-stats">
        {["pending", "approved", "blocked"].map((status) => (
          <button
            key={status}
            className={`approval-stat ${filter === status ? "selected" : ""}`}
            onClick={() => setFilter(status)}
          >
            <span>
              {status.charAt(0).toUpperCase() + status.slice(1)} Students
            </span>
            <strong>{counts[status]}</strong>
          </button>
        ))}
      </div>

      {message && <div className="approval-message success">{message}</div>}

      {error && <div className="approval-message error">{error}</div>}

      <div className="approval-table-panel">
        <h3>{filter.charAt(0).toUpperCase() + filter.slice(1)} Students</h3>

        {loading ? (
          <div className="approval-empty">Loading students...</div>
        ) : filteredStudents.length === 0 ? (
          <div className="approval-empty">No {filter} students found.</div>
        ) : (
          <div className="approval-table-wrapper">
            <table className="approval-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Registration Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStudents.map((student) => (
                  <tr key={student.id}>
                    <td>{student.full_name || "Unnamed student"}</td>

                    <td>
                      {new Date(student.created_at).toLocaleDateString("en-IN")}
                    </td>

                    <td>
                      <span
                        className={`approval-status ${student.account_status}`}
                      >
                        {student.account_status}
                      </span>
                    </td>

                    <td>
                      <div className="approval-actions">
                        {student.account_status !== "approved" && (
                          <button
                            className="approval-approve"
                            disabled={processingId === student.id}
                            onClick={() => updateStatus(student.id, "approved")}
                          >
                            Approve
                          </button>
                        )}

                        {student.account_status !== "blocked" && (
                          <button
                            className="approval-block"
                            disabled={processingId === student.id}
                            onClick={() => updateStatus(student.id, "blocked")}
                          >
                            Block
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function Dashboard({ profile, onSignOut }) {
  const [active, setActive] = useState("Overview");
  const [open, setOpen] = useState(false);
  const [seats, setSeats] = useState([]);
  const [refreshKey, setRefreshKey] = useState(0);
  const [studentCount, setStudentCount] = useState(0);
  const [todayBookings, setTodayBookings] = useState(0);
  const [seatsLoading, setSeatsLoading] = useState(true);
  const [seatsError, setSeatsError] = useState("");
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setRefreshKey((current) => current + 1);
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function fetchDashboardData() {
      setSeatsLoading(true);
      setSeatsError("");

      const today = new Date().toLocaleDateString("en-CA");

      // Fetch active seats
      const { data: seatData, error: seatError } = await supabase
        .from("seats")
        .select("id, label, is_active")
        .order("label");

      if (seatError) {
        if (mounted) {
          setSeatsError(seatError.message);
          setSeatsLoading(false);
        }
        return;
      }

      // Fetch today's active bookings
      const { data: bookingData, error: bookingError } = await supabase
        .from("bookings")
        .select("student_id, seat_id")
        .eq("booking_date", today)
        .eq("status", "booked");

      if (bookingError) {
        if (mounted) {
          setSeatsError(bookingError.message);
          setSeatsLoading(false);
        }
        return;
      }

      // Fetch total registered student count
      const { count, error: countError } = await supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", "student");

      if (countError) {
        if (mounted) {
          setSeatsError(countError.message);
          setSeatsLoading(false);
        }
        return;
      }

      if (!mounted) return;

      setStudentCount(count || 0);
      setTodayBookings((bookingData || []).length);

      // Fetch names of students who booked seats
      const studentIds = [
        ...new Set((bookingData || []).map((b) => b.student_id)),
      ];

      let profiles = [];

      if (studentIds.length > 0) {
        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", studentIds);

        if (profileError) {
          if (mounted) {
            setSeatsError(profileError.message);
            setSeatsLoading(false);
          }
          return;
        }

        profiles = profileData || [];
      }

      if (!mounted) return;

      const formattedSeats = seatData.map((seat) => {
        const booking = bookingData.find((b) => b.seat_id === seat.id);

        const student = booking
          ? profiles.find((p) => p.id === booking.student_id)
          : null;

        return {
          dbId: seat.id,
          id: seat.label,
          student: student?.full_name || null,
          isActive: seat.is_active,
          status: !seat.is_active
            ? "Inactive"
            : booking
              ? "Occupied"
              : "Available",
        };
      });
      // Fetch latest 5 booking records
      const { data: activityData, error: activityError } = await supabase
        .from("bookings")
        .select("student_id, seat_id, booking_date, status")
        .order("booking_date", { ascending: false })
        .limit(5);

      if (activityError) {
        if (mounted) {
          setSeatsError(activityError.message);
          setSeatsLoading(false);
        }
        return;
      }

      const activityStudentIds = [
        ...new Set((activityData || []).map((b) => b.student_id)),
      ];

      const activitySeatIds = [
        ...new Set((activityData || []).map((b) => b.seat_id)),
      ];

      let activityProfiles = [];
      let activitySeats = [];

      if (activityStudentIds.length > 0) {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, full_name")
          .in("id", activityStudentIds);

        if (error) {
          if (mounted) {
            setSeatsError(error.message);
            setSeatsLoading(false);
          }
          return;
        }

        activityProfiles = data || [];
      }

      if (activitySeatIds.length > 0) {
        const { data, error } = await supabase
          .from("seats")
          .select("id, label")
          .in("id", activitySeatIds);

        if (error) {
          if (mounted) {
            setSeatsError(error.message);
            setSeatsLoading(false);
          }
          return;
        }

        activitySeats = data || [];
      }

      if (!mounted) return;

      setRecentActivity(
        (activityData || []).map((booking) => ({
          name:
            activityProfiles.find((p) => p.id === booking.student_id)
              ?.full_name || "Unknown student",
          seat:
            activitySeats.find((s) => s.id === booking.seat_id)?.label ||
            "Unknown seat",
          date: booking.booking_date,
          status: booking.status,
        })),
      );
      setSeats(formattedSeats);
      setSeatsLoading(false);
    }

    fetchDashboardData();

    return () => {
      mounted = false;
    };
  }, [refreshKey]);

  return (
    <div className="app-layout">
      <Sidebar
        active={active}
        setActive={setActive}
        open={open}
        setOpen={setOpen}
        profile={profile}
        onSignOut={onSignOut}
      />

      <main className="main-area">
        <Header title={active} setOpen={setOpen} />

        <div className="page-content">
          {seatsLoading && seats.length === 0 ? (
            <div className="panel">Loading dashboard...</div>
          ) : seatsError && seats.length === 0 ? (
            <div className="panel">
              <p>Unable to load dashboard: {seatsError}</p>
            </div>
          ) : (
            <>
              {active === "Overview" && (
                <Overview
                  seats={seats}
                  profile={profile}
                  studentCount={studentCount}
                  todayBookings={todayBookings}
                  recentActivity={recentActivity}
                />
              )}

              {active === "Seats" && (
                <Seats
                  seats={seats}
                  onRefresh={() => setRefreshKey((value) => value + 1)}
                />
              )}

              {active === "Students" && <Students />}
              {active === "Student Approvals" && <StudentApprovals />}

              {active === "Bookings" && <Bookings />}

              {active === "Attendance" && (
                <Placeholder title="Attendance management" />
              )}

              {active === "Settings" && <Placeholder title="Settings" />}

              {seatsError && (
                <p className="booking-error">
                  Background refresh failed: {seatsError}
                </p>
              )}
            </>
          )}
        </div>

        <footer className="app-footer">
          StudyRoom Management <span>•</span> Version 0.1.0
        </footer>
      </main>
    </div>
  );
}
