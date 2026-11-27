import { DETECTION_RULES } from "../detect.ts";
import { escapeHtml, safeJsonForScript } from "../escape.ts";
import {
  ALERT_CIRCLE_ICON,
  ARROW_OUT_ICON,
  BRAND_MARK_SVG,
  CHECK_CIRCLE_ICON,
  CHEVRON_DOWN_ICON,
  CHEVRON_UP_ICON,
  DOWNLOAD_ICON,
  GROUP_ICON,
  LINK_ICON,
  LOGOUT_ICON,
  MONITOR_ICON,
  MOON_ICON,
  PENCIL_ICON,
  PLUS_ICON,
  SUN_ICON,
  TRASH_ICON,
  UPLOAD_ICON,
  X_ICON,
  getLinkTypeIcon,
  renderAvatar,
} from "../icons.ts";
import {
  LINK_TYPES,
  LINK_TYPE_META,
  type LinkCategory,
  type LinkType,
  type LonkData,
  type ThemePreference,
} from "../types.ts";
import { renderPageShell, renderThemeToggleButton } from "./layout.ts";

const CATEGORY_ORDER: readonly LinkCategory[] = [
  "Core",
  "Social",
  "Creators & Gaming",
  "Audio, Messaging & Writing",
];

function renderGroupedTypeOptions(): string {
  const groups = CATEGORY_ORDER.map((category) => {
    const options = LINK_TYPES.filter(
      (type) => LINK_TYPE_META[type].category === category,
    )
      .map(
        (type) =>
          `<option value="${type}">${escapeHtml(LINK_TYPE_META[type].label)}</option>`,
      )
      .join("");
    return `<optgroup label="${escapeHtml(category)}">${options}</optgroup>`;
  }).join("");

  return `<option value="auto" selected>Automatic</option>${groups}`;
}

function renderThemeOption(
  value: ThemePreference,
  label: string,
  icon: string,
  current: ThemePreference,
): string {
  return `<label><input type="radio" name="defaultTheme" value="${value}"${current === value ? " checked" : ""}><span>${icon}${label}</span></label>`;
}

