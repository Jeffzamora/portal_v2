const API = {
  projects: 'api/projects.php',
  contact:  'api/contact.php'
};

function qs(sel){ return document.querySelector(sel); }
function show(el){ el?.classList.remove('d-none'); }
function hide(el){ el?.classList.add('d-none'); }

function escapeHtml(str){
  return String(str ?? '')
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'","&#039;");
}

function renderProjects(items){
  const grid = qs('#projectsGrid');
  grid.innerHTML = '';

  if(!items || items.length === 0){
    grid.innerHTML = `
      <div class="col-12">
        <div class="alert alert-warning mb-0">No hay proyectos para mostrar.</div>
      </div>`;
    return;
  }

  for(const p of items){
    const imgHtml = p.image
      ? `<img class="project-thumb" src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}">`
      : '';

    grid.insertAdjacentHTML('beforeend', `
      <div class="col-md-6 col-lg-4">
        <div class="card project-card h-100">
          ${imgHtml}
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-start gap-2">
              <div>
                <h5 class="fw-bold mb-1">${escapeHtml(p.name)}</h5>
                <div class="text-muted small">${escapeHtml(p.client)}</div>
              </div>
              <span class="project-badge">${escapeHtml(p.status)}</span>
            </div>

            <p class="text-muted mt-3 mb-3">${escapeHtml(p.summary)}</p>

            <div class="d-flex flex-wrap gap-2 mb-3">
              ${(p.stack || []).map(s => `<span class="chip">${escapeHtml(s)}</span>`).join('')}
            </div>

            <div class="d-flex gap-2">
              ${p.url ? `<a class="btn btn-outline-primary btn-sm w-100" href="${p.url}" target="_blank" rel="noopener">
                <i class="bi bi-box-arrow-up-right me-1"></i> Ver
              </a>` : `<button class="btn btn-outline-secondary btn-sm w-100" disabled>Sin link</button>`}

              <a class="btn btn-primary btn-sm w-100" href="#contacto">
                <i class="bi bi-lightning-charge me-1"></i> Cotizar
              </a>
            </div>
          </div>
        </div>
      </div>
    `);
  }
}

async function loadProjects(){
  const state = qs('#projectsState');
  hide(state);

  try{
    show(state);
    state.className = 'alert alert-info';
    state.textContent = 'Cargando proyectos...';

    const res = await fetch(API.projects, { headers: { 'Accept': 'application/json' } });
    if(!res.ok) throw new Error('No se pudo cargar proyectos');

    const data = await res.json();
    if(!data.ok) throw new Error(data.error || 'Error desconocido');

    hide(state);
    renderProjects(data.projects);

  }catch(err){
    show(state);
    state.className = 'alert alert-danger';
    state.textContent = `Error: ${err.message}`;
    renderProjects([]);
  }
}

// Anti-bot: token simple + timestamp mínimo
function initAntiBot(){
  const tokenEl = qs('#dzToken');
  const tsEl = qs('#dzTs');
  const now = Date.now();

  const token = btoa(`${now}.${Math.random().toString(16).slice(2)}`).replaceAll('=','');

  tokenEl.value = token;
  tsEl.value = String(now);
}

function initContactForm(){
  const form = qs('#contactForm');
  const msg  = qs('#formMsg');
  const btn  = qs('#btnSend');
  const btnText = btn?.querySelector('.btn-text');
  const btnLoading = btn?.querySelector('.btn-loading');

  if(!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.className = 'small';
    msg.textContent = '';

    if(!form.checkValidity()){
      form.classList.add('was-validated');
      msg.className = 'small text-danger';
      msg.textContent = 'Revisa los campos requeridos.';
      return;
    }

    btn.disabled = true;
    hide(btnText); show(btnLoading);

    try{
      const fd = new FormData(form);
      const res = await fetch(API.contact, {
        method: 'POST',
        body: fd,
        headers: { 'Accept': 'application/json' }
      });

      const data = await res.json().catch(() => ({}));
      if(!res.ok || !data.ok) throw new Error(data.error || 'No se pudo enviar el mensaje');

      msg.className = 'small text-success';
      msg.textContent = 'Mensaje enviado. Te contactaremos pronto.';
      form.reset();
      form.classList.remove('was-validated');
      initAntiBot(); // re-generar token

    }catch(err){
      msg.className = 'small text-danger';
      msg.textContent = `Error: ${err.message}`;
    }finally{
      btn.disabled = false;
      show(btnText); hide(btnLoading);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initAntiBot();
  initContactForm();
  loadProjects();

  qs('#btnRefreshProjects')?.addEventListener('click', loadProjects);
});
