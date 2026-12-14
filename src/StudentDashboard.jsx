import { useEffect, useState } from "react";
import {
  BookOpen,
  Armchair,
  CalendarDays,
  LogOut,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import { supabase } from "./lib/superbase";

export default function StudentDashboard({ profile, onSignOut }) {
  const [seats, setSeats] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toLocaleDateString("en-CA", {
      timeZone: "Asia/Kolkata",
    }),
  );
  const todayIST = new Date().toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });

  const maxBookingDate = new Date(`${todayIST}T00:00:00Z`);
  maxBookingDate.setUTCDate(maxBookingDate.getUTCDate() + 7);

  const maxBookingDateString = maxBookingDate.toISOString().slice(0, 10);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [bookingHistory, setBookingHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  async function loadSeats(isBackground = false) {
    if (!isBackground) {
      setLoading(true);
    }

    setError("");

    const { data, error } = await supabase.rpc("get_seat_availability", {
      p_booking_date: selectedDate,
    });

    if (error) {
      setError(error.message);
    } else {
      setSeats(data || []);
    }

    setLoading(false);
  }
  async function loadBookingHistory() {
    setHistoryLoading(true);
    setHistoryError("");

    const { data, error } = await supabase
      .from("bookings")
      .select(
        `
      id,
      booking_date,
      status,
      seats (
        label
      )
    `,
      )
      .eq("student_id", profile.id)
      .order("booking_date", { ascending: false });

    if (error) {
      setHistoryError(error.message);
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

    setCancelling(true);
    setMessage("");
    setError("");

    const { error } = await supabase.rpc("student_cancel_booking", {
      p_booking_id: bookingId,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Your booking has been cancelled successfully!");
    }

    await loadBookingHistory();
    await loadSeats();

    setCancelling(false);
  }

  useEffect(() => {
    loadSeats();
    loadBookingHistory();

    const interval = setInterval(() => {
      loadSeats(true);
    }, 15000);

    return () => clearInterval(interval);
  }, [selectedDate]);
  async function bookSeat(seatId) {
    setBooking(true);
    setMessage("");
    setError("");

    const { error } = await supabase.from("bookings").insert({
      student_id: profile.id,
      seat_id: seatId,
      booking_date: selectedDate,
      status: "booked",
    });

    if (error) {
      setError(
        error.code === "23505"
          ? "Sorry, this seat or your daily booking is already taken."
          : error.message,
      );
    } else {
      setMessage("Your seat has been booked successfully!");
    }

    await loadSeats();
    await loadBookingHistory();
    setBooking(false);
  }

  const myBooking = seats.find((seat) => seat.is_mine);
  const upcomingBookings = bookingHistory
    .filter(
      (booking) =>
        booking.status === "booked" && booking.booking_date >= todayIST,
    )
    .sort((a, b) => a.booking_date.localeCompare(b.booking_date));
  function canCancelBooking(bookingDate) {
    const now = new Date();

    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(now);

    const getPart = (type) => parts.find((part) => part.type === type).value;

    const today = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
    const currentTime = `${getPart("hour")}:${getPart("minute")}`;

    return (
      bookingDate > today || (bookingDate === today && currentTime < "08:00")
    );
  }

  return (
    <main className="student-page">
      <header className="student-header">
        <div className="student-brand">
          <BookOpen size={23} />
          <strong>StudyRoom</strong>
        </div>

        <button className="student-logout" onClick={onSignOut}>
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <section className="student-content">
        <span className="eyebrow">STUDENT PORTAL</span>

        <h1>Welcome, {profile.full_name} 👋</h1>

        <p className="student-description">
          Your study space, all in one place.
        </p>
        <section className="student-profile-panel">
          <div className="student-profile-heading">
            <h2>My Profile</h2>
            <span>Student Account</span>
          </div>

          <div className="student-profile-details">
            <div>
              <small>Full Name</small>
              <strong>{profile.full_name}</strong>
            </div>

            <div>
              <small>Account Role</small>
              <strong>{profile.role}</strong>
            </div>

            <div>
              <small>Member Since</small>
              <strong>
                {profile.created_at
                  ? new Date(profile.created_at).toLocaleDateString("en-IN", {
                      month: "long",
                      year: "numeric",
                    })
                  : "Not available"}
              </strong>
            </div>
          </div>
        </section>

        <div className="student-cards">
          <article className="student-card">
            <div className="student-card-icon">
              <Armchair size={23} />
            </div>
            <h3>Seat booking</h3>
            <p>
              {myBooking
                ? `Your seat today: ${myBooking.label}`
                : "Choose an available seat for today."}
            </p>
            <span>
              {myBooking ? "Booking confirmed" : "Select a seat below"}
            </span>
          </article>

          <article className="student-card">
            <div className="student-card-icon">
              <CalendarDays size={23} />
            </div>
            <h3>Attendance</h3>
            <p>Keep track of your study sessions.</p>
            <span>Coming in the next step</span>
          </article>
        </div>
        <section className="student-upcoming-panel">
          <div className="student-booking-heading">
            <div>
              <h2>My Upcoming Bookings</h2>
              <p>Your active seat reservations</p>
            </div>
            <span>{upcomingBookings.length} bookings</span>
          </div>

          {historyLoading ? (
            <p>Loading bookings...</p>
          ) : upcomingBookings.length === 0 ? (
            <p>You have no upcoming bookings.</p>
          ) : (
            <div className="student-upcoming-list">
              {upcomingBookings.map((booking) => {
                const seat = Array.isArray(booking.seats)
                  ? booking.seats[0]
                  : booking.seats;

                return (
                  <div className="student-upcoming-row" key={booking.id}>
                    <div>
                      <strong>{seat?.label || "Seat"}</strong>
                      <p>
                        {new Date(
                          booking.booking_date + "T00:00:00",
                        ).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    {canCancelBooking(booking.booking_date) && (
                      <button
                        className="student-cancel-button"
                        disabled={cancelling}
                        onClick={() => cancelBooking(booking.id)}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
        <section className="student-booking-panel">
          <div className="student-booking-heading">
            <div>
              <h2>Choose your seat</h2>
              <p>
                Availability for{" "}
                {selectedDate ===
                new Date().toLocaleDateString("en-CA", {
                  timeZone: "Asia/Kolkata",
                })
                  ? "today"
                  : selectedDate}
              </p>
              <small className="booking-window-note">
                You can book seats up to 7 days in advance.
              </small>

              <input
                type="date"
                value={selectedDate}
                min={todayIST}
                max={maxBookingDateString}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>
            <button onClick={loadSeats} disabled={loading || booking}>
              Refresh
            </button>
          </div>

          {loading ? (
            <p>Loading available seats...</p>
          ) : error && seats.length === 0 ? (
            <p className="booking-error">{error}</p>
          ) : (
            <>
              <div className="student-seat-grid">
                {seats.map((seat) => (
                  <button
                    key={seat.id}
                    className={`student-seat ${
                      seat.is_mine
                        ? "student-seat-mine"
                        : seat.is_available
                          ? "student-seat-free"
                          : "student-seat-occupied"
                    }`}
                    disabled={
                      booking || !seat.is_available || Boolean(myBooking)
                    }
                    onClick={() => bookSeat(seat.id)}
                  >
                    <Armchair size={21} />
                    <strong>{seat.label}</strong>
                    <small>
                      {seat.is_mine
                        ? "Your seat"
                        : seat.is_available
                          ? "Available"
                          : "Booked"}
                    </small>
                  </button>
                ))}
              </div>

              {error && <p className="booking-error">{error}</p>}
              {message && <p className="booking-success">{message}</p>}

              {myBooking && (
                <p className="booking-success">
                  <CheckCircle2 size={16} />
                  You have booked {myBooking.label} for today.
                </p>
              )}
            </>
          )}
        </section>
        <section className="student-history-panel">
          <div className="student-booking-heading">
            <div>
              <h2>My Booking History</h2>
              <p>View your previous and current bookings.</p>
            </div>
          </div>

          {historyLoading ? (
            <p>Loading booking history...</p>
          ) : historyError ? (
            <p className="booking-error">{historyError}</p>
          ) : bookingHistory.length === 0 ? (
            <p>You haven't made any bookings yet.</p>
          ) : (
            <div className="student-history-list">
              {bookingHistory.map((booking) => {
                const seat = Array.isArray(booking.seats)
                  ? booking.seats[0]
                  : booking.seats;

                return (
                  <div className="student-history-row" key={booking.id}>
                    <div>
                      <strong>{seat?.label || "Seat"}</strong>
                      <p>
                        {new Date(
                          booking.booking_date + "T00:00:00",
                        ).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </div>

                    <span
                      className={
                        booking.status === "booked"
                          ? "history-booked"
                          : "history-cancelled"
                      }
                    >
                      {booking.status === "booked" ? "Booked" : "Cancelled"}
                    </span>
                    {booking.status === "booked" &&
                      canCancelBooking(booking.booking_date) && (
                        <button
                          className="student-cancel-button"
                          disabled={cancelling}
                          onClick={() => cancelBooking(booking.id)}
                        >
                          {cancelling ? "Cancelling..." : "Cancel"}
                        </button>
                      )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
        <div className="student-notice">
          Each student can book one seat per day. A seat can only be booked by
          one student for the same date.
        </div>
      </section>
    </main>
  );
}
