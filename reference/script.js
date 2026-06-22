function switchProfile(name, btn) {
  // Hide all
  document.querySelectorAll('.profile-section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.switcher button:not(.print-btn)').forEach(b => b.classList.remove('active'));
  // Show target
  document.getElementById('perfil-' + name).classList.add('active');
  btn.classList.add('active');
}
