/**
 * profile.js – profil pegawai (pojok kanan header) yang dipakai bersama di semua halaman pegawai.
 *
 * Cara pakai (taruh di dalam <header>, menggantikan seluruh blok profil):
 *   <script src="../js/profile.js"></script>
 *
 * Opsional: data-name, data-email, data-role, data-initials, data-settings-href
 *   <script src="../js/profile.js" data-name="Pegawai_001" data-email="pegawai001@gmail.com"></script>
 *
 * ID yang dipakai dashboard.js tetap sama: #profileTrigger, #profileChevron,
 * #profilePopover, #popoverLogoutBtn. Wajib ditaruh SEBELUM dashboard.js.
 * Menu "Pengaturan" sekarang ada di sini, bukan di sidebar.
 */
(() => {
  'use strict';

  const script = document.currentScript;
  const d = script.dataset;

  const name     = d.name     || 'Pegawai_001';
  const email    = d.email    || 'pegawai001@gmail.com';
  const role     = d.role     || 'Staff';
  const initials = d.initials || 'P1';
  const settings = d.settingsHref || '5.pengaturan.html';

  const html = `
<div class="relative shrink-0">
  <button id="profileTrigger" type="button" class="flex items-center gap-3 py-1 px-2 rounded-xl hover:bg-gray-50 transition-colors text-left">
    <div class="w-10 h-10 rounded-full bg-[#0C4651] text-white font-bold text-[13.5px] flex items-center justify-center shrink-0">${initials}</div>
    <div class="hidden sm:block leading-tight">
      <div class="text-[13px] font-bold text-gray-900">${name}</div>
      <div class="text-[11px] font-medium text-gray-500">${role}</div>
    </div>
    <svg id="profileChevron" class="w-4 h-4 text-gray-500 transition-transform duration-200" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  </button>

  <div id="profilePopover" class="hidden absolute right-0 mt-2.5 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 p-5 z-50">
    <div class="flex items-center gap-3.5 pb-4 border-b border-gray-100">
      <div class="w-11 h-11 rounded-full bg-[#0C4651] text-white font-bold text-[14px] flex items-center justify-center shrink-0">${initials}</div>
      <div class="min-w-0">
        <div class="text-[14px] font-bold text-gray-900 truncate">${name}</div>
        <div class="text-[11.5px] text-gray-400 truncate">${email}</div>
        <span class="inline-block mt-1.5 px-2.5 py-0.5 rounded-full bg-[#DCFCE7] text-[#15803D] text-[10.5px] font-bold">${role}</span>
      </div>
    </div>

    <div class="mt-3 space-y-0.5">
      <a id="popoverSettingsLink" href="${settings}" class="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-[13px] font-semibold text-gray-700 hover:bg-gray-50 hover:text-[#0C4651] transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="3"/>
          <path stroke-linecap="round" stroke-linejoin="round" d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
        </svg>
        Pengaturan
      </a>
      <button id="popoverLogoutBtn" type="button" class="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-[13px] font-semibold text-[#EF4444] hover:bg-red-50 transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        Keluar Sistem
      </button>
    </div>
  </div>
</div>`;

  script.insertAdjacentHTML('beforebegin', html);
})();