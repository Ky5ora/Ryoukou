/* RYOKOU universal admin profile dropdown */
(() => {
  const escapeHtml = (value) => String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function readSession() {
    try {
      const raw = localStorage.getItem('ryokouSession');
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.warn(error);
      return null;
    }
  }

  function initials(name) {
    return String(name || 'Admin RYOKOU')
      .trim().split(/\s+/).slice(0, 2)
      .map(part => part.charAt(0).toUpperCase()).join('') || 'AR';
  }

  function initProfile() {
    const session = readSession();
    const isPegawai = session?.role === 'pegawai';
    const displayName = session?.name || (isPegawai ? 'Pegawai RYOKOU' : 'Admin_001');
    const displayEmail = session?.email || (isPegawai ? 'pegawai001@gmail.com' : 'admin001@gmail.com');
    const displayRole = isPegawai ? 'Pegawai' : 'Admin/Owner';
    const avatarText = initials(displayName);

    document.querySelectorAll('.profile-trigger-name').forEach(el => { el.textContent = displayName; });
    document.querySelectorAll('.profile-trigger-role').forEach(el => { el.textContent = displayRole; });
    document.querySelectorAll('.profile-trigger-email').forEach(el => { el.textContent = displayEmail; });
    document.querySelectorAll('.profile-text b').forEach(el => { el.textContent = displayName; });
    document.querySelectorAll('.profile-text small').forEach(el => { el.textContent = displayRole; });

    // Workflow pages use a decorative .workflow-profile; convert it to an actual trigger.
    document.querySelectorAll('.workflow-profile').forEach((profile) => {
      if (profile.dataset.profileReady === '1' || profile.id === 'profileTrigger') return;
      profile.dataset.profileReady = '1';
      profile.classList.add('workflow-profile-trigger');
      profile.setAttribute('role', 'button');
      profile.setAttribute('tabindex', '0');
      profile.setAttribute('aria-haspopup', 'menu');
      profile.setAttribute('aria-expanded', 'false');

      const avatar = profile.querySelector('.avatar');
      if (avatar) avatar.textContent = avatarText;
      const nameEl = profile.querySelector('.profile-copy strong');
      const roleEl = profile.querySelector('.profile-copy small');
      if (nameEl) nameEl.textContent = displayName;
      if (roleEl) roleEl.textContent = displayRole;

      const dropdown = document.createElement('div');
      dropdown.className = 'workflow-profile-dropdown';
      dropdown.setAttribute('role', 'menu');
      dropdown.innerHTML = `
        <div class="workflow-profile-dropdown-head">
          <span class="workflow-profile-dropdown-avatar">${escapeHtml(avatarText)}</span>
          <div class="workflow-profile-dropdown-copy">
            <strong>${escapeHtml(displayName)}</strong>
            <span>${escapeHtml(displayEmail)}</span>
            <em>${escapeHtml(displayRole)}</em>
          </div>
        </div>
        <a role="menuitem" href="Pengaturan.html"><i class="bi bi-gear"></i><span>Pengaturan</span></a>
        <button type="button" role="menuitem" class="workflow-profile-logout"><i class="bi bi-box-arrow-right"></i><span>Keluar dari ${isPegawai ? 'Pegawai' : 'Admin'}</span></button>`;
      profile.insertAdjacentElement('afterend', dropdown);

      const toggle = () => {
        const open = dropdown.classList.contains('is-open');
        document.querySelectorAll('.workflow-profile-dropdown.is-open').forEach(el => {
          el.classList.remove('is-open');
          el.previousElementSibling?.setAttribute('aria-expanded', 'false');
        });
        if (!open) {
          dropdown.classList.add('is-open');
          profile.setAttribute('aria-expanded', 'true');
        }
      };
      profile.addEventListener('click', event => { event.stopPropagation(); toggle(); });
      profile.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle(); }
      });
      dropdown.addEventListener('click', event => event.stopPropagation());
      dropdown.querySelector('.workflow-profile-logout').addEventListener('click', () => {
        dropdown.classList.remove('is-open');
        profile.setAttribute('aria-expanded', 'false');
        if (window.RyokouStore) window.RyokouStore.clearSession();
        else localStorage.removeItem('ryokouSession');
        window.location.href = '1.login.html';
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initProfile);
  else initProfile();
})();
