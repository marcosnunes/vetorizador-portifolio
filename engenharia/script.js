'use strict';

const sidebar = document.getElementById('sidebar');
const toggle = document.getElementById('menuToggle');
const backdrop = document.getElementById('sidebarBackdrop');

function setSidebarOpen(open) {
  sidebar.classList.toggle('open', open);
  backdrop.classList.toggle('open', open);
  document.body.classList.toggle('sidebar-open', open);
  toggle.setAttribute('aria-expanded', String(open));
}

toggle.addEventListener('click', () => setSidebarOpen(!sidebar.classList.contains('open')));
backdrop.addEventListener('click', () => setSidebarOpen(false));
sidebar.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setSidebarOpen(false)));
