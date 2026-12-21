import { useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import {
  BedDouble, CalendarDays, Users, UserRoundCog, Brush, Wrench,
  Receipt, LayoutDashboard, LogOut, Menu, X, Bell, Search,
  Plus, RefreshCw, Hotel, ArrowUpRight, CheckCircle2, AlertCircle
} from "lucide-react";
import api from "./api";

const navItems = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Rooms", path: "/rooms", icon: BedDouble },
  { label: "Bookings", path: "/bookings", icon: CalendarDays },
  { label: "Guests", path: "/guests", icon: Users },
  { label: "Staff", path: "/staff", icon: UserRoundCog },
  { label: "Housekeeping", path: "/housekeeping", icon: Brush },
  { label: "Maintenance", path: "/maintenance", icon: Wrench },
  { label: "Invoices", path: "/invoices", icon: Receipt }
];

function readUser() {
  try { return JSON.parse(localStorage.getItem("luxurystay_user") || "null"); }
  catch { return null; }
}

function App() {
  const [user, setUser] = useState(readUser);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const logout = () => {
    localStorage.removeItem("luxurystay_token");
    localStorage.removeItem("luxurystay_user");
    setUser(null);
    navigate("/login");
  };

  if (!user) {
    return <Routes>
      <Route path="*" element={<AuthPage onLogin={(data) => { setUser(data); navigate("/"); }} />} />
    </Routes>;
  }

  return (
    <div className="app-shell">
      {mobileOpen && <button className="mobile-backdrop" onClick={() => setMobileOpen(false)} aria-label="Close menu" />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Hotel size={23} /></div>
          <div><strong>LuxuryStay</strong><span>HOTEL MANAGEMENT</span></div>
          <button className="icon-btn mobile-close" onClick={() => setMobileOpen(false)}><X size={19} /></button>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="side-nav">
          {navItems.map(({ label, path, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === "/"} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
              <Icon size={18} strokeWidth={1.9} /><span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><div className="help-icon">✦</div><strong>Need assistance?</strong><p>Manage your hotel operations from one place.</p></div>
          <div className="profile-mini">
            <div className="avatar">{user.name?.charAt(0)?.toUpperCase() || "U"}</div>
            <div className="profile-info"><strong>{user.name}</strong><span>{user.role}</span></div>
            <button className="icon-btn logout-btn" onClick={logout} title="Logout"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="icon-btn mobile-menu" onClick={() => setMobileOpen(true)}><Menu size={21} /></button>
          <div className="breadcrumb">LuxuryStay <span>/</span> {navItems.find(n => n.path === location.pathname)?.label || "Dashboard"}</div>
          <div className="topbar-right">
            <div className="date-label">{new Date().toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" })}</div>
            <button className="icon-btn notification-btn" title="Notifications"><Bell size={18} /><i /></button>
            <div className="top-avatar">{user.name?.charAt(0)?.toUpperCase() || "U"}</div>
          </div>
        </header>
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/rooms" element={<RoomsPage />} />
            <Route path="/bookings" element={<BookingsPage />} />
            <Route path="/guests" element={<GuestsPage />} />
            <Route path="/staff" element={<StaffPage user={user} />} />
            <Route path="/housekeeping" element={<HousekeepingPage user={user} />} />
            <Route path="/maintenance" element={<MaintenancePage />} />
            <Route path="/invoices" element={<InvoicesPage />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </div>
        <footer className="footer">© {new Date().getFullYear()} LuxuryStay Hospitality <span>Hotel Management System</span></footer>
      </main>
    </div>
  );
}

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const { data } = await api.post(endpoint, form);
      localStorage.setItem("luxurystay_token", data.token);
      localStorage.setItem("luxurystay_user", JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to connect. Check that the backend is running.");
    } finally { setBusy(false); }
  };

  return (
    <div className="auth-screen">
      <div className="auth-decoration"><div className="auth-orb orb-one" /><div className="auth-orb orb-two" /><div className="auth-brand"><div className="brand-mark"><Hotel size={24} /></div><div><strong>LuxuryStay</strong><span>HOSPITALITY GROUP</span></div></div><div className="auth-message"><span className="eyebrow">WELCOME TO LUXURYSTAY</span><h1>Exceptional stays.<br /><em>Effortless management.</em></h1><p>A smarter way to manage rooms, reservations, guests and hotel operations.</p><div className="auth-feature"><CheckCircle2 size={17} /> One connected hotel management workspace</div></div><div className="auth-decoration-foot">A refined experience in every detail.</div></div>
      <div className="auth-panel">
        <form className="auth-form" onSubmit={submit}>
          <div className="mobile-auth-brand"><Hotel size={22} /> LuxuryStay</div>
          <span className="eyebrow">{mode === "login" ? "STAFF PORTAL" : "GET STARTED"}</span>
          <h2>{mode === "login" ? "Welcome back" : "Create an account"}</h2>
          <p className="muted">{mode === "login" ? "Enter your details to access your workspace." : "Registration creates a receptionist account."}</p>
          {mode === "register" && <label>Full name<input required placeholder="Your full name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>}
          <label>Email address<input required type="email" placeholder="name@hotel.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
          <label>Password<input required type="password" minLength="8" placeholder="At least 8 characters" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></label>
          {error && <div className="error-message"><AlertCircle size={16} />{error}</div>}
          <button className="primary-btn auth-submit" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in to dashboard" : "Create account"} <ArrowUpRight size={17} /></button>
          <div className="auth-switch">{mode === "login" ? "New staff member?" : "Already have an account?"} <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}>{mode === "login" ? "Create account" : "Sign in"}</button></div>
          <div className="auth-note">Secure access for authorized hotel staff.</div>
        </form>
      </div>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Dashboard() {
  const [data, setData] = useState({ rooms: [], bookings: [], guests: [], invoices: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const refresh = async () => {
    setLoading(true); setError("");
    try {
      const [r, b, g, i] = await Promise.all([
        api.get("/rooms"), api.get("/bookings"), api.get("/guests"), api.get("/invoices")
      ]);
      setData({ rooms: r.data.rooms || [], bookings: b.data.bookings || [], guests: g.data.guests || [], invoices: i.data.invoices || [] });
    } catch (e) { setError(e.response?.data?.message || "Could not load dashboard data. Check your access and backend."); }
    finally { setLoading(false); }
  };
  useEffect(() => { refresh(); }, []);
  const revenue = data.invoices.reduce((sum, x) => sum + Number(x.paidAmount || 0), 0);
  const active = data.bookings.filter(x => ["Confirmed", "Checked In"].includes(x.status)).length;
  const cards = [
    { label: "Total Rooms", value: data.rooms.length, icon: BedDouble, note: `${data.rooms.filter(x => x.status === "Available").length} currently available` },
    { label: "Active Bookings", value: active, icon: CalendarDays, note: "Confirmed and checked-in" },
    { label: "Registered Guests", value: data.guests.length, icon: Users, note: "Guest profiles" },
    { label: "Payments Received", value: `Rs. ${revenue.toLocaleString()}`, icon: Receipt, note: "Recorded invoice payments" }
  ];
  return <>
    <PageHeading eyebrow="OVERVIEW" title="Dashboard" description="Here’s what’s happening across your hotel today." action={<button className="outline-btn" onClick={refresh}><RefreshCw size={16} /> Refresh</button>} />
    {error && <div className="error-banner"><AlertCircle size={17} />{error}</div>}
    <div className="stat-grid">{cards.map(({ label, value, icon: Icon, note }) => <div className="stat-card" key={label}><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={19} /></div></div><strong className="stat-value">{loading ? "—" : value}</strong><div className="stat-note">{note}</div></div>)}</div>
    <div className="dashboard-grid">
      <section className="panel">
        <div className="panel-heading"><div><h3>Recent Bookings</h3><p>Latest reservation activity</p></div><CalendarDays size={19} /></div>
        {loading ? <Loading /> : data.bookings.length ? <div className="table-wrap"><table><thead><tr><th>Booking</th><th>Guest</th><th>Room</th><th>Status</th></tr></thead><tbody>{data.bookings.slice(0, 6).map(b => <tr key={b._id}><td className="strong-cell">{b.bookingNumber}</td><td>{b.guestName}</td><td>{b.room?.roomNumber || "—"}</td><td><Status value={b.status} /></td></tr>)}</tbody></table></div> : <Empty text="No bookings found yet." /> }
      </section>
      <section className="panel">
        <div className="panel-heading"><div><h3>Room Status</h3><p>Current room availability</p></div><BedDouble size={19} /></div>
        {loading ? <Loading /> : <div className="room-status-list">{["Available", "Occupied", "Cleaning", "Maintenance"].map((s) => {
          const count = data.rooms.filter(r => r.status === s).length;
          const pct = data.rooms.length ? count / data.rooms.length * 100 : 0;
          return <div className="room-status-row" key={s}><div><span className={`status-dot ${s.toLowerCase()}`} />{s}<strong>{count}</strong></div><div className="progress-track"><span style={{ width: `${pct}%` }} /></div></div>;
        })}</div>}
      </section>
    </div>
    <section className="welcome-strip"><div className="welcome-symbol">✦</div><div><strong>Everything in one place</strong><p>Use the navigation menu to manage your hotel operations and keep your team in sync.</p></div></section>
  </>;
}

function Status({ value }) {
  const key = String(value || "Unknown").toLowerCase().replaceAll(" ", "-");
  return <span className={`status-pill status-${key}`}>{value || "Unknown"}</span>;
}
function Loading() { return <div className="loading-state"><span className="spinner" />Loading records...</div>; }
function Empty({ text }) { return <div className="empty-state"><div className="empty-icon"><Search size={21} /></div>{text}</div>; }

const configs = {
  rooms: {
    title: "Room Management", singular: "Room", endpoint: "/rooms", eyebrow: "PROPERTY", description: "Manage room inventory, pricing and availability.",
    columns: [["roomNumber","Room"],["roomType","Type"],["price","Price (PKR)"],["capacity","Capacity"],["status","Status"]],
    fields: [
      ["roomNumber","Room number","text",true],["roomType","Room type","select",true,["Single","Double","Deluxe","Suite","Family"]],
      ["price","Price per night (PKR)","number",true],["capacity","Guest capacity","number",true],
      ["description","Description","text"],["image","Image URL","text"],["amenities","Amenities (comma separated)","text"]
    ],
    payload: v => ({ ...v, price: Number(v.price), capacity: Number(v.capacity), amenities: (v.amenities || "").split(",").map(x => x.trim()).filter(Boolean) }),
    createRoles: ["admin","manager"]
  },
  bookings: {
    title: "Reservations", singular: "Booking", endpoint: "/bookings", eyebrow: "FRONT DESK", description: "Create reservations and manage guest check-in and check-out.",
    columns: [["bookingNumber","Booking"],["guestName","Guest"],["room","Room"],["checkIn","Check-in"],["checkOut","Check-out"],["totalAmount","Total (PKR)"],["status","Status"]],
    fields: [["roomId","Room ID","text",true],["guestName","Guest name","text",true],["guestEmail","Guest email","email",true],["guestPhone","Guest phone","text",true],["checkIn","Check-in date","date",true],["checkOut","Check-out date","date",true],["guests","Number of guests","number",true]],
    payload: v => ({ ...v, guests: Number(v.guests) }),
    createRoles: ["admin","manager","receptionist"]
  },
  guests: {
    title: "Guest Management", singular: "Guest", endpoint: "/guests", eyebrow: "GUEST EXPERIENCE", description: "Keep guest profiles and preferences organized.",
    columns: [["fullName","Guest"],["email","Email"],["phone","Phone"],["city","City"],["country","Country"]],
    fields: [["fullName","Full name","text",true],["email","Email","email",true],["phone","Phone","text",true],["address","Address","text"],["city","City","text"],["country","Country","text"],["identityType","Identity type","select",false,["Passport","National ID","Other"]],["identityNumber","Identity number (use test data)","text"],["preferences","Preferences (comma separated)","text"],["notes","Notes","text"]],
    payload: v => ({ ...v, preferences: (v.preferences || "").split(",").map(x => x.trim()).filter(Boolean) }),
    createRoles: ["admin","manager","receptionist"]
  },
  staff: {
    title: "Staff Management", singular: "Staff member", endpoint: "/staff", eyebrow: "TEAM", description: "Manage hotel employees, departments and access roles.",
    columns: [["name","Name"],["email","Email"],["role","Role"],["department","Department"],["phone","Phone"],["isActive","Account"]],
    fields: [["name","Full name","text",true],["email","Email","email",true],["password","Temporary password (min 8 chars)","password",true],["role","Role","select",true,["manager","receptionist","housekeeping"]],["phone","Phone","text"],["department","Department","text"]],
    createRoles: ["admin","manager"]
  },
  housekeeping: {
    title: "Housekeeping", singular: "Cleaning task", endpoint: "/housekeeping", eyebrow: "ROOM OPERATIONS", description: "Assign cleaning tasks and track room readiness.",
    columns: [["room","Room"],["taskType","Task"],["assignedTo","Assigned to"],["priority","Priority"],["status","Status"]],
    fields: [["room","Room ID","text",true],["assignedTo","Housekeeping staff ID","text",true],["taskType","Task type","select",true,["Cleaning","Deep Cleaning","Room Inspection"]],["description","Task description","text"],["priority","Priority","select",false,["Low","Medium","High"]]],
    createRoles: ["admin","manager","receptionist"]
  },
  maintenance: {
    title: "Maintenance", singular: "Maintenance request", endpoint: "/maintenance", eyebrow: "PROPERTY CARE", description: "Track reported issues and maintenance progress.",
    columns: [["room","Room"],["title","Issue"],["priority","Priority"],["status","Status"],["reportedBy","Reported by"]],
    fields: [["room","Room ID","text",true],["title","Issue title","text",true],["description","Description","text",true],["priority","Priority","select",false,["Low","Medium","High","Urgent"]]],
    createRoles: ["admin","manager","receptionist"]
  },
  invoices: {
    title: "Billing & Invoices", singular: "Invoice", endpoint: "/invoices", eyebrow: "FINANCE", description: "Generate guest invoices and record payments.",
    columns: [["invoiceNumber","Invoice"],["guestName","Guest"],["roomCharges","Room (PKR)"],["serviceCharges","Services (PKR)"],["totalAmount","Total (PKR)"],["paidAmount","Paid (PKR)"],["paymentStatus","Payment"]],
    fields: [["bookingId","Booking ID","text",true],["serviceCharges","Service charges (PKR)","number"],["taxRate","Tax rate (%)","number"],["paymentMethod","Payment method","select",false,["Cash","Card","Bank Transfer","Other"]],["notes","Notes","text"]],
    createRoles: ["admin","manager","receptionist"]
  }
};

function displayValue(row, key) {
  let value = row[key];
  if (key === "room") value = value?.roomNumber || value;
  if (key === "assignedTo" || key === "reportedBy") value = value?.name || value;
  if (key === "isActive") return value ? "Active" : "Inactive";
  if (["checkIn","checkOut"].includes(key) && value) return new Date(value).toLocaleDateString();
  if (["price","totalAmount","roomCharges","serviceCharges","paidAmount"].includes(key) && value !== undefined) return Number(value).toLocaleString();
  return value ?? "—";
}

function DataPage({ type, user }) {
  const config = configs[type];
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const canCreate = config.createRoles.includes(user.role);
  const load = async () => {
    setLoading(true); setError("");
    try {
      const { data } = await api.get(config.endpoint);
      const key = type === "rooms" ? "rooms" : type === "bookings" ? "bookings" : type === "guests" ? "guests" : type === "staff" ? "staff" : type === "housekeeping" ? "tasks" : type === "maintenance" ? "maintenance" : "invoices";
      setRows(data[key] || []);
    } catch (e) { setError(e.response?.data?.message || "Unable to load records. Check permissions and backend."); }
    finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [type]);
  const filtered = useMemo(() => rows.filter(row => JSON.stringify(row).toLowerCase().includes(search.toLowerCase())), [rows, search]);

  const create = async (e) => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      await api.post(config.endpoint, config.payload ? config.payload(form) : form);
      setModal(false); setForm({}); await load();
    } catch (e) { setError(e.response?.data?.message || "Could not save this record."); }
    finally { setBusy(false); }
  };

  const action = async (row, operation, body = {}) => {
    try {
      if (type === "bookings") await api.patch(`/bookings/${row._id}/${operation}`);
      if (type === "housekeeping") await api.patch(`/housekeeping/${row._id}/status`, body);
      if (type === "maintenance") await api.patch(`/maintenance/${row._id}/${operation}`, body);
      if (type === "invoices") await api.patch(`/invoices/${row._id}/payment`, body);
      if (type === "staff" && operation === "deactivate") await api.patch(`/staff/${row._id}/deactivate`);
      await load();
    } catch (e) { setError(e.response?.data?.message || "Action could not be completed."); }
  };

  return <>
    <PageHeading eyebrow={config.eyebrow} title={config.title} description={config.description}
      action={<div className="heading-actions"><button className="outline-btn" onClick={load}><RefreshCw size={16} /> Refresh</button>{canCreate && <button className="primary-btn" onClick={() => setModal(true)}><Plus size={17} /> Add {config.singular}</button>}</div>} />
    {error && <div className="error-banner"><AlertCircle size={17} />{error}</div>}
    <section className="panel data-panel">
      <div className="data-toolbar"><div className="record-count">{loading ? "Loading..." : `${filtered.length} records`}<span> in {config.title.toLowerCase()}</span></div><div className="search-box"><Search size={16} /><input placeholder="Search records..." value={search} onChange={e => setSearch(e.target.value)} /></div></div>
      {loading ? <Loading /> : filtered.length ? <div className="table-wrap"><table><thead><tr>{config.columns.map(([k,label]) => <th key={k}>{label}</th>)}<th>Actions</th></tr></thead><tbody>{filtered.map(row => <tr key={row._id}>{config.columns.map(([key]) => <td key={key}>{key === "status" || key === "paymentStatus" ? <Status value={row[key]} /> : displayValue(row, key)}</td>)}<td><div className="table-actions">{type === "bookings" && row.status === "Confirmed" && <button className="mini-btn" onClick={() => action(row,"checkin")}>Check in</button>}{type === "bookings" && row.status === "Checked In" && <button className="mini-btn" onClick={() => action(row,"checkout")}>Check out</button>}{type === "bookings" && row.status === "Confirmed" && <button className="mini-btn danger-mini" onClick={() => action(row,"cancel")}>Cancel</button>}{type === "housekeeping" && row.status !== "Completed" && <select className="mini-select" value={row.status} onChange={e => action(row,"status",{status:e.target.value})}><option>Pending</option><option>In Progress</option><option>Completed</option></select>}{type === "maintenance" && row.status !== "Completed" && <button className="mini-btn" onClick={() => action(row,"complete")}>Complete</button>}{type === "invoices" && row.paymentStatus !== "Paid" && <button className="mini-btn" onClick={() => { const amount = window.prompt("Enter payment amount (PKR):"); if (amount) action(row,"payment",{amount:Number(amount),paymentMethod:"Cash"}); }}>Record payment</button>}{type === "staff" && row.isActive && row._id !== user.id && <button className="mini-btn danger-mini" onClick={() => { if (window.confirm("Deactivate this staff account?")) action(row,"deactivate"); }}>Deactivate</button>}{type === "guests" && <span className="muted small-text">Profile saved</span>}</div></td></tr>)}</tbody></table></div> : <Empty text="No records found. Add your first record to get started." />}
    </section>
    {modal && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModal(false); }}><form className="modal-card" onSubmit={create}><div className="modal-heading"><div><span className="eyebrow">NEW RECORD</span><h2>Add {config.singular}</h2></div><button type="button" className="icon-btn" onClick={() => setModal(false)}><X size={20} /></button></div><div className="form-grid">{config.fields.map(([key,label,kind="text",required=false,options]) => <label key={key} className={kind === "textarea" ? "full-field" : ""}>{label}{kind === "select" ? <select required={required} value={form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })}><option value="">Select {label.toLowerCase()}</option>{options.map(o => <option key={o}>{o}</option>)}</select> : <input required={required} type={kind} min={kind === "number" ? "0" : undefined} value={form[key] || ""} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={label} />}</label>)}</div><div className="modal-footer"><button type="button" className="outline-btn" onClick={() => setModal(false)}>Cancel</button><button className="primary-btn" disabled={busy}>{busy ? "Saving..." : "Save record"}</button></div></form></div>}
  </>;
}

function RoomsPage() { return <DataPage type="rooms" user={readUser()} />; }
function BookingsPage() { return <DataPage type="bookings" user={readUser()} />; }
function GuestsPage() { return <DataPage type="guests" user={readUser()} />; }
function StaffPage({ user }) { return <DataPage type="staff" user={user} />; }
function HousekeepingPage({ user }) { return <DataPage type="housekeeping" user={user} />; }
function MaintenancePage() { return <DataPage type="maintenance" user={readUser()} />; }
function InvoicesPage() { return <DataPage type="invoices" user={readUser()} />; }

export default App;
