import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ShieldCheck, Compass, Heart, SlidersHorizontal, Star, Route as RouteIcon } from "lucide-react";
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from "recharts";
import api from "../api";
import RouteCard from "../components/RouteCard";

const sample = [{ d: "M", v: 2.4 }, { d: "T", v: 4.1 }, { d: "W", v: 3.2 }, { d: "T", v: 5.3 }, { d: "F", v: 2.8 }, { d: "S", v: 6.1 }, { d: "S", v: 4.7 }];
const features = [
  { icon: SlidersHorizontal, number: "01", title: "Find your fit", text: "Search and filter routes by activity, distance, difficulty and community ratings." },
  { icon: ShieldCheck, number: "02", title: "Choose with context", text: "Compare community-reported safety and comfort scores before choosing a route." },
  { icon: Heart, number: "03", title: "Keep it personal", text: "Save favourite routes, share feedback and revisit the places you like." },
];
export default function Dashboard() {
  const [routes, setRoutes] = useState([]);
  const [stats, setStats] = useState({});
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([api.get("/routes?sort=safety"), api.get("/analytics/summary")])
      .then(([routeResponse, statsResponse]) => { setRoutes(routeResponse.data.slice(0, 3)); setStats(statsResponse.data); })
      .catch(() => setError("We could not load live route data. Check that the API and database are running."))
      .finally(() => setBusy(false));
  }, []);
  return <div className="page dashboard-page">
    <section className="hero">
      <div className="hero-copy">
        <div className="eyebrow light">A BETTER WAY TO FIND YOUR NEXT ROUTE</div>
        <h1>Find your<br /><em>own pace.</em></h1>
        <p>Thoughtful route discovery for running, cycling and walking — shaped around your distance, comfort and goals.</p>
        <Link className="btn lime" to="/routes">Explore routes <ArrowRight size={17} /></Link>
        <div className="hero-note"><ShieldCheck size={15} /> Community-informed route insights</div>
      </div>
      <div className="hero-visual">
        <div className="map-spot"><span>ROUTE SPOTLIGHT · BENGALURU</span>
          <svg viewBox="0 0 350 220" role="img" aria-label="Illustration of a winding route"><path d="M15 175 C75 160 50 80 120 110 S190 195 235 120 S290 35 335 55" fill="none" stroke="#d5e4cf" strokeWidth="25" strokeLinecap="round" /><path d="M15 175 C75 160 50 80 120 110 S190 195 235 120 S290 35 335 55" fill="none" stroke="#a7d96a" strokeWidth="4" strokeDasharray="7 8" /><circle cx="15" cy="175" r="8" fill="#9dcc5c" /><circle cx="335" cy="55" r="8" fill="#9dcc5c" /></svg>
          <b>4.8 km <small>Featured park loop</small></b>
        </div><div className="float-tag"><ShieldCheck /> Comfort-first discovery</div>
      </div>
    </section>
    <div className="stats">
      <div><span>ROUTES TO EXPLORE</span><b>{stats.totalRoutes ?? "—"}</b><small>Curated route ideas</small></div>
      <div><span>AVERAGE SAFETY RATING</span><b>{stats.averageSafety ?? "—"}<small>/5</small></b><small>Community feedback</small></div>
      <div><span>AVERAGE DISTANCE</span><b>{stats.averageDistance ?? "—"}<small>km</small></b><small>Across listed routes</small></div>
    </div>
    <section className="section feature-section">
      <div className="section-head"><div><div className="eyebrow">THE FITTRACK DIFFERENCE</div><h2>Three ways to move <em>smarter.</em></h2><p>Simple tools that help make route discovery feel more personal.</p></div></div>
      <div className="feature-grid">{features.map(({ icon: Icon, number, title, text }) => <article className="feature-card" key={number}><div className="feature-top"><span>{number}</span><Icon size={21} /></div><h3>{title}</h3><p>{text}</p></article>)}</div>
    </section>
    <section className="section">
      <div className="section-head"><div><div className="eyebrow">HANDPICKED FOR YOU</div><h2>Routes worth <em>exploring.</em></h2><p>Community-rated route ideas to plan with more context.</p></div><Link className="text-link" to="/routes">View all routes <ArrowRight size={16} /></Link></div>
      {error && <div className="error">{error}</div>}
      {busy ? <div className="route-grid"><div className="skeleton" /><div className="skeleton" /><div className="skeleton" /></div> : <div className="route-grid">{routes.map((route) => <RouteCard key={route._id} route={route} />)}</div>}
    </section>
    <section className="insight"><div><div className="eyebrow light">A LITTLE EXTRA MOTIVATION</div><h2>Progress is a path,<br /><em>not a finish line.</em></h2><p>Build consistency one route at a time. Choose a distance that feels right for today.</p><Link className="btn lime" to="/routes">Find your next route <ArrowRight size={16} /></Link></div><div className="chart"><span>ILLUSTRATIVE WEEKLY ACTIVITY</span><b>28.6 <small>km</small></b><ResponsiveContainer width="100%" height={145}><AreaChart data={sample}><defs><linearGradient id="fittrackFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#b8e879" stopOpacity=".4" /><stop offset="100%" stopColor="#b8e879" stopOpacity="0" /></linearGradient></defs><XAxis dataKey="d" tick={{ fill: "#bac7b5", fontSize: 11 }} axisLine={false} tickLine={false} /><Tooltip /><Area dataKey="v" stroke="#b8e879" fill="url(#fittrackFill)" strokeWidth={3} /></AreaChart></ResponsiveContainer><small className="chart-note">Sample illustration — not personal activity data.</small></div></section>
    <div className="safety-footnote"><ShieldCheck size={16} /> Route scores are community/demo feedback. They do not confirm current safety, road closures or live hazards.</div>
  </div>;
}
