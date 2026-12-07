import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearSession } from '../data/store';

export default function Topbar({ onMenu, search, setSearch, showSearch }) {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (!wrapRef.current?.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const logout = () => {
    clearSession();
    setProfileOpen(false);
    navigate('/login');
  };

  return (
    <header className="topbar">
      <div className="topbar-left" style={{ flex: 1, maxWidth: 760 }}>
        <button type="button" className="burger" aria-label="Menu" onClick={onMenu}><i className="bi bi-list" /></button>
        {showSearch && (
          <div className="search-wrap" style={{ position: 'relative', flex: 1 }}>
            <i className="bi bi-search" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: 14 }} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              type="text"
              placeholder="Pencarian"
              className="topbar-search"
              style={{ width: '100%', background: '#F3F2F0', border: '1px solid transparent', borderRadius: 12, padding: '10px 14px 10px 40px', fontSize: 13.5, outline: 'none' }}
            />
          </div>
        )}
      </div>
      <div className="topbar-right">
        <div className="profile-wrap" ref={wrapRef} style={{ position: 'relative' }}>
          <button type="button" className="profile-btn" onClick={() => setProfileOpen((v) => !v)} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 0, cursor: 'pointer', padding: '4px 6px', borderRadius: 10 }}>
            <span className="avatar" style={{ width: 34, height: 34, borderRadius: '50%', background: '#0C4651', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 700 }}>A1</span>
            <span className="profile-name" style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: 4 }}>Admin_001<i className={`bi bi-chevron-${profileOpen ? 'up' : 'down'}`} style={{ fontSize: 11 }} /></span>
          </button>
          {profileOpen && (
            <div className="profile-menu" style={{ position: 'absolute', right: 0, top: 'calc(100% + 8px)', width: 220, background: '#fff', border: '1px solid #e5edf1', borderRadius: 12, boxShadow: '0 12px 30px rgba(15,23,42,.12)', padding: 8, zIndex: 200 }}>
              <div style={{ padding: '10px 10px 12px', borderBottom: '1px solid #eef2f6', marginBottom: 6 }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: '#0f172a' }}>Admin_001</div>
                <div style={{ fontSize: 12, color: '#64748b' }}>admin001@gmail.com</div>
                <span style={{ display: 'inline-block', marginTop: 6, fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: '#e7f3f5', color: '#0C4651' }}>Admin/Owner</span>
              </div>
              <button type="button" onClick={() => { setProfileOpen(false); navigate('/pengaturan'); }} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px', border: 0, background: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13, color: '#334155', textAlign: 'left' }}>
                <i className="bi bi-gear" /> Pengaturan
              </button>
              <button type="button" onClick={logout} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 10, padding: '10px', border: 0, background: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13, color: '#dc2626', textAlign: 'left' }}>
                <i className="bi bi-box-arrow-right" /> Keluar Sistem
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
