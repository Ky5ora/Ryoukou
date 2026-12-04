import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { clearSession } from '../data/store';

export default function Topbar({ onMenu, search, setSearch }) {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const wrapRef = useRef(null);
  const triggerRef = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (!wrapRef.current?.contains(e.target)) setProfileOpen(false);
    };
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      setProfileOpen((open) => {
        if (open) triggerRef.current?.focus();
        return false;
      });
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKeyDown);
    };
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
      </div>
      <div className="topbar-right">
        <div className="profile-wrap" ref={wrapRef} style={{ position: 'relative' }}>
          <button
            ref={triggerRef}
            type="button"
            className="profile-btn"
            aria-expanded={profileOpen}
            aria-controls="admin-profile-menu"
            aria-haspopup="true"
            onClick={() => setProfileOpen((v) => !v)}
            style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'none', border: 0, cursor: 'pointer', padding: '4px 6px', borderRadius: 10 }}
          >
            <span className="avatar" style={{ width: 34, height: 34, borderRadius: '50%', background: '#0C4651', color: '#fff', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 700 }}>A1</span>
            <span className="profile-name" style={{ fontSize: 13, fontWeight: 600, color: '#334155', display: 'flex', alignItems: 'center', gap: 4 }}>Admin_001<i className={`bi bi-chevron-${profileOpen ? 'up' : 'down'}`} style={{ fontSize: 11 }} /></span>
          </button>
          {profileOpen && (
            <div className="profile-menu" id="admin-profile-menu">
              <div className="profile-menu-head">
                <span className="profile-menu-avatar">A1</span>
                <div className="profile-menu-copy">
                  <strong>Admin_001</strong>
                  <small>admin001@gmail.com</small>
                  <span className="profile-role">Admin/Owner</span>
                </div>
              </div>
              <button type="button" onClick={() => { setProfileOpen(false); navigate('/pengaturan'); }}>
                <i className="bi bi-gear" /> Pengaturan
              </button>
              <button type="button" className="danger" onClick={logout}>
                <i className="bi bi-box-arrow-right" /> Keluar Sistem
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
