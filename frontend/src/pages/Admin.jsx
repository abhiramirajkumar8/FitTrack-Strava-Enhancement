import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { Plus, Save, Trash2, RefreshCw, ShieldCheck, Pencil, X } from "lucide-react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const blank = { name: "", activity: "Running", startPoint: "", destination: "", distance: "", duration: "", difficulty: "Easy", description: "", highlights: "" };
export default function Admin() {
  const { user, initializing } = useAuth();
  const [routes, setRoutes] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function load() {
    try { const { data } = await api.get("/routes"); setRoutes(data); setError(""); }
    catch (err) { setError(err.response?.data?.message || "Could not load routes. Check the API connection."); }
  }
  useEffect(() => { if (user?.role === "admin") load(); }, [user]);
  if (initializing) return <div className="page"><p>Checking administrator access…</p></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "admin") return <div className="page"><div className="error">Administrator access only. Sign in with an administrator account.</div></div>;
  function change(event) { setForm((current) => ({ ...current, [event.target.name]: event.target.value })); }
  function edit(route) {
    setEditing(route._id);
    setForm({ ...blank, ...route, highlights: (route.highlights || []).join(", ") });
    setMessage(""); setError(""); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function reset() { setEditing(null); setForm(blank); }
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(""); setMessage("");
    const payload = {
      name: form.name.trim(), activity: form.activity, startPoint: form.startPoint.trim(), destination: form.destination.trim(),
      distance: Number(form.distance), duration: Number(form.duration), difficulty: form.difficulty,
      description: form.description.trim(), highlights: form.highlights.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 8),
    };
    try {
      if (editing) await api.put(`/routes/${editing}`, payload);
      else await api.post("/routes", payload);
      setMessage(editing ? "Route updated successfully." : "New route added successfully.");
      reset(); await load();
    } catch (err) { setError(err.response?.data?.message || "Unable to save route. Check the required fields."); }
    finally { setBusy(false); }
  }
  async function remove(id) {
    if (!window.confirm("Delete this route? Its ratings and saved references will also be removed.")) return;
    try { await api.delete(`/routes/${id}`); setMessage("Route deleted successfully."); await load(); }
    catch (err) { setError(err.response?.data?.message || "Unable to delete route."); }
  }
  return <div className="page admin-page">
    <div className="intro"><div className="eyebrow"><ShieldCheck size={13} style={{ verticalAlign: "middle" }} /> ADMIN WORKSPACE</div><h1>Manage the <em>routes.</em></h1><p>Keep the FitTrack route catalogue useful, clear and up to date.</p></div>
    <div className="admin-summary"><div><b>{routes.length}</b><span>Published routes</span></div><div><b>{routes.filter((route) => route.difficulty === "Easy").length}</b><span>Beginner-friendly routes</span></div><button className="btn small" onClick={load}><RefreshCw size={14} /> Refresh list</button></div>
    <section className="panel admin-form-panel"><div className="admin-panel-heading"><div><div className="eyebrow">ROUTE CATALOGUE</div><h2>{editing ? <><Pencil size={18} /> Edit route</> : <><Plus size={18} /> Add a new route</>}</h2></div>{editing && <button className="btn small" type="button" onClick={reset}><X size={14} /> Cancel</button>}</div>
      <form className="form admin-form" onSubmit={submit}>
        <label>Route name<input name="name" required maxLength="90" value={form.name} onChange={change} placeholder="e.g. Lakeside Loop" /></label>
        <label>Activity<select name="activity" value={form.activity} onChange={change}><option>Running</option><option>Walking</option><option>Cycling</option></select></label>
        <label>Start point<input name="startPoint" required value={form.startPoint} onChange={change} /></label>
        <label>Destination<input name="destination" required value={form.destination} onChange={change} /></label>
        <label>Distance (km)<input type="number" min="0.2" max="300" step="0.1" name="distance" required value={form.distance} onChange={change} /></label>
        <label>Estimated duration (minutes)<input type="number" min="1" max="1440" name="duration" required value={form.duration} onChange={change} /></label>
        <label>Difficulty<select name="difficulty" value={form.difficulty} onChange={change}><option>Easy</option><option>Moderate</option><option>Challenging</option></select></label>
        <label className="admin-wide">Description<textarea name="description" maxLength="500" required value={form.description} onChange={change} placeholder="Describe the route and its general character." /></label>
        <label className="admin-wide">Highlights <span className="field-hint">Separate items with commas</span><input name="highlights" value={form.highlights} onChange={change} placeholder="Shaded paths, Water nearby, Popular route" /></label>
        <div className="admin-wide admin-actions"><button className="btn dark" disabled={busy}>{busy ? "Saving..." : editing ? <><Save size={15} /> Save changes</> : <><Plus size={15} /> Publish route</>}</button></div>
      </form>
      {message && <p className="success" role="status">{message}</p>}{error && <p className="error" role="alert">{error}</p>}
    </section>
    <section className="panel admin-list"><div className="section-head"><div><div className="eyebrow">PUBLISHED CONTENT</div><h2>Existing routes</h2></div><span>{routes.length} total</span></div>
      {routes.map((route) => <div className="admin-route" key={route._id}><div><b>{route.name}</b><small>{route.activity} · {route.distance} km · {route.difficulty}</small></div><div className="admin-actions"><button className="btn small" onClick={() => edit(route)}><Pencil size={13} /> Edit</button><button className="btn small danger" onClick={() => remove(route._id)}><Trash2 size={13} /> Delete</button></div></div>)}
      {!routes.length && <p className="empty-inline">No routes have been added yet.</p>}
    </section>
  </div>;
}
