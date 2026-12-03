import { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

export default function UserLayout() {
  const [searchQuery, setSearchQuery] = useState('');
  const location = useLocation();

  useEffect(() => {
    setSearchQuery('');
  }, [location.pathname]);

  return (
    <div className="d-flex flex-column flex-md-row min-vh-100">
      <Sidebar />
      <main className="main-content flex-grow-1 p-3 p-md-4">
        <Topbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />
        <Outlet context={{ searchQuery, setSearchQuery }} />
      </main>
    </div>
  );
}