import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function Layout() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const location = useLocation();
  const showSearch = location.pathname === '/dashboard';

  useEffect(() => { setOpen(false); setSearch(''); }, [location.pathname]);

  return (
    <div className="shell">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="main-wrap">
        <Topbar onMenu={() => setOpen(v => !v)} search={search} setSearch={setSearch} showSearch={showSearch} />
        {open && <button type="button" className="backdrop" aria-label="Tutup menu" onClick={() => setOpen(false)} />}
        <div className="content-slot"><Outlet context={{ search }} /></div>
      </div>
    </div>
  );
}
