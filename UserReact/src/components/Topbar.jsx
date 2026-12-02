import { Link } from 'react-router-dom';

export default function Topbar() {
  return (
    <div
      className="topbar-wrapper mb-4 sticky-top d-flex justify-content-end align-items-center gap-2"
      style={{ top: 0, zIndex: 1020 }}
    >
      <div id="loggedInProfile" className="d-flex align-items-center gap-2">
        <Link
          to="/notifikasi"
          id="btnNotifikasi"
          className="btn btn-white rounded-circle p-2 border d-flex align-items-center justify-content-center shadow-sm bg-white"
          style={{ width: '38px', height: '38px', minWidth: '38px' }}
          title="Notifikasi"
        >
          <img src="/assets/icon-notif.svg" width="18" alt="Notifikasi" id="iconNotifImg" />
        </Link>
        <Link
          to="/profil"
          className="d-flex align-items-center justify-content-center bg-white rounded-circle border p-1 shadow-sm text-decoration-none"
          style={{ width: '40px', height: '40px', minWidth: '40px' }}
          title="Profil Pengguna"
        >
          <img
            src="/assets/icon-profil-user.svg"
            width="28"
            height="28"
            className="rounded-circle object-fit-cover"
            alt="Profil"
          />
        </Link>
      </div>
    </div>
  );
}