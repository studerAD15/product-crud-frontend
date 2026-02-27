import { useState, useEffect, useCallback } from "react";

const API = "https://product-crud-backend-58ty.onrender.com/api/products";
const CATEGORIES = ["Electronics", "Clothing", "Food", "Books", "Home", "Sports", "Beauty", "Toys", "Other"];
const EMPTY_FORM = { name: "", price: "", category: "", description: "", inStock: true };

export default function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toast, setToast] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const notify = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (search) p.append("search", search);
      if (filterCat) p.append("category", filterCat);
      const res = await fetch(`${API}?${p}`);
      setProducts(await res.json());
    } catch {
      notify("Could not reach server", "error");
    } finally {
      setLoading(false);
    }
  }, [search, filterCat]);

  useEffect(() => {
    const t = setTimeout(loadProducts, 350);
    return () => clearTimeout(t);
  }, [loadProducts]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Required";
    if (!form.price || isNaN(form.price) || Number(form.price) < 0) e.price = "Valid price needed";
    setFormErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    try {
      const method = editId ? "PUT" : "POST";
      const url = editId ? `${API}/${editId}` : API;
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, price: Number(form.price) }),
      });
      if (!res.ok) throw new Error();
      notify(editId ? "Product updated!" : "Product added!");
      closeModal();
      loadProducts();
    } catch {
      notify("Save failed", "error");
    }
  };

  const openEdit = (p) => {
    setForm({ name: p.name, price: p.price, category: p.category || "", description: p.description || "", inStock: p.inStock });
    setEditId(p._id);
    setFormErrors({});
    setShowModal(true);
  };

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setEditId(null);
    setFormErrors({});
    setShowModal(true);
  };

  const closeModal = () => { setShowModal(false); setEditId(null); setForm(EMPTY_FORM); setFormErrors({}); };

  const confirmDelete = async () => {
    try {
      await fetch(`${API}/${deleteTarget._id}`, { method: "DELETE" });
      notify("Deleted successfully");
      setDeleteTarget(null);
      loadProducts();
    } catch { notify("Delete failed", "error"); }
  };

  const catColor = (cat) => {
    const map = { Electronics: "#3b82f6", Clothing: "#ec4899", Food: "#f59e0b", Books: "#8b5cf6",
      Home: "#10b981", Sports: "#ef4444", Beauty: "#f43f5e", Toys: "#06b6d4", Other: "#6b7280" };
    return map[cat] || "#6b7280";
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,wght@0,400;0,600;0,700;0,900;1,400&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --bg: #faf9f7;
          --surface: #ffffff;
          --border: #e8e4de;
          --border2: #d4cfc7;
          --text: #1a1814;
          --muted: #8a8378;
          --ink: #3d3830;
          --accent: #c85c2d;
          --accent-light: #fdf0ea;
          --accent2: #2d6ac8;
          --green: #2a7a4b;
          --green-bg: #edf7f1;
          --red: #c82d2d;
          --red-bg: #fdeaea;
          --shadow: 0 1px 3px rgba(0,0,0,0.06), 0 4px 12px rgba(0,0,0,0.04);
          --shadow-lg: 0 8px 30px rgba(0,0,0,0.1), 0 2px 8px rgba(0,0,0,0.06);
          --radius: 14px;
        }

        body {
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: var(--bg);
          color: var(--text);
          min-height: 100vh;
        }

        /* NOISE TEXTURE OVERLAY */
        body::before {
          content: '';
          position: fixed; inset: 0; z-index: 0; pointer-events: none;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.035'/%3E%3C/svg%3E");
          opacity: 0.4;
        }

        /* HEADER */
        .header {
          position: sticky; top: 0; z-index: 50;
          background: rgba(250,249,247,0.88);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid var(--border);
          padding: 0 40px;
          display: flex; align-items: center; justify-content: space-between;
          height: 68px;
        }
        .logo {
          font-family: 'Fraunces', serif;
          font-size: 1.55rem; font-weight: 900;
          color: var(--text); letter-spacing: -0.5px;
        }
        .logo em { color: var(--accent); font-style: italic; }
        .header-meta { font-size: 0.78rem; color: var(--muted); }

        /* MAIN LAYOUT */
        .layout {
          max-width: 1280px; margin: 0 auto;
          padding: 40px 40px 80px;
          position: relative; z-index: 1;
        }

        /* HERO STRIP */
        .hero {
          display: flex; align-items: flex-end; justify-content: space-between;
          margin-bottom: 36px; gap: 20px; flex-wrap: wrap;
        }
        .hero-left h1 {
          font-family: 'Fraunces', serif;
          font-size: clamp(2rem, 4vw, 3rem); font-weight: 900;
          line-height: 1.05; letter-spacing: -1.5px;
          color: var(--text);
        }
        .hero-left h1 em { color: var(--accent); font-style: italic; }
        .hero-left p { color: var(--muted); font-size: 0.9rem; margin-top: 6px; font-weight: 400; }
        .hero-stats {
          display: flex; gap: 28px; align-items: center;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius);
          padding: 16px 24px;
          box-shadow: var(--shadow);
        }
        .stat { text-align: center; }
        .stat-val {
          font-family: 'Fraunces', serif;
          font-size: 1.6rem; font-weight: 700; line-height: 1;
          color: var(--text);
        }
        .stat-label { font-size: 0.72rem; color: var(--muted); text-transform: uppercase; letter-spacing: 0.8px; margin-top: 3px; }
        .stat-div { width: 1px; height: 36px; background: var(--border); }

        /* TOOLBAR */
        .toolbar {
          display: flex; gap: 10px; align-items: center;
          flex-wrap: wrap; margin-bottom: 28px;
        }
        .search-box {
          position: relative; flex: 1; min-width: 220px;
        }
        .search-icon {
          position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
          color: var(--muted); pointer-events: none; width: 16px; height: 16px;
        }
        .search-box input {
          width: 100%; padding: 11px 14px 11px 40px;
          border: 1px solid var(--border); border-radius: 10px;
          background: var(--surface); color: var(--text);
          font-family: 'Plus Jakarta Sans', sans-serif; font-size: 0.88rem;
          outline: none; transition: all 0.15s;
          box-shadow: var(--shadow);
        }
        .search-box input:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(200,92,45,0.1); }
        .search-box input::placeholder { color: var(--muted); }

        select.cat-filter {
          padding: 11px 36px 11px 14px; border: 1px solid var(--border);
          border-radius: 10px; background: var(--surface); color: var(--text);
          font-family: 'Plus Jakarta Sans', sans-serif; font-size: 0.88rem;
          appearance: none; cursor: pointer; outline: none;
          min-width: 150px; box-shadow: var(--shadow);
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%238a8378' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
          background-repeat: no-repeat; background-position: right 14px center;
          transition: all 0.15s;
        }
        select.cat-filter:focus { border-color: var(--accent); }

        .btn {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 10px 20px; border-radius: 10px; border: none;
          font-family: 'Plus Jakarta Sans', sans-serif; font-size: 0.875rem; font-weight: 600;
          cursor: pointer; transition: all 0.15s; white-space: nowrap;
        }
        .btn-add {
          background: var(--accent); color: #fff;
          padding: 11px 24px;
          box-shadow: 0 2px 8px rgba(200,92,45,0.35);
        }
        .btn-add:hover { background: #b34f24; transform: translateY(-1px); box-shadow: 0 4px 16px rgba(200,92,45,0.4); }
        .btn-add:active { transform: translateY(0); }
        .btn-clear { background: var(--surface); color: var(--muted); border: 1px solid var(--border); }
        .btn-clear:hover { color: var(--text); border-color: var(--border2); }
        .btn-outline-blue { background: #eff6ff; color: var(--accent2); border: 1px solid #bfdbfe; font-size: 0.8rem; padding: 7px 14px; border-radius: 8px; }
        .btn-outline-blue:hover { background: #dbeafe; }
        .btn-outline-red { background: var(--red-bg); color: var(--red); border: 1px solid #fca5a5; font-size: 0.8rem; padding: 7px 14px; border-radius: 8px; }
        .btn-outline-red:hover { background: #fee2e2; }

        /* GRID */
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
          gap: 20px;
        }

        /* CARD */
        .card {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 18px;
          overflow: hidden;
          display: flex; flex-direction: column;
          box-shadow: var(--shadow);
          transition: transform 0.2s, box-shadow 0.2s;
          animation: rise 0.35s ease both;
          position: relative;
        }
        @keyframes rise {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .card:hover { transform: translateY(-5px); box-shadow: var(--shadow-lg); }

        .card-accent-bar {
          height: 4px; width: 100%;
        }

        .card-top {
          padding: 18px 20px 12px;
          display: flex; justify-content: space-between; align-items: flex-start;
        }
        .cat-chip {
          display: inline-flex; align-items: center; gap: 5px;
          padding: 4px 10px; border-radius: 20px;
          font-size: 0.7rem; font-weight: 700; letter-spacing: 0.6px;
          text-transform: uppercase;
        }
        .stock-chip {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 4px 10px; border-radius: 20px;
          font-size: 0.7rem; font-weight: 700;
        }
        .in-stock { background: var(--green-bg); color: var(--green); }
        .out-stock { background: var(--red-bg); color: var(--red); }
        .dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }

        .card-body { padding: 4px 20px 16px; flex: 1; }
        .card-name {
          font-family: 'Fraunces', serif;
          font-size: 1.25rem; font-weight: 700; line-height: 1.25;
          color: var(--text); margin-bottom: 6px; letter-spacing: -0.3px;
        }
        .card-desc { font-size: 0.8rem; color: var(--muted); line-height: 1.5; margin-bottom: 14px; }
        .card-price {
          font-family: 'Fraunces', serif;
          font-size: 1.75rem; font-weight: 900; color: var(--text);
          letter-spacing: -0.5px;
        }
        .card-price sup { font-size: 0.55em; font-weight: 600; vertical-align: super; color: var(--muted); }

        .card-footer {
          padding: 12px 20px;
          border-top: 1px solid var(--border);
          display: flex; gap: 8px; justify-content: flex-end;
          background: #fdfcfb;
        }

        /* EMPTY / LOADING */
        .empty { grid-column: 1/-1; text-align: center; padding: 80px 20px; }
        .empty-icon { font-size: 4rem; margin-bottom: 16px; }
        .empty h3 {
          font-family: 'Fraunces', serif; font-size: 1.4rem; font-weight: 700;
          color: var(--text); margin-bottom: 6px;
        }
        .empty p { color: var(--muted); font-size: 0.88rem; }

        .loading-wrap { grid-column: 1/-1; display: flex; justify-content: center; padding: 60px; }
        .spinner { width: 36px; height: 36px; border: 3px solid var(--border); border-top-color: var(--accent); border-radius: 50%; animation: spin 0.75s linear infinite; }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* MODAL OVERLAY */
        .overlay {
          position: fixed; inset: 0; z-index: 200;
          background: rgba(26,24,20,0.55);
          backdrop-filter: blur(6px);
          display: flex; align-items: center; justify-content: center;
          padding: 20px;
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        .modal {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 22px;
          width: 100%; max-width: 540px;
          padding: 36px;
          box-shadow: 0 32px 80px rgba(0,0,0,0.2);
          animation: modalIn 0.28s cubic-bezier(0.34,1.56,0.64,1) both;
        }
        @keyframes modalIn { from { opacity: 0; transform: scale(0.9) translateY(20px); } to { opacity: 1; transform: none; } }

        .modal-title {
          font-family: 'Fraunces', serif;
          font-size: 1.5rem; font-weight: 800; letter-spacing: -0.5px;
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 28px;
        }
        .modal-close {
          width: 32px; height: 32px; border-radius: 8px; border: 1px solid var(--border);
          background: var(--bg); color: var(--muted); cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem; transition: all 0.15s;
        }
        .modal-close:hover { background: var(--red-bg); color: var(--red); border-color: #fca5a5; }

        .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-full { grid-column: 1/-1; }

        .field { display: flex; flex-direction: column; gap: 6px; }
        .field label {
          font-size: 0.75rem; font-weight: 700;
          color: var(--muted); text-transform: uppercase; letter-spacing: 0.8px;
        }
        .field input, .field select, .field textarea {
          padding: 11px 14px;
          border: 1px solid var(--border); border-radius: 10px;
          background: var(--bg); color: var(--text);
          font-family: 'Plus Jakarta Sans', sans-serif; font-size: 0.9rem;
          outline: none; transition: all 0.15s; appearance: none;
        }
        .field input:focus, .field select:focus, .field textarea:focus {
          border-color: var(--accent); background: #fff;
          box-shadow: 0 0 0 3px rgba(200,92,45,0.1);
        }
        .field input.err, .field select.err { border-color: var(--red); }
        .err-msg { font-size: 0.73rem; color: var(--red); margin-top: 2px; }
        .field textarea { resize: vertical; min-height: 72px; }
        .field select {
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%238a8378' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
          background-repeat: no-repeat; background-position: right 12px center;
          padding-right: 36px;
        }

        .stock-toggle {
          display: flex; align-items: center; gap: 10px;
          padding: 12px 14px; background: var(--bg);
          border: 1px solid var(--border); border-radius: 10px;
          cursor: pointer; transition: all 0.15s;
          user-select: none;
        }
        .stock-toggle:hover { border-color: var(--accent); background: var(--accent-light); }
        .toggle-track {
          width: 36px; height: 20px; border-radius: 10px;
          transition: background 0.2s;
          position: relative; flex-shrink: 0;
        }
        .toggle-thumb {
          position: absolute; top: 2px; left: 2px;
          width: 16px; height: 16px; border-radius: 50%; background: #fff;
          transition: transform 0.2s; box-shadow: 0 1px 3px rgba(0,0,0,0.2);
        }
        .toggle-on { background: var(--green); }
        .toggle-on .toggle-thumb { transform: translateX(16px); }
        .toggle-off { background: var(--border2); }
        .toggle-label { font-size: 0.88rem; font-weight: 500; color: var(--ink); }

        .modal-actions { display: flex; gap: 10px; margin-top: 28px; justify-content: flex-end; }
        .btn-save {
          background: var(--accent); color: #fff; padding: 11px 28px;
          box-shadow: 0 2px 8px rgba(200,92,45,0.3); border-radius: 10px;
        }
        .btn-save:hover { background: #b34f24; }
        .btn-cancel { background: var(--bg); color: var(--muted); border: 1px solid var(--border); border-radius: 10px; }
        .btn-cancel:hover { color: var(--text); border-color: var(--border2); }

        /* CONFIRM */
        .confirm-modal {
          background: var(--surface); border: 1px solid var(--border);
          border-radius: 18px; padding: 32px; max-width: 380px; width: 90%;
          text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.18);
          animation: modalIn 0.25s ease;
        }
        .confirm-modal .warn-icon { font-size: 2.5rem; margin-bottom: 12px; }
        .confirm-modal h3 { font-family: 'Fraunces', serif; font-size: 1.2rem; font-weight: 800; margin-bottom: 8px; }
        .confirm-modal p { color: var(--muted); font-size: 0.85rem; margin-bottom: 24px; line-height: 1.5; }
        .confirm-actions { display: flex; gap: 10px; justify-content: center; }
        .btn-delete-confirm { background: var(--red); color: #fff; border-radius: 10px; padding: 10px 22px; }
        .btn-delete-confirm:hover { background: #b12424; }

        /* TOAST */
        .toast {
          position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%);
          z-index: 999; padding: 13px 24px; border-radius: 12px;
          font-size: 0.875rem; font-weight: 600;
          display: flex; align-items: center; gap: 10px;
          animation: toastIn 0.3s cubic-bezier(0.34,1.56,0.64,1);
          white-space: nowrap; box-shadow: 0 8px 30px rgba(0,0,0,0.15);
        }
        @keyframes toastIn { from { opacity: 0; transform: translateX(-50%) translateY(20px) scale(0.9); } to { opacity: 1; transform: translateX(-50%) translateY(0) scale(1); } }
        .toast-success { background: var(--green); color: #fff; }
        .toast-error { background: var(--red); color: #fff; }

        @media (max-width: 640px) {
          .header, .layout { padding-left: 18px; padding-right: 18px; }
          .hero-stats { display: none; }
          .form-grid { grid-template-columns: 1fr; }
          .modal { padding: 24px 20px; }
        }
      `}</style>

      {/* HEADER */}
      <header className="header">
        <div className="logo">Product<em>Hub</em></div>
        <span className="header-meta">Inventory Manager</span>
      </header>

      <div className="layout">
        {/* HERO */}
        <div className="hero">
          <div className="hero-left">
            <h1>Manage your<br /><em>Products</em></h1>
            <p>Add, edit, search and organise your entire catalogue.</p>
          </div>
          <div className="hero-stats">
            <div className="stat">
              <div className="stat-val">{products.length}</div>
              <div className="stat-label">Total</div>
            </div>
            <div className="stat-div" />
            <div className="stat">
              <div className="stat-val">{products.filter(p => p.inStock).length}</div>
              <div className="stat-label">In Stock</div>
            </div>
            <div className="stat-div" />
            <div className="stat">
              <div className="stat-val">{new Set(products.map(p => p.category).filter(Boolean)).size}</div>
              <div className="stat-label">Categories</div>
            </div>
          </div>
        </div>

        {/* TOOLBAR */}
        <div className="toolbar">
          <div className="search-box">
            <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…" />
          </div>
          <select className="cat-filter" value={filterCat} onChange={e => setFilterCat(e.target.value)}>
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          {(search || filterCat) && (
            <button className="btn btn-clear" onClick={() => { setSearch(""); setFilterCat(""); }}>
              Clear ✕
            </button>
          )}
          <button className="btn btn-add" onClick={openAdd}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Add Product
          </button>
        </div>

        {/* GRID */}
        <div className="grid">
          {loading && <div className="loading-wrap"><div className="spinner"/></div>}
          {!loading && products.length === 0 && (
            <div className="empty">
              <div className="empty-icon">📦</div>
              <h3>{search || filterCat ? "No results found" : "No products yet"}</h3>
              <p>{search || filterCat ? "Try different filters" : "Click \"Add Product\" to get started"}</p>
            </div>
          )}
          {!loading && products.map((p, i) => {
            const color = catColor(p.category);
            return (
              <div className="card" key={p._id} style={{ animationDelay: `${i * 50}ms` }}>
                <div className="card-accent-bar" style={{ background: color }} />
                <div className="card-top">
                  <span className="cat-chip" style={{ background: color + "18", color }}>
                    {p.category || "No category"}
                  </span>
                  <span className={`stock-chip ${p.inStock ? "in-stock" : "out-stock"}`}>
                    <span className="dot" />
                    {p.inStock ? "In Stock" : "Out of Stock"}
                  </span>
                </div>
                <div className="card-body">
                  <div className="card-name">{p.name}</div>
                  {p.description && <div className="card-desc">{p.description}</div>}
                  <div className="card-price"><sup>₹</sup>{Number(p.price).toLocaleString("en-IN")}</div>
                </div>
                <div className="card-footer">
                  <button className="btn btn-outline-blue" onClick={() => openEdit(p)}>
                    ✎ Edit
                  </button>
                  <button className="btn btn-outline-red" onClick={() => setDeleteTarget(p)}>
                    ✕ Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ADD / EDIT MODAL */}
      {showModal && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && closeModal()}>
          <div className="modal">
            <div className="modal-title">
              <span>{editId ? "Edit Product" : "New Product"}</span>
              <button className="modal-close" onClick={closeModal}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="field form-full">
                  <label>Product Name *</label>
                  <input
                    className={formErrors.name ? "err" : ""}
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Mechanical Keyboard"
                  />
                  {formErrors.name && <span className="err-msg">{formErrors.name}</span>}
                </div>
                <div className="field">
                  <label>Price (₹) *</label>
                  <input
                    type="number" min="0" step="0.01"
                    className={formErrors.price ? "err" : ""}
                    value={form.price}
                    onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                    placeholder="0"
                  />
                  {formErrors.price && <span className="err-msg">{formErrors.price}</span>}
                </div>
                <div className="field">
                  <label>Category</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    <option value="">Select…</option>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="field form-full">
                  <label>Description</label>
                  <textarea
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Short description…"
                  />
                </div>
                <div className="form-full">
                  <label className="stock-toggle" onClick={() => setForm(f => ({ ...f, inStock: !f.inStock }))}>
                    <div className={`toggle-track ${form.inStock ? "toggle-on" : "toggle-off"}`}>
                      <div className="toggle-thumb" />
                    </div>
                    <span className="toggle-label">{form.inStock ? "In Stock" : "Out of Stock"}</span>
                  </label>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-cancel" onClick={closeModal}>Cancel</button>
                <button type="submit" className="btn btn-save">
                  {editId ? "Save Changes" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM */}
      {deleteTarget && (
        <div className="overlay" onClick={e => e.target === e.currentTarget && setDeleteTarget(null)}>
          <div className="confirm-modal">
            <div className="warn-icon">🗑️</div>
            <h3>Delete Product?</h3>
            <p>You're about to permanently delete <strong>{deleteTarget.name}</strong>. This action cannot be undone.</p>
            <div className="confirm-actions">
              <button className="btn btn-cancel" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn btn-delete-confirm" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer style={{
        borderTop: '1px solid var(--border)',
        padding: '24px 40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        background: 'var(--surface)',
        position: 'relative',
        zIndex: 1,
      }}>
        <span style={{ fontSize: '0.82rem', color: 'var(--muted)', fontWeight: 400 }}>
          Created by
        </span>
        <span style={{
          fontFamily: "'Fraunces', serif",
          fontWeight: 800,
          fontSize: '0.95rem',
          color: 'var(--text)',
          letterSpacing: '-0.2px',
        }}>
          Aditya Chhikara
        </span>
        <span style={{ color: 'var(--border2)', fontSize: '0.8rem' }}>·</span>
        <a
          href="https://www.linkedin.com/in/aditya-chhikara-9a7453306"
          target="_blank"
          rel="noreferrer"
          style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            fontSize: '0.82rem', fontWeight: 600,
            color: 'var(--accent2)',
            textDecoration: 'none',
            padding: '5px 12px',
            borderRadius: '8px',
            border: '1px solid #bfdbfe',
            background: '#eff6ff',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#dbeafe'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
          onMouseLeave={e => { e.currentTarget.style.background = '#eff6ff'; e.currentTarget.style.transform = 'none'; }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
          </svg>
          LinkedIn
        </a>
      </footer>

      {/* TOAST */}
      {toast && <div className={`toast toast-${toast.type}`}>{toast.msg}</div>}
    </>
  );
}