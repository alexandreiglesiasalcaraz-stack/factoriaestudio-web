/* Botón de modo claro / oscuro de la gestión de Lab */
(() => { const b = document.getElementById('tema'); if (!b) return; b.addEventListener('click', () => { const r = document.documentElement; r.dataset.tema = r.dataset.tema === 'oscuro' ? 'claro' : 'oscuro'; try { localStorage.setItem('fl-tema', r.dataset.tema); } catch (e) {} }); })();
