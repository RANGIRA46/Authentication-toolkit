// Modular auth demo script
const demo = (() => {
  // --- state & config ---
  const state = {
    username: '',
    authenticated: false,
    token: null,
    theme: 'light'
  };

  const config = {
    persistKey: 'auth-demo:v1',
  };

  // --- extensions registry ---
  const extensions = new Map();
  const enabled = new Set();

  function registerExtension(id, descriptor){
    if(extensions.has(id)) throw new Error('Extension exists: '+id);
    extensions.set(id, Object.assign({id, enabled:false}, descriptor));
  }

  function enableExtension(id){
    const ext = extensions.get(id);
    if(!ext) return false;
    if(ext.enabled) return true;
    ext.enabled = true;
    enabled.add(id);
    ext.activate && ext.activate({state, config, api});
    renderExtensionsList();
    return true;
  }

  function disableExtension(id){
    const ext = extensions.get(id);
    if(!ext) return false;
    if(!ext.enabled) return true;
    ext.enabled = false;
    enabled.delete(id);
    ext.deactivate && ext.deactivate({state, config, api});
    renderExtensionsList();
    return true;
  }

  const api = { registerExtension, enableExtension, disableExtension, getState: () => state };

  // --- DOM helpers ---
  const $ = sel => document.querySelector(sel);

  function q(id){ return document.getElementById(id); }

  // --- UI wiring ---
  function initUI(){
    q('loginBtn').addEventListener('click', simulateLogin);
    q('clearStateBtn').addEventListener('click', clearState);
    q('username').addEventListener('input', e => state.username = e.target.value);
    q('password').addEventListener('input', ()=>{});

    q('extensionsBtn').addEventListener('click', ()=> q('extensionsPanel').hidden = false);
    q('closeExt').addEventListener('click', ()=> q('extensionsPanel').hidden = true);

    q('exportBtn').addEventListener('click', ()=>{
      const exportExt = extensions.get('export-import');
      exportExt && exportExt.exportState && exportExt.exportState();
    });
    q('importBtn').addEventListener('click', ()=> q('importFile').click());
    q('importFile').addEventListener('change', async (e)=>{
      const file = e.target.files && e.target.files[0];
      if(!file) return;
      const importExt = extensions.get('export-import');
      const text = await file.text();
      try{
        importExt && importExt.importState && importExt.importState(JSON.parse(text));
      }catch(err){
        alert('Invalid JSON');
      }
      q('importFile').value = '';
    });

    const themeToggle = q('themeToggle');
    themeToggle.addEventListener('change', (e)=>{
      state.theme = e.target.checked ? 'dark' : 'light';
      applyTheme();
      // notify extensions
      const ext = extensions.get('local-storage');
      ext && ext.save && ext.save();
    });

    render();
    renderExtensionsList();
  }

  function render(){
    q('username').value = state.username || '';
    q('authStatus').textContent = String(!!state.authenticated);
    q('token').textContent = state.token || '—';
    q('loginResult').hidden = !state.token;
    if(state.token) q('loginResult').textContent = JSON.stringify({token: state.token, user: state.username}, null, 2);
    q('themeToggle').checked = state.theme === 'dark';
    applyTheme();
  }

  function renderExtensionsList(){
    const container = q('extensionsList');
    container.innerHTML = '';
    for(const [id, ext] of extensions){
      const el = document.createElement('div');
      el.className = 'ext-item';
      const left = document.createElement('div');
      left.innerHTML = `<strong>${ext.name}</strong><div style="font-size:12px;color:var(--muted)">${ext.description||''}</div>`;
      const right = document.createElement('div');
      const toggle = document.createElement('input');
      toggle.type = 'checkbox';
      toggle.checked = !!ext.enabled;
      toggle.addEventListener('change', ()=>{
        if(toggle.checked) enableExtension(id); else disableExtension(id);
      });
      right.appendChild(toggle);
      el.appendChild(left); el.appendChild(right);
      container.appendChild(el);
    }
  }

  // --- actions ---
  function simulateLogin(){
    const user = q('username').value || 'anonymous';
    // fake token
    state.username = user;
    state.authenticated = true;
    state.token = btoa(`${user}:${Date.now()}`);
    render();
    // inform extensions
    for(const ext of extensions.values()){
      ext.onStateChange && ext.onStateChange(state);
    }
  }

  function clearState(){
    state.username = '';
    state.authenticated = false;
    state.token = null;
    render();
    for(const ext of extensions.values()){
      ext.onStateChange && ext.onStateChange(state);
    }
  }

  // --- theme ---
  function applyTheme(){
    document.documentElement.setAttribute('data-theme', state.theme === 'dark' ? 'dark' : 'light');
  }

  // --- extensions: local-storage persistence ---
  registerExtension('local-storage', {
    name: 'Local Storage Persistence',
    description: 'Auto-saves demo state and theme to localStorage and restores on load.',
    activate({state, config, api}){
      // restore
      try{
        const raw = localStorage.getItem(config.persistKey);
        if(raw){
          const saved = JSON.parse(raw);
          Object.assign(state, saved);
        }
      }catch(e){}
      // initial render in case restored
      render();
    },
    save(){
      try{ localStorage.setItem(config.persistKey, JSON.stringify(state)); }catch(e){}
    },
    onStateChange(s){ this.save && this.save(); }
  });

  // --- extensions: export/import ---
  registerExtension('export-import', {
    name: 'Export / Import',
    description: 'Export demo state to a JSON file or import a saved state.',
    exportState(){
      const payload = JSON.stringify(state, null, 2);
      const blob = new Blob([payload], {type: 'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'auth-demo-state.json';
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
    },
    importState(obj){
      if(obj && typeof obj === 'object'){
        Object.assign(state, obj);
        render();
      }
    }
  });

  // --- bootstrap ---
  function bootstrap(){
    document.addEventListener('DOMContentLoaded', ()=>{
      initUI();
      // enable sensible defaults
      enableExtension('local-storage');
      enableExtension('export-import');
      // if local-storage restored something ensure theme persisted on document
      applyTheme();
    });
  }

  return { bootstrap };
})();

demo.bootstrap();
