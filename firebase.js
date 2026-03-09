// ═══════════════════════════════════════════════
//  tonED — Firebase Integration
//  Auth: Google Sign-In (linked to client PIN slot)
//  DB:   Firestore (replaces localStorage)
// ═══════════════════════════════════════════════

// ── PASTE YOUR FIREBASE CONFIG HERE ──────────
const FIREBASE_CONFIG = {
  apiKey:            "AIzaSyDHjPBS0G1_KCvo0LaXjMOENmYESvxp1JM",
  authDomain:        "toned-app-3f227.firebaseapp.com",
  projectId:         "toned-app-3f227",
  storageBucket:     "toned-app-3f227.firebasestorage.app",
  messagingSenderId: "919172319355",
  appId:             "1:919172319355:web:24033c93fc15809bbdfade",
};

// ── FIREBASE SDK (loaded via CDN in index.html) ──
import { initializeApp }                          from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as fbSignOut, onAuthStateChanged }
                                                  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc, updateDoc, collection, getDocs, onSnapshot, serverTimestamp }
                                                  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const app  = initializeApp(FIREBASE_CONFIG);
const auth = getAuth(app);
const db   = getFirestore(app);
const gProvider = new GoogleAuthProvider();

// ═══════════════════════════════════════════════
//  DB HELPERS — Firestore paths
// ═══════════════════════════════════════════════

const FS = {
  // /users/{clientId}
  user:         id           => doc(db, 'users', id),
  // /users/{clientId}/daily/{date}
  daily:        (id, date)   => doc(db, 'users', id, 'daily', date),
  // /users/{clientId}/progress/main
  progress:     id           => doc(db, 'users', id, 'progress', 'main'),
  // /global/announcement
  announcement: ()           => doc(db, 'global', 'announcement'),
};

// ═══════════════════════════════════════════════
//  CLOUD STORAGE — drop-in async replacement for S
//  All writes go to Firestore; reads use local cache
//  with Firestore as source of truth.
// ═══════════════════════════════════════════════

// In-memory cache so UI stays snappy
const _cache = {};

function _cacheKey(id, section, sub) {
  return `${id}::${section}${sub ? '::' + sub : ''}`;
}

// ── READ ─────────────────────────────────────
// Returns cached value immediately, fetches from Firestore if missing
async function fsGet(clientId, section, date = null) {
  const ck = _cacheKey(clientId, section, date);
  if (_cache[ck] !== undefined) return _cache[ck];

  try {
    let snap;
    if (section === 'daily') {
      snap = await getDoc(FS.daily(clientId, date));
    } else if (section === 'progress') {
      snap = await getDoc(FS.progress(clientId));
    } else {
      snap = await getDoc(FS.user(clientId));
    }
    const data = snap.exists() ? snap.data() : {};
    _cache[ck] = data;
    return data;
  } catch (e) {
    console.warn('fsGet error', e);
    return {};
  }
}

// ── WRITE ────────────────────────────────────
// Merges into the right Firestore document
async function fsSet(clientId, section, data, date = null) {
  const ck = _cacheKey(clientId, section, date);
  _cache[ck] = { ...(_cache[ck] || {}), ...data }; // optimistic update

  try {
    if (section === 'daily') {
      await setDoc(FS.daily(clientId, date), data, { merge: true });
    } else if (section === 'progress') {
      await setDoc(FS.progress(clientId), data, { merge: true });
    } else {
      await setDoc(FS.user(clientId), data, { merge: true });
    }
  } catch (e) {
    console.warn('fsSet error', e);
  }
}

// ── WRAPPERS matching the old S.get/S.set API ─
// These are called by script.js instead of S.get/S.set

async function DB_setDaily(clientId, date, field, value) {
  return fsSet(clientId, 'daily', { [field]: value }, date);
}

async function DB_getDaily(clientId, date) {
  return fsGet(clientId, 'daily', date);
}

async function DB_setProgress(clientId, data) {
  return fsSet(clientId, 'progress', data);
}

async function DB_getProgress(clientId) {
  return fsGet(clientId, 'progress');
}

async function DB_setProfile(clientId, data) {
  return fsSet(clientId, 'profile', data);
}

async function DB_getProfile(clientId) {
  return fsGet(clientId, 'profile');
}

async function DB_setAnnouncement(text) {
  try {
    await setDoc(FS.announcement(), { text, updatedAt: serverTimestamp() });
    _cache['global::announcement'] = { text };
  } catch (e) { console.warn(e); }
}

async function DB_getAnnouncement() {
  const ck = 'global::announcement';
  if (_cache[ck]) return _cache[ck];
  try {
    const snap = await getDoc(FS.announcement());
    const data = snap.exists() ? snap.data() : {};
    _cache[ck] = data;
    return data;
  } catch (e) { return {}; }
}

// ── LOAD ALL DATA for a client into cache ────
// Called once on login so the app feels instant
async function DB_prefetch(clientId) {
  const date = today();
  const [profile, daily, progress] = await Promise.all([
    getDoc(FS.user(clientId)),
    getDoc(FS.daily(clientId, date)),
    getDoc(FS.progress(clientId)),
  ]);

  if (profile.exists())  _cache[_cacheKey(clientId, 'profile')]        = profile.data();
  if (daily.exists())    _cache[_cacheKey(clientId, 'daily', date)]    = daily.data();
  if (progress.exists()) _cache[_cacheKey(clientId, 'progress')]        = progress.data();
}

// ── COACH: load all clients ──────────────────
async function DB_prefetchAll() {
  const date = today();
  const ids = ['jemimah','anjelina','bryan','imie'];
  await Promise.all(ids.map(id => DB_prefetch(id)));
  // also load announcement
  await DB_getAnnouncement();
}

// ═══════════════════════════════════════════════
//  GOOGLE AUTH FLOW
// ═══════════════════════════════════════════════

let _pendingClientId = null; // set before triggering Google sign-in

// Called from script.js after captcha+mood pass
// clientId = 'jemimah' | 'anjelina' | 'bryan' | 'imie'
async function triggerGoogleSignIn(clientId) {
  _pendingClientId = clientId;
  showAuthOverlay(true);

  try {
    const result = await signInWithPopup(auth, gProvider);
    const user   = result.user;
    await handleGoogleUser(user, clientId);
  } catch (e) {
    showAuthOverlay(false);
    if (e.code !== 'auth/popup-closed-by-user') {
      alert('Google sign-in failed: ' + e.message);
    }
  }
}

async function handleGoogleUser(user, clientId) {
  const profileSnap = await getDoc(FS.user(clientId));
  const profile     = profileSnap.exists() ? profileSnap.data() : {};

  if (profile.googleUid) {
    // Account already linked — verify it's the same Google
    if (profile.googleUid !== user.uid) {
      await fbSignOut(auth);
      showAuthOverlay(false);
      showAuthError(
        'This account is already linked to a different Google account.\n' +
        'Please sign in with the correct Google account, or ask your coach to reset it.'
      );
      return;
    }
  } else {
    // First time — link this Google account to the client slot
    await setDoc(FS.user(clientId), {
      googleUid:  user.uid,
      email:      user.email,
      displayName:user.displayName,
      photoURL:   user.photoURL,
      linkedAt:   serverTimestamp(),
    }, { merge: true });
  }

  // Prefetch all their data then boot the app
  showAuthStatus('Loading your data...');
  await DB_prefetch(clientId);
  showAuthOverlay(false);

  // Hand off to script.js
  window.__onGoogleAuthSuccess(clientId);
}

// ── COACH SIGN-IN (Google optional, skipped if already admin) ──
async function triggerCoachSignIn() {
  // Coach doesn't need Google — just boot directly
  // But we still load all client data from Firestore
  showAuthOverlay(true);
  showAuthStatus('Loading client data...');
  await DB_prefetchAll();
  showAuthOverlay(false);
  window.__onGoogleAuthSuccess('coach');
}

// ── SIGN OUT ─────────────────────────────────
async function tonedSignOut() {
  try { await fbSignOut(auth); } catch {}
  // Clear cache
  Object.keys(_cache).forEach(k => delete _cache[k]);
  // Return to login screen (handled by script.js)
  window.__onSignOut && window.__onSignOut();
}

// ── AUTH STATE LISTENER ──────────────────────
// Handles page refresh — if user is already signed in via Google,
// re-link them to their client slot automatically
onAuthStateChanged(auth, async (user) => {
  if (!user) return;
  // Find which client slot this Google UID belongs to
  const ids = ['jemimah','anjelina','bryan','imie'];
  for (const id of ids) {
    const snap = await getDoc(FS.user(id));
    if (snap.exists() && snap.data().googleUid === user.uid) {
      // Already linked — prefetch and restore session
      showAuthOverlay(true);
      showAuthStatus('Restoring your session...');
      await DB_prefetch(id);
      showAuthOverlay(false);
      window.__onGoogleAuthSuccess && window.__onGoogleAuthSuccess(id);
      return;
    }
  }
  // UID not linked to anyone yet — sign out (they must go through PIN first)
  await fbSignOut(auth);
});

// ═══════════════════════════════════════════════
//  AUTH OVERLAY UI
// ═══════════════════════════════════════════════

function showAuthOverlay(visible) {
  let el = document.getElementById('authOverlay');
  if (!el) {
    el = document.createElement('div');
    el.id = 'authOverlay';
    el.style.cssText = `
      position:fixed;inset:0;z-index:9999;
      background:rgba(0,0,0,.85);
      display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;
      font-family:'Barlow Condensed',sans-serif;
    `;
    el.innerHTML = `
      <div style="width:56px;height:56px">
        <svg viewBox="0 0 48 48" style="width:56px;height:56px">
          <circle cx="24" cy="24" r="20" fill="none" stroke="rgba(200,244,0,.3)" stroke-width="4"/>
          <path d="M24 4 a20 20 0 0 1 20 20" fill="none" stroke="#C8F400" stroke-width="4" stroke-linecap="round">
            <animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur=".8s" repeatCount="indefinite"/>
          </path>
        </svg>
      </div>
      <div id="authStatus" style="color:rgba(255,255,255,.7);font-size:.9rem;letter-spacing:2px;text-transform:uppercase">Connecting to Google...</div>
      <div id="authErrMsg" style="color:#FF453A;font-size:.8rem;letter-spacing:1px;text-align:center;max-width:280px;display:none"></div>
    `;
    document.body.appendChild(el);
  }
  el.style.display = visible ? 'flex' : 'none';
}

function showAuthStatus(msg) {
  const el = document.getElementById('authStatus');
  if (el) el.textContent = msg;
}

function showAuthError(msg) {
  showAuthOverlay(true);
  const spinner = document.querySelector('#authOverlay svg');
  if (spinner) spinner.style.display = 'none';
  const status = document.getElementById('authStatus');
  if (status) status.style.display = 'none';
  const err = document.getElementById('authErrMsg');
  if (err) { err.textContent = msg; err.style.display = 'block'; }

  // Add dismiss button
  const btn = document.createElement('button');
  btn.textContent = 'GO BACK TO LOGIN';
  btn.style.cssText = `
    margin-top:12px;padding:12px 24px;background:transparent;
    border:1.5px solid rgba(255,255,255,.3);color:rgba(255,255,255,.7);
    font-family:'Barlow Condensed',sans-serif;font-size:.85rem;letter-spacing:2px;
    text-transform:uppercase;border-radius:8px;cursor:pointer;
  `;
  btn.onclick = () => { showAuthOverlay(false); showScreen('loginScreen'); };
  document.getElementById('authOverlay').appendChild(btn);
}

// ═══════════════════════════════════════════════
//  ADMIN: RESET CLIENT GOOGLE LINK
//  Coach can unlink a client's Google so they can re-link
// ═══════════════════════════════════════════════

async function adminResetGoogleLink(clientId) {
  if (!isCoach) return;
  const confirmed = confirm(`Reset Google link for ${clientId}? They will need to sign in with Google again on next login.`);
  if (!confirmed) return;
  try {
    await setDoc(FS.user(clientId), {
      googleUid:   null,
      email:       null,
      displayName: null,
      linkedAt:    null,
    }, { merge: true });
    // clear cache
    delete _cache[_cacheKey(clientId, 'profile')];
    alert(`✅ Google link reset for ${clientId}.`);
    renderAdmin(); // refresh admin panel
  } catch (e) {
    alert('Error: ' + e.message);
  }
}

// ── EXPOSE to window so script.js can call these ──
window.triggerGoogleSignIn  = triggerGoogleSignIn;
window.triggerCoachSignIn   = triggerCoachSignIn;
window.tonedSignOut         = tonedSignOut;
window.adminResetGoogleLink = adminResetGoogleLink;
window.DB = {
  getDaily:        DB_getDaily,
  setDaily:        DB_setDaily,
  getProgress:     DB_getProgress,
  setProgress:     DB_setProgress,
  getProfile:      DB_getProfile,
  setProfile:      DB_setProfile,
  getAnnouncement: DB_getAnnouncement,
  setAnnouncement: DB_setAnnouncement,
  prefetch:        DB_prefetch,
  prefetchAll:     DB_prefetchAll,
  cache:           _cache,
  cacheKey:        _cacheKey,
};