export function renderAdminPage(data: LonkData): string {
  const { profile } = data;

  const topbarHtml = `<header class="app-header">
    <div class="container">
      <div class="app-header-row">
        <a class="brand" href="/admin">
          <span class="brand-mark">${BRAND_MARK_SVG}</span>
          <span>Lonk</span>
          <span class="brand-sep" aria-hidden="true">/</span>
          <span class="brand-sub" id="header-name">${escapeHtml(profile.name)}</span>
        </a>
        <div class="header-actions">
          <a class="btn btn-ghost btn-sm" href="/" target="_blank" rel="noopener" title="View your page">
            <span class="btn-label">View page</span>${ARROW_OUT_ICON}
          </a>
          ${renderThemeToggleButton()}
          <form method="POST" action="/admin/logout">
            <button type="submit" class="btn btn-ghost btn-sm" title="Log out">
              ${LOGOUT_ICON}<span class="btn-label">Log out</span>
            </button>
          </form>
        </div>
      </div>
      <nav class="tabs" role="tablist" aria-label="Admin sections">
        <button type="button" class="tab" role="tab" id="tab-links" aria-controls="panel-links" aria-selected="true" data-tab="links">
          Links<span class="tab-count" id="links-count">${data.links.length}</span>
        </button>
        <button type="button" class="tab" role="tab" id="tab-profile" aria-controls="panel-profile" aria-selected="false" tabindex="-1" data-tab="profile">Profile</button>
        <button type="button" class="tab" role="tab" id="tab-settings" aria-controls="panel-settings" aria-selected="false" tabindex="-1" data-tab="settings">Settings</button>
      </nav>
    </div>
  </header>`;

  const iconsMap = Object.fromEntries(
    LINK_TYPES.map((type) => [type, getLinkTypeIcon(type, 18)]),
  ) as Record<LinkType, string>;

  const uiIcons = {
    up: CHEVRON_UP_ICON,
    down: CHEVRON_DOWN_ICON,
    pencil: PENCIL_ICON,
    trash: TRASH_ICON,
    plus: PLUS_ICON,
    link: LINK_ICON,
    group: GROUP_ICON,
    check: CHECK_CIRCLE_ICON,
    alert: ALERT_CIRCLE_ICON,
  };

  const linksPanel = `<section class="tab-panel" id="panel-links" role="tabpanel" aria-labelledby="tab-links">
    <div class="page-head">
      <div>
        <h1 class="page-title">Links</h1>
        <p class="page-desc">Add, group, reorder, and hide the links on your page.</p>
      </div>
      <div class="page-head-actions">
        <button type="button" class="btn btn-secondary" id="add-group-btn">${GROUP_ICON}Add group</button>
        <button type="button" class="btn btn-primary" id="add-link-btn">${PLUS_ICON}Add link</button>
      </div>
    </div>
    <div class="groups-stack" id="links-list"></div>
  </section>`;

  const profilePanel = `<section class="tab-panel" id="panel-profile" role="tabpanel" aria-labelledby="tab-profile" hidden>
    <div class="page-head">
      <div>
        <h1 class="page-title">Profile</h1>
        <p class="page-desc">How you appear at the top of your page.</p>
      </div>
    </div>
    <form id="profile-form" class="card" autocomplete="off">
      <div class="card-body">
        <div class="avatar-field">
          <span class="avatar" id="avatar-preview"></span>
          <div class="field">
            <label class="field-label" for="profile-avatar"><span>Avatar URL <span class="field-optional">· Optional</span></span></label>
            <input id="profile-avatar" name="avatarUrl" class="input" type="text" inputmode="url" placeholder="https://example.com/avatar.png" value="${escapeHtml(profile.avatarUrl)}">
          </div>
        </div>
        <div class="field">
          <label class="field-label" for="profile-name">Display name</label>
          <input id="profile-name" name="name" class="input" maxlength="80" required value="${escapeHtml(profile.name)}">
        </div>
        <div class="field">
          <label class="field-label" for="profile-bio"><span>Bio</span><span class="field-counter" id="bio-count"></span></label>
          <textarea id="profile-bio" name="bio" class="textarea" maxlength="280" rows="3" placeholder="A sentence or two about you">${escapeHtml(profile.bio)}</textarea>
        </div>
        <div class="field">
          <label class="field-label" for="profile-footer"><span>Footer text <span class="field-optional">· Optional</span></span></label>
          <input id="profile-footer" name="footerText" class="input" maxlength="120" placeholder="Powered by Lonk" value="${escapeHtml(profile.footerText)}">
        </div>
        <div class="field" role="radiogroup" aria-labelledby="theme-label">
          <span class="field-label" id="theme-label">Default theme</span>
          <div><div class="segmented">
            ${renderThemeOption("system", "System", MONITOR_ICON, profile.defaultTheme)}
            ${renderThemeOption("light", "Light", SUN_ICON, profile.defaultTheme)}
            ${renderThemeOption("dark", "Dark", MOON_ICON, profile.defaultTheme)}
          </div></div>
          <span class="field-hint">Visitors can still switch themes on your page.</span>
        </div>
      </div>
      <div class="card-footer">
        <span class="card-footer-note" id="profile-status">All changes saved</span>
        <button type="submit" class="btn btn-primary btn-sm" id="save-profile-btn" disabled>Save changes</button>
      </div>
    </form>
  </section>`;

  const settingsPanel = `<section class="tab-panel" id="panel-settings" role="tabpanel" aria-labelledby="tab-settings" hidden>
    <div class="page-head">
      <div>
        <h1 class="page-title">Settings</h1>
        <p class="page-desc">Back up and restore your page.</p>
      </div>
    </div>
    <div class="card">
      <div class="setting-row">
        <div>
          <p class="setting-title">Export data</p>
          <p class="setting-desc">Download your profile, groups, and links as a JSON file.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="export-btn">${DOWNLOAD_ICON}Export</button>
      </div>
      <div class="setting-row">
        <div>
          <p class="setting-title">Import data</p>
          <p class="setting-desc">Replace your profile, groups, and links with a previously exported file.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="import-btn">${UPLOAD_ICON}Import</button>
        <input type="file" id="import-file" accept="application/json,.json" hidden>
      </div>
    </div>
  </section>`;

  const linkDialog = `<dialog id="link-dialog" class="modal" aria-labelledby="link-dialog-title">
    <form id="link-form" autocomplete="off">
      <div class="modal-header">
        <div>
          <h2 class="modal-title" id="link-dialog-title">Add link</h2>
          <p class="modal-desc">Paste a URL or email — the icon is picked automatically.</p>
        </div>
        <button type="button" class="icon-btn" data-close aria-label="Close">${X_ICON}</button>
      </div>
      <div class="modal-body">
        <input type="hidden" id="link-id" value="">
        <div class="field">
          <label class="field-label" for="link-url">URL or email</label>
          <div class="input-group">
            <span class="input-prefix" id="detected-icon">${iconsMap.custom}</span>
            <input id="link-url" class="input" type="text" inputmode="url" required placeholder="https://instagram.com/you">
          </div>
          <span class="detected" id="detected-hint" hidden></span>
        </div>
        <div class="field">
          <label class="field-label" for="link-title">Title</label>
          <input id="link-title" class="input" maxlength="100" required placeholder="My website">
        </div>
        <div class="field">
          <label class="field-label" for="link-subtitle"><span>Description <span class="field-optional">· Optional</span></span></label>
          <input id="link-subtitle" class="input" maxlength="140" placeholder="Short description or @handle">
        </div>
        <div class="field" id="link-group-field" hidden>
          <label class="field-label" for="link-group-select">Group</label>
          <select id="link-group-select" class="select"></select>
        </div>
        <div class="field">
          <label class="field-label" for="link-type-select">Icon</label>
          <select id="link-type-select" class="select">${renderGroupedTypeOptions()}</select>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary btn-sm" data-close>Cancel</button>
        <button type="submit" class="btn btn-primary btn-sm" id="save-link-btn">Add link</button>
      </div>
    </form>
  </dialog>`;

  const groupDialog = `<dialog id="group-dialog" class="modal" aria-labelledby="group-dialog-title">
    <form id="group-form" autocomplete="off">
      <div class="modal-header">
        <div>
          <h2 class="modal-title" id="group-dialog-title">Add group</h2>
          <p class="modal-desc">Group related links together, with an optional heading.</p>
        </div>
        <button type="button" class="icon-btn" data-close-group aria-label="Close">${X_ICON}</button>
      </div>
      <div class="modal-body">
        <input type="hidden" id="group-id" value="">
        <div class="field">
          <label class="field-label" for="group-title"><span>Heading <span class="field-optional">· Optional</span></span></label>
          <input id="group-title" class="input" maxlength="80" placeholder="e.g. Personal Projects">
          <span class="field-hint">Leave blank to separate a group of links with spacing only.</span>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary btn-sm" data-close-group>Cancel</button>
        <button type="submit" class="btn btn-primary btn-sm" id="save-group-btn">Add group</button>
      </div>
    </form>
  </dialog>`;

  const confirmDialog = `<dialog id="confirm-dialog" class="modal modal--sm" aria-labelledby="confirm-title">
    <form method="dialog">
      <div class="modal-body">
        <div>
          <h2 class="modal-title" id="confirm-title"></h2>
          <p class="modal-desc" id="confirm-desc"></p>
        </div>
      </div>
      <div class="modal-footer">
        <button type="submit" value="cancel" class="btn btn-secondary btn-sm">Cancel</button>
        <button type="submit" value="ok" class="btn btn-danger btn-sm" id="confirm-ok">Confirm</button>
      </div>
    </form>
  </dialog>`;

  const bodyHtml = `<main class="admin-main container">
    <div class="admin-grid">
      <div>
        ${linksPanel}
        ${profilePanel}
        ${settingsPanel}
      </div>
      <aside class="preview" aria-label="Live preview">
        <div class="preview-head">
          <span>Preview</span>
          <a href="/" target="_blank" rel="noopener">Open${ARROW_OUT_ICON}</a>
        </div>
        <div class="phone"><div class="phone-screen" id="preview-screen">
          <div class="pv-header">${renderAvatar(profile.name, profile.avatarUrl, "pv-avatar")}</div>
        </div></div>
      </aside>
    </div>
  </main>
  ${linkDialog}
  ${groupDialog}
  ${confirmDialog}
  <div id="toast" class="toast" role="status" aria-live="polite"></div>`;

  const clientScript = `(function(){
  var state = ${safeJsonForScript(data)};
  if (!Array.isArray(state.groups)) state.groups = [];
  var typeMeta = ${safeJsonForScript(LINK_TYPE_META)};
  var icons = ${safeJsonForScript(iconsMap)};
  var ui = ${safeJsonForScript(uiIcons)};
  var rules = ${safeJsonForScript(DETECTION_RULES)};

  function $(id){ return document.getElementById(id); }
  function esc(str){
    return String(str == null ? '' : str).replace(/[&<>"']/g, function(c){
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- Toast ---------- */
  var toastEl = $('toast');
  var toastTimer = null;
  function showToast(msg, isError){
    toastEl.innerHTML = (isError ? ui.alert : ui.check) + '<span>' + esc(msg) + '</span>';
    toastEl.className = 'toast is-visible' + (isError ? ' is-error' : '');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toastEl.className = 'toast' + (isError ? ' is-error' : '');
    }, 2800);
  }

  async function api(url, method, body){
    var opts = {
      method: method,
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin'
    };
    if (body !== undefined) opts.body = JSON.stringify(body);
    var res = await fetch(url, opts);
    var payload = null;
    try { payload = await res.json(); } catch(e) {}
    if (res.status === 401) {
      window.location.href = '/admin';
      throw new Error('Session expired');
    }
    if (!res.ok) {
      throw new Error((payload && payload.error) || 'Something went wrong');
    }
    if (payload && !Array.isArray(payload.groups)) payload.groups = [];
    return payload;
  }

  function detectTypeFromUrl(raw){
    var trimmed = (raw || '').trim();
    if (!trimmed) return 'custom';
    if (/^mailto:/i.test(trimmed) || /^[^\\\\s@/:]+@[^\\\\s@/:]+\\\\.[^\\\\s@/:]+$/.test(trimmed)) {
      return 'email';
    }
    var candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) ? trimmed : 'https://' + trimmed;
    var parsed;
    try { parsed = new URL(candidate); } catch (e) { return 'custom'; }
    if (parsed.protocol === 'mailto:') return 'email';
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return 'custom';
    var host = parsed.hostname.toLowerCase().replace(/^www\\\\./, '');
    for (var i = 0; i < rules.length; i++) {
      var rule = rules[i];
      for (var j = 0; j < rule.domains.length; j++) {
        var d = rule.domains[j];
        if (host === d || host.endsWith('.' + d)) return rule.type;
      }
      if (rule.hostPrefixes) {
        for (var k = 0; k < rule.hostPrefixes.length; k++) {
          if (host.startsWith(rule.hostPrefixes[k])) return rule.type;
        }
      }
    }
    return 'custom';
  }

  function displayUrl(url){
    return String(url || '')
      .replace(/^https?:\\/\\//i, '')
      .replace(/^mailto:/i, '')
      .replace(/\\/$/, '');
  }

  function initialsOf(name){
    var words = name.trim().split(/\\s+/).filter(Boolean);
    if (!words.length) return 'L';
    return (words.length > 1 ? words[0][0] + words[1][0] : words[0].slice(0, 2)).toUpperCase();
  }

  function avatarInner(name, url){
    if (url && /^https?:\\/\\//i.test(url)) return '<img alt="" src="' + esc(url) + '">';
    return esc(initialsOf(name));
  }

  /* ---------- Tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[data-tab]'));
  function selectTab(name, focus){
    if (!tabs.some(function(t){ return t.getAttribute('data-tab') === name; })) name = 'links';
    tabs.forEach(function(t){
      var key = t.getAttribute('data-tab');
      var on = key === name;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      $('panel-' + key).hidden = !on;
      if (on && focus) t.focus();
    });
    if (history.replaceState) {
      history.replaceState(null, '', name === 'links' ? location.pathname : '#' + name);
    }
  }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ selectTab(t.getAttribute('data-tab')); });
    t.addEventListener('keydown', function(e){
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault();
      var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      selectTab(next.getAttribute('data-tab'), true);
    });
  });
  selectTab((location.hash || '').slice(1) || 'links');

  /* ---------- Confirm dialog ---------- */
  var confirmDialog = $('confirm-dialog');
  var confirmResolve = null;
  function confirmAction(opts){
    $('confirm-title').textContent = opts.title;
    $('confirm-desc').textContent = opts.message;
    $('confirm-ok').textContent = opts.confirmLabel || 'Confirm';
    confirmDialog.returnValue = '';
    confirmDialog.showModal();
    return new Promise(function(resolve){ confirmResolve = resolve; });
  }
  confirmDialog.addEventListener('close', function(){
    if (confirmResolve) {
      confirmResolve(confirmDialog.returnValue === 'ok');
      confirmResolve = null;
    }
  });

  /* ---------- Profile ---------- */
  var pf = {
    name: $('profile-name'),
    bio: $('profile-bio'),
    avatar: $('profile-avatar'),
    footer: $('profile-footer')
  };
  var saveProfileBtn = $('save-profile-btn');

  function themeValue(){
    var checked = document.querySelector('input[name="defaultTheme"]:checked');
    return checked ? checked.value : 'system';
  }
  function draftProfile(){
    return {
      name: pf.name.value,
      bio: pf.bio.value,
      avatarUrl: pf.avatar.value,
      defaultTheme: themeValue(),
      footerText: pf.footer.value
    };
  }
  function profileDirty(){
    var d = draftProfile();
    var p = state.profile;
    return d.name !== p.name || d.bio !== p.bio || d.avatarUrl !== p.avatarUrl ||
      d.defaultTheme !== p.defaultTheme || d.footerText !== p.footerText;
  }
  function fillProfileForm(){
    var p = state.profile;
    pf.name.value = p.name;
    pf.bio.value = p.bio;
    pf.avatar.value = p.avatarUrl;
    pf.footer.value = p.footerText;
    document.querySelectorAll('input[name="defaultTheme"]').forEach(function(r){
      r.checked = r.value === p.defaultTheme;
    });
    $('header-name').textContent = p.name;
  }
  function syncProfileUi(){
    var d = draftProfile();
    $('avatar-preview').innerHTML = avatarInner(d.name.trim() || 'Lonk', d.avatarUrl.trim());
    $('bio-count').textContent = d.bio.length + ' / 280';
    var dirty = profileDirty();
    saveProfileBtn.disabled = !dirty;
    $('profile-status').textContent = dirty ? 'Unsaved changes' : 'All changes saved';
    renderPreview();
  }

  var profileForm = $('profile-form');
  profileForm.addEventListener('input', syncProfileUi);
  profileForm.addEventListener('change', syncProfileUi);
  profileForm.addEventListener('submit', async function(e){
    e.preventDefault();
    saveProfileBtn.disabled = true;
    saveProfileBtn.textContent = 'Saving…';
    try {
      state = await api('/api/admin/profile', 'PUT', draftProfile());
      fillProfileForm();
      showToast('Profile saved');
    } catch (err) {
      showToast(err.message, true);
    } finally {
      saveProfileBtn.textContent = 'Save changes';
      syncProfileUi();
    }
  });

  /* ---------- Preview ---------- */
  function renderPreview(){
    var d = draftProfile();
    var name = d.name.trim() || 'Lonk';
    var bio = d.bio.trim();
    var footer = d.footerText.trim();
    var visible = state.links.filter(function(l){ return l.enabled; });

    var sections = [];
    var ungrouped = visible.filter(function(l){ return !l.groupId; });
    if (ungrouped.length) sections.push({ title: '', links: ungrouped });
    state.groups.forEach(function(g){
      if (!g.enabled) return;
      var gl = visible.filter(function(l){ return l.groupId === g.id; });
      if (gl.length) sections.push({ title: g.title || '', links: gl });
    });

    var html = '<div class="pv-header"><span class="avatar pv-avatar">' + avatarInner(name, d.avatarUrl.trim()) + '</span>' +
      '<p class="pv-name">' + esc(name) + '</p>' +
      (bio ? '<p class="pv-bio">' + esc(bio) + '</p>' : '') + '</div>';

    if (sections.length) {
      html += '<div class="pv-groups">' + sections.map(function(sec){
        return '<div class="pv-group">' +
          (sec.title ? '<p class="pv-group-title">' + esc(sec.title) + '</p>' : '') +
          '<div class="pv-links">' + sec.links.map(function(l){
            return '<div class="pv-link"><span class="pv-link-icon">' + (icons[l.type] || icons.custom) + '</span><span>' + esc(l.title) + '</span></div>';
          }).join('') + '</div></div>';
      }).join('') + '</div>';
    } else {
      html += '<p class="pv-empty">No visible links yet</p>';
    }
    if (footer) html += '<p class="pv-footer">' + esc(footer) + '</p>';
    $('preview-screen').innerHTML = html;
  }

  /* ---------- Group dialog ---------- */
  var groupDialog = $('group-dialog');
  var groupForm = $('group-form');
  var groupIdInput = $('group-id');
  var groupTitleInput = $('group-title');
  var saveGroupBtn = $('save-group-btn');

  function openGroupDialog(group){
    groupIdInput.value = group ? group.id : '';
    groupTitleInput.value = group ? (group.title || '') : '';
    $('group-dialog-title').textContent = group ? 'Edit group' : 'Add group';
    saveGroupBtn.textContent = group ? 'Save changes' : 'Add group';
    groupDialog.showModal();
    groupTitleInput.focus();
  }

  $('add-group-btn').addEventListener('click', function(){ openGroupDialog(null); });
  groupDialog.querySelectorAll('[data-close-group]').forEach(function(btn){
    btn.addEventListener('click', function(){ groupDialog.close(); });
  });
  groupDialog.addEventListener('click', function(e){
    if (e.target === groupDialog) groupDialog.close();
  });

  groupForm.addEventListener('submit', async function(e){
    e.preventDefault();
    saveGroupBtn.disabled = true;
    var editId = groupIdInput.value;
    var existing = editId ? state.groups.find(function(g){ return g.id === editId; }) : null;
    var body = {
      title: groupTitleInput.value,
      enabled: existing ? existing.enabled : true
    };
    try {
      if (editId) {
        state = await api('/api/admin/groups/' + encodeURIComponent(editId), 'PUT', body);
        showToast('Group updated');
      } else {
        state = await api('/api/admin/groups', 'POST', body);
        showToast('Group added');
      }
      groupDialog.close();
      renderLinks();
    } catch (err) {
      showToast(err.message, true);
    } finally {
      saveGroupBtn.disabled = false;
    }
  });

  /* ---------- Link dialog ---------- */
  var linkDialog = $('link-dialog');
  var linkForm = $('link-form');
  var linkIdInput = $('link-id');
  var linkUrlInput = $('link-url');
  var linkTitleInput = $('link-title');
  var linkSubtitleInput = $('link-subtitle');
  var linkGroupField = $('link-group-field');
  var linkGroupSelect = $('link-group-select');
  var linkTypeSelect = $('link-type-select');
  var autoOption = linkTypeSelect.querySelector('option[value="auto"]');
  var detectedIcon = $('detected-icon');
  var detectedHint = $('detected-hint');
  var saveLinkBtn = $('save-link-btn');

  function populateGroupSelect(selectedGroupId){
    if (!state.groups.length) {
      linkGroupField.hidden = true;
      linkGroupSelect.innerHTML = '<option value="">None (top of page)</option>';
      linkGroupSelect.value = '';
      return;
    }
    linkGroupField.hidden = false;
    linkGroupSelect.innerHTML = '<option value="">None (top of page)</option>' +
      state.groups.map(function(g, idx){
        var label = g.title ? g.title : ('Untitled group #' + (idx + 1) + ' (no heading)');
        return '<option value="' + esc(g.id) + '">' + esc(label) + '</option>';
      }).join('');
    linkGroupSelect.value = selectedGroupId || '';
  }

  function updateDetected(){
    var selected = linkTypeSelect.value;
    var urlVal = linkUrlInput.value.trim();
    var detected = detectTypeFromUrl(urlVal);
    var resolved = selected === 'auto' ? detected : selected;
    var meta = typeMeta[resolved] || typeMeta.custom;
    detectedIcon.innerHTML = icons[resolved] || icons.custom;
    autoOption.textContent = urlVal ? 'Automatic (' + (typeMeta[detected] || typeMeta.custom).label + ')' : 'Automatic';
    if (selected === 'auto' && urlVal && detected !== 'custom') {
      detectedHint.innerHTML = 'Detected <strong>' + esc(meta.label) + '</strong>';
      detectedHint.hidden = false;
    } else {
      detectedHint.hidden = true;
    }
    linkTitleInput.placeholder = resolved === 'custom' ? 'My website' : meta.placeholderTitle;
  }
  linkUrlInput.addEventListener('input', updateDetected);
  linkTypeSelect.addEventListener('change', updateDetected);

  function openLinkDialog(link, defaultGroupId){
    linkIdInput.value = link ? link.id : '';
    linkUrlInput.value = link ? link.url : '';
    linkTitleInput.value = link ? link.title : '';
    linkSubtitleInput.value = link ? (link.subtitle || '') : '';
    linkTypeSelect.value = link ? link.type : 'auto';
    populateGroupSelect(link ? (link.groupId || '') : (defaultGroupId || ''));
    $('link-dialog-title').textContent = link ? 'Edit link' : 'Add link';
    saveLinkBtn.textContent = link ? 'Save changes' : 'Add link';
    updateDetected();
    linkDialog.showModal();
    (link ? linkTitleInput : linkUrlInput).focus();
  }

  $('add-link-btn').addEventListener('click', function(){ openLinkDialog(null, ''); });
  linkDialog.querySelectorAll('[data-close]').forEach(function(btn){
    btn.addEventListener('click', function(){ linkDialog.close(); });
  });
  linkDialog.addEventListener('click', function(e){
    if (e.target === linkDialog) linkDialog.close();
  });

  linkForm.addEventListener('submit', async function(e){
    e.preventDefault();
    saveLinkBtn.disabled = true;
    var editId = linkIdInput.value;
    var existing = editId ? state.links.find(function(l){ return l.id === editId; }) : null;
    var body = {
      type: linkTypeSelect.value,
      title: linkTitleInput.value,
      url: linkUrlInput.value,
      subtitle: linkSubtitleInput.value,
      groupId: linkGroupSelect.value || '',
      enabled: existing ? existing.enabled : true
    };
    try {
      if (editId) {
        state = await api('/api/admin/links/' + encodeURIComponent(editId), 'PUT', body);
        showToast('Link updated');
      } else {
        state = await api('/api/admin/links', 'POST', body);
        showToast('Link added');
      }
      linkDialog.close();
      renderLinks();
    } catch (err) {
      showToast(err.message, true);
    } finally {
      saveLinkBtn.disabled = false;
    }
  });

  /* ---------- Link & Group list ---------- */
  function createLinkRow(link, bucketLinks, bucketIdx){
    var meta = typeMeta[link.type] || typeMeta.custom;
    var row = document.createElement('div');
    row.className = 'link-row' + (link.enabled ? '' : ' is-hidden');
    row.setAttribute('data-link-id', link.id);
    row.innerHTML =
      '<div class="reorder">' +
        '<button type="button" class="icon-btn" data-act="up" aria-label="Move up" title="Move up"' + (bucketIdx === 0 ? ' disabled' : '') + '>' + ui.up + '</button>' +
        '<button type="button" class="icon-btn" data-act="down" aria-label="Move down" title="Move down"' + (bucketIdx === bucketLinks.length - 1 ? ' disabled' : '') + '>' + ui.down + '</button>' +
      '</div>' +
      '<span class="link-row-icon" title="' + esc(meta.label) + '">' + (icons[link.type] || icons.custom) + '</span>' +
      '<button type="button" class="link-row-body" data-act="edit">' +
        '<span class="link-row-title-line"><span class="link-row-title">' + esc(link.title) + '</span>' +
          (link.enabled ? '' : '<span class="badge">Hidden</span>') + '</span>' +
        '<span class="link-row-url">' + esc(displayUrl(link.url)) + '</span>' +
      '</button>' +
      '<div class="link-row-actions">' +
        '<button type="button" class="switch" role="switch" data-act="toggle" aria-checked="' + (link.enabled ? 'true' : 'false') + '" aria-label="Show on page" title="' + (link.enabled ? 'Visible on page' : 'Hidden from page') + '"></button>' +
        '<button type="button" class="icon-btn" data-act="edit" aria-label="Edit" title="Edit">' + ui.pencil + '</button>' +
        '<button type="button" class="icon-btn icon-btn--danger" data-act="delete" aria-label="Delete" title="Delete">' + ui.trash + '</button>' +
      '</div>';

    row.addEventListener('click', function(e){
      var btn = e.target.closest('[data-act]');
      if (!btn || btn.disabled) return;
      var act = btn.getAttribute('data-act');
      if (act === 'up') moveLinkInBucket(bucketLinks, bucketIdx, -1);
      else if (act === 'down') moveLinkInBucket(bucketLinks, bucketIdx, 1);
      else if (act === 'toggle') toggleLink(link, btn);
      else if (act === 'edit') openLinkDialog(link);
      else if (act === 'delete') deleteLink(link);
    });
    return row;
  }

  function renderLinks(){
    var list = $('links-list');
    $('links-count').textContent = String(state.links.length);
    list.innerHTML = '';

    // Simple single-card mode when no groups exist
    if (!state.groups.length) {
      var singleCard = document.createElement('div');
      singleCard.className = 'card link-list';
      if (!state.links.length) {
        singleCard.innerHTML =
          '<div class="empty">' +
            '<span class="empty-icon">' + ui.link + '</span>' +
            '<p class="empty-title">No links yet</p>' +
            '<p class="empty-desc">Paste a URL and Lonk picks the right icon for 26+ services automatically.</p>' +
            '<button type="button" class="btn btn-primary btn-sm" data-add-link>' + ui.plus + 'Add link</button>' +
          '</div>';
        singleCard.querySelector('[data-add-link]').addEventListener('click', function(){ openLinkDialog(null, ''); });
      } else {
        state.links.forEach(function(link, idx){
          singleCard.appendChild(createLinkRow(link, state.links, idx));
        });
      }
      list.appendChild(singleCard);
      renderPreview();
      return;
    }

    // Grouped mode: show Ungrouped (if non-empty) + each group card
    var ungrouped = state.links.filter(function(l){ return !l.groupId; });
    if (ungrouped.length) {
      var ungroupedCard = document.createElement('div');
      ungroupedCard.className = 'card link-list group-card';
      var ugBar = document.createElement('div');
      ugBar.className = 'group-bar group-bar--static';
      ugBar.innerHTML =
        '<div class="group-bar-body" style="cursor:default;">' +
          '<span class="group-bar-title">Ungrouped</span>' +
          '<span class="badge">Top of page</span>' +
          '<span class="tab-count">' + ungrouped.length + '</span>' +
        '</div>' +
        '<div class="link-row-actions">' +
          '<button type="button" class="icon-btn" data-add-ungrouped aria-label="Add ungrouped link" title="Add ungrouped link">' + ui.plus + '</button>' +
        '</div>';
      ugBar.querySelector('[data-add-ungrouped]').addEventListener('click', function(){
        openLinkDialog(null, '');
      });
      ungroupedCard.appendChild(ugBar);
      ungrouped.forEach(function(link, idx){
        ungroupedCard.appendChild(createLinkRow(link, ungrouped, idx));
      });
      list.appendChild(ungroupedCard);
    }

    state.groups.forEach(function(group, gIdx){
      var groupLinks = state.links.filter(function(l){ return l.groupId === group.id; });
      var card = document.createElement('div');
      card.className = 'card link-list group-card' + (group.enabled ? '' : ' is-group-hidden');
      card.setAttribute('data-group-id', group.id);

      var bar = document.createElement('div');
      bar.className = 'group-bar';
      bar.innerHTML =
        '<div class="reorder">' +
          '<button type="button" class="icon-btn" data-gact="up" aria-label="Move group up" title="Move group up"' + (gIdx === 0 ? ' disabled' : '') + '>' + ui.up + '</button>' +
          '<button type="button" class="icon-btn" data-gact="down" aria-label="Move group down" title="Move group down"' + (gIdx === state.groups.length - 1 ? ' disabled' : '') + '>' + ui.down + '</button>' +
        '</div>' +
        '<button type="button" class="group-bar-body" data-gact="edit">' +
          (group.title
            ? '<span class="group-bar-title">' + esc(group.title) + '</span>'
            : '<span class="group-bar-title group-bar-title--untitled">Untitled group</span><span class="badge">No heading</span>') +
          '<span class="tab-count">' + groupLinks.length + '</span>' +
          (group.enabled ? '' : '<span class="badge">Hidden</span>') +
        '</button>' +
        '<div class="link-row-actions">' +
          '<button type="button" class="icon-btn" data-gact="add-link" aria-label="Add link to group" title="Add link to this group">' + ui.plus + '</button>' +
          '<button type="button" class="switch" role="switch" data-gact="toggle" aria-checked="' + (group.enabled ? 'true' : 'false') + '" aria-label="Show group on page" title="' + (group.enabled ? 'Group visible on page' : 'Group hidden from page') + '"></button>' +
          '<button type="button" class="icon-btn" data-gact="edit" aria-label="Edit group" title="Edit heading">' + ui.pencil + '</button>' +
          '<button type="button" class="icon-btn icon-btn--danger" data-gact="delete" aria-label="Delete group" title="Delete group">' + ui.trash + '</button>' +
        '</div>';

      bar.addEventListener('click', function(e){
        var btn = e.target.closest('[data-gact]');
        if (!btn || btn.disabled) return;
        var act = btn.getAttribute('data-gact');
        if (act === 'up') moveGroup(gIdx, -1);
        else if (act === 'down') moveGroup(gIdx, 1);
        else if (act === 'add-link') openLinkDialog(null, group.id);
        else if (act === 'toggle') toggleGroup(group, btn);
        else if (act === 'edit') openGroupDialog(group);
        else if (act === 'delete') deleteGroup(group);
      });
      card.appendChild(bar);

      if (!groupLinks.length) {
        var emptyRow = document.createElement('div');
        emptyRow.className = 'group-empty';
        emptyRow.innerHTML =
          '<span>No links in this group yet.</span>' +
          '<button type="button" class="btn btn-secondary btn-sm" data-empty-add>' + ui.plus + 'Add link</button>';
        emptyRow.querySelector('[data-empty-add]').addEventListener('click', function(){
          openLinkDialog(null, group.id);
        });
        card.appendChild(emptyRow);
      } else {
        groupLinks.forEach(function(link, idx){
          card.appendChild(createLinkRow(link, groupLinks, idx));
        });
      }

      list.appendChild(card);
    });

    renderPreview();
  }

  async function moveLinkInBucket(bucketLinks, bucketIndex, delta){
    var targetBucketIdx = bucketIndex + delta;
    if (targetBucketIdx < 0 || targetBucketIdx >= bucketLinks.length) return;
    var movedId = bucketLinks[bucketIndex].id;
    var otherId = bucketLinks[targetBucketIdx].id;
    var ids = state.links.map(function(l){ return l.id; });
    var idxA = ids.indexOf(movedId);
    var idxB = ids.indexOf(otherId);
    if (idxA === -1 || idxB === -1) return;
    ids[idxA] = otherId;
    ids[idxB] = movedId;
    try {
      state = await api('/api/admin/links/reorder', 'PUT', { ids: ids });
      renderLinks();
      var row = document.querySelector('[data-link-id="' + CSS.escape(movedId) + '"]');
      var btn = row && row.querySelector('[data-act="' + (delta < 0 ? 'up' : 'down') + '"]');
      if (btn && !btn.disabled) btn.focus();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function moveGroup(index, delta){
    var target = index + delta;
    if (target < 0 || target >= state.groups.length) return;
    var movedId = state.groups[index].id;
    var ids = state.groups.map(function(g){ return g.id; });
    var tmp = ids[index];
    ids[index] = ids[target];
    ids[target] = tmp;
    try {
      state = await api('/api/admin/groups/reorder', 'PUT', { ids: ids });
      renderLinks();
      var card = document.querySelector('[data-group-id="' + CSS.escape(movedId) + '"]');
      var btn = card && card.querySelector('[data-gact="' + (delta < 0 ? 'up' : 'down') + '"]');
      if (btn && !btn.disabled) btn.focus();
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function toggleGroup(group, btn){
    btn.setAttribute('aria-checked', group.enabled ? 'false' : 'true');
    try {
      state = await api('/api/admin/groups/' + encodeURIComponent(group.id), 'PUT', {
        title: group.title || '',
        enabled: !group.enabled
      });
      showToast(group.enabled ? 'Group hidden' : 'Group visible');
    } catch (err) {
      showToast(err.message, true);
    }
    renderLinks();
  }

  async function deleteGroup(group){
    var label = group.title ? '“' + group.title + '”' : 'this untitled group';
    var ok = await confirmAction({
      title: 'Delete group?',
      message: 'Remove ' + label + '? Any links inside it won’t be deleted — they’ll move to the top of your page.',
      confirmLabel: 'Delete group'
    });
    if (!ok) return;
    try {
      state = await api('/api/admin/groups/' + encodeURIComponent(group.id), 'DELETE');
      renderLinks();
      showToast('Group deleted');
    } catch (err) {
      showToast(err.message, true);
    }
  }

  async function toggleLink(link, btn){
    btn.setAttribute('aria-checked', link.enabled ? 'false' : 'true');
    try {
      state = await api('/api/admin/links/' + encodeURIComponent(link.id), 'PUT', {
        type: link.type,
        title: link.title,
        url: link.url,
        subtitle: link.subtitle || '',
        groupId: link.groupId || '',
        enabled: !link.enabled
      });
      showToast(link.enabled ? 'Link hidden' : 'Link visible');
    } catch (err) {
      showToast(err.message, true);
    }
    renderLinks();
  }

  async function deleteLink(link){
    var ok = await confirmAction({
      title: 'Delete link?',
      message: '“' + link.title + '” will be removed from your page. This can’t be undone.',
      confirmLabel: 'Delete'
    });
    if (!ok) return;
    try {
      state = await api('/api/admin/links/' + encodeURIComponent(link.id), 'DELETE');
      renderLinks();
      showToast('Link deleted');
    } catch (err) {
      showToast(err.message, true);
    }
  }

  /* ---------- Backup ---------- */
  $('export-btn').addEventListener('click', function(){
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'lonk-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
    showToast('Backup downloaded');
  });

  var importInput = $('import-file');
  $('import-btn').addEventListener('click', function(){ importInput.click(); });
  importInput.addEventListener('change', async function(e){
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      var ok = await confirmAction({
        title: 'Replace all data?',
        message: 'Importing “' + file.name + '” will overwrite your profile, groups, and all links.',
        confirmLabel: 'Replace data'
      });
      if (!ok) return;
      var parsed = JSON.parse(await file.text());
      state = await api('/api/admin/import', 'PUT', parsed);
      fillProfileForm();
      syncProfileUi();
      renderLinks();
      showToast('Backup imported');
    } catch (err) {
      showToast(err instanceof SyntaxError ? 'That file isn’t valid JSON' : (err.message || 'Invalid backup file'), true);
    } finally {
      e.target.value = '';
    }
  });

  syncProfileUi();
  renderLinks();
})();`;

  return renderPageShell({
    title: `Lonk Admin — ${profile.name}`,
    defaultTheme: profile.defaultTheme,
    topbarHtml,
    bodyHtml,
    extraScript: clientScript,
  });
}
