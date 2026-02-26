/* 
  Interaktiver Lebenslauf – reines JavaScript (keine Frameworks)

  Interaktivität:
  - Abschnitte ein-/ausblenden (per aria-expanded + data-state)
  - Mini-Details pro Eintrag
  - Alles öffnen / alles schließen
  - Theme Toggle (persistiert in localStorage)
  - Skill-Filter + animierte Skill-Balken (Animation wird per JS angestoßen)
*/

(function(){
  'use strict';

  const root = document.documentElement;
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ---------- Helpers ----------
  function setCollapsibleState(contentEl, isOpen){
    if (!contentEl) return;
    contentEl.setAttribute('data-state', isOpen ? 'open' : 'closed');
  }

  function setToggleVisual(toggleBtn, isOpen){
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    const arrow = toggleBtn.querySelector('.toggle-arrow');
    if (arrow) arrow.style.transform = isOpen ? 'rotate(0deg)' : 'rotate(-90deg)';
  }

  function byId(id){
    return document.getElementById(id);
  }

  // ---------- Section toggles ----------
  const sectionToggles = Array.from(document.querySelectorAll('[data-toggle]'));
  sectionToggles.forEach(btn => {
    const controlsId = btn.getAttribute('aria-controls');
    const content = byId(controlsId);

    // Init (open)
    setCollapsibleState(content, true);
    setToggleVisual(btn, true);

    btn.addEventListener('click', () => {
      const currentlyOpen = btn.getAttribute('aria-expanded') === 'true';
      const nextOpen = !currentlyOpen;
      setCollapsibleState(content, nextOpen);
      setToggleVisual(btn, nextOpen);
    });
  });

  // ---------- Mini detail toggles ----------
  const miniToggles = Array.from(document.querySelectorAll('[data-mini-toggle]'));
  miniToggles.forEach(btn => {
    const controlsId = btn.getAttribute('aria-controls');
    const content = byId(controlsId);

    // Init (closed)
    setCollapsibleState(content, false);
    btn.setAttribute('aria-expanded', 'false');

    btn.addEventListener('click', () => {
      const currentlyOpen = btn.getAttribute('aria-expanded') === 'true';
      const nextOpen = !currentlyOpen;
      btn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
      setCollapsibleState(content, nextOpen);

      // Small JS-driven animation: scroll into view when opening
      if (nextOpen && content){
        window.setTimeout(() => {
          content.scrollIntoView({behavior: 'smooth', block: 'nearest'});
        }, 120);
      }
    });
  });

  // ---------- Expand / Collapse all ----------
  const btnExpand = document.getElementById('btn-expand');
  const btnCollapse = document.getElementById('btn-collapse');

  function setAllSections(open){
    sectionToggles.forEach(btn => {
      const controlsId = btn.getAttribute('aria-controls');
      const content = byId(controlsId);
      setCollapsibleState(content, open);
      setToggleVisual(btn, open);
    });
  }

  if (btnExpand) btnExpand.addEventListener('click', () => setAllSections(true));
  if (btnCollapse) btnCollapse.addEventListener('click', () => setAllSections(false));

  // ---------- Theme toggle (persisted) ----------
  const btnTheme = document.getElementById('btn-theme');
  const THEME_KEY = 'cv_theme';

  function applyTheme(theme){
    if (theme === 'dark'){
      root.setAttribute('data-theme', 'dark');
      if (btnTheme) btnTheme.setAttribute('aria-pressed', 'true');
    }else{
      root.removeAttribute('data-theme');
      if (btnTheme) btnTheme.setAttribute('aria-pressed', 'false');
    }
  }

  const saved = localStorage.getItem(THEME_KEY);
  if (saved) applyTheme(saved);

  if (btnTheme){
    btnTheme.addEventListener('click', () => {
      const isDark = root.getAttribute('data-theme') === 'dark';
      const next = isDark ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  // ---------- Skill filter ----------
  const skillFilter = document.getElementById('skill-filter');
  const skills = Array.from(document.querySelectorAll('.skill'));

  function applySkillFilter(value){
    skills.forEach(li => {
      const tag = li.getAttribute('data-skill');
      const visible = (value === 'all') || (tag === value);
      li.hidden = !visible;
    });
  }

  if (skillFilter){
    skillFilter.addEventListener('change', () => {
      applySkillFilter(skillFilter.value);
    });
  }

  // ---------- Skill bar animation ----------
  const btnAnimate = document.getElementById('btn-animate');

  // JS-driven animation: set widths in small steps (instead of only CSS transition)
  function animateSkillBars(){
    const visibleSkills = skills.filter(s => !s.hidden);
    visibleSkills.forEach(li => {
      const fill = li.querySelector('.bar-fill');
      const target = Number(li.getAttribute('data-level') || '0');
      if (!fill || !Number.isFinite(target)) return;

      // reset
      fill.style.width = '0%';

      let current = 0;
      const step = Math.max(1, Math.round(target / 30)); // ~30 frames
      const timer = window.setInterval(() => {
        current += step;
        if (current >= target){
          current = target;
          fill.style.width = current + '%';
          window.clearInterval(timer);
        }else{
          fill.style.width = current + '%';
        }
      }, 16); // ~60fps
    });
  }

  if (btnAnimate) btnAnimate.addEventListener('click', animateSkillBars);

  // Optional: animate once when skills section is first opened/visible
  const skillsSection = document.getElementById('skills');
  if ('IntersectionObserver' in window && skillsSection){
    let done = false;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!done && e.isIntersecting){
          done = true;
          animateSkillBars();
          io.disconnect();
        }
      });
    }, {threshold: 0.3});
    io.observe(skillsSection);
  }else{
    // fallback
    animateSkillBars();
  }

})();
