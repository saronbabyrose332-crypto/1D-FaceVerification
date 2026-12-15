detail dt { color: #9ca3af; font-size: .65rem; font-weight: 700; text-transform: uppercase; }
.detail dd { margin: 4px 0 0; font-size: .82rem; line-height: 1.45; }
#toast-root { position: fixed; z-index: 200; right: 22px; bottom: 22px; display: grid; gap: 8px; }
.toast { padding: 12px 16px; color: #fff; background: var(--green-800); border-radius: 9px; box-shadow: 0 10px 30px rgba(0,0,0,.18); font-size: .78rem; animation: toast-in .2s ease; }
@keyframes toast-in { from { opacity: 0; transform: translateY(8px); } }
.sidebar-overlay { display: none; }

@media (max-width: 1050px) {
  .grid-4 { grid-template-columns: repeat(2, 1fr); }
  .sidebar { position: fixed; inset: 0 auto 0 0; transform: translateX(-100%); }
  .sidebar.open { transform: translateX(0); }
  .sidebar-overlay.show { display: block; position: fixed; inset: 0; z-index: 25; background: rgba(0,0,0,.4); }
  .mobile-menu { display: inline-flex; }
  .top-brand .seal { display: none; }
}
@media (max-width: 820px) {
  .login-page { grid-template-columns: 1fr; }
  .login-visual { display: none; }
  .mobile-brand { display: block; }
  .grid-3, .grid-2 { grid-template-columns: 1fr; }
  .settings-layout { grid-template-columns: 1fr; }
  .settings-tabs { display: flex; overflow-x: auto; }
  .settings-tab { min-width: max-content; }
  .barangay-list { grid-template-columns: repeat(2, 1fr); }
  .hero-brand { display: none; }
}
@media (max-width: 560px) {
  .page { padding: 16px; }
  .topbar { padding: 9px 12px; }
  .top-brand h2 { max-width: 190px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .profile-copy { display: none; }
  .page-heading { align-items: stretch; flex-direction: column; }
  .page-heading .btn { width: 100%; }
  .grid-4 { grid-template-columns: 1fr; }
  .filter-bar { align-items: stretch; }
  .filter-bar > * { width: 100%; }
  .result-count { margin-left: 0; }
  .login-panel { padding: 22px 14px; }
  .login-card { padding: 24px 20px; }
  .detail-grid { grid-template-columns: 1fr; }
  .barangay-list { grid-template-columns: 1fr; }
}

@media print {
  .sidebar, .topbar, .page-heading .btn, .filter-bar { display: none !important; }