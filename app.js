const firebaseConfig = {
  apiKey: "AIzaSyDNKy-cv4AOXqAXzG2ZLRxKw0NesP8C5X0",
  authDomain: "fhx-fire1-f8ce7.firebaseapp.com",
  databaseURL: "https://fhx-fire1-f8ce7-default-rtdb.firebaseio.com",
  projectId: "fhx-fire1-f8ce7",
  storageBucket: "fhx-fire1-f8ce7.firebasestorage.app",
  messagingSenderId: "141617091529",
  appId: "1:141617091529:android:3e76047aeaa3a096834e18"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();

const UNLIMITED_VALUE = -1;
const MAX_RESELLER_DAYS = 40;

let currentResellerKey = null;
let currentResellerData = null;
let myGeneratedKeys = {};
let editingTargetKeyData = null;
let modalCopyValue = null;

function isUnlimitedDeviceValue(val) {
  return Number(val) === UNLIMITED_VALUE;
}

function clampResellerDuration(inputEl) {
  if (!inputEl.value) return;
  let val = parseInt(inputEl.value, 10);
  if (isNaN(val)) return;
  if (val > MAX_RESELLER_DAYS) {
    inputEl.value = MAX_RESELLER_DAYS;
    showToast(`Maksimal masa aktif reseller adalah ${MAX_RESELLER_DAYS} hari!`);
  } else if (val < 1) {
    inputEl.value = 1;
  }
}

function toggleResellerUnlimitedDevice() {
  const isChecked = document.getElementById('rslUnlimitedDevice').checked;
  document.getElementById('rslMaxDevice').disabled = isChecked;
  document.getElementById('rslUnlimDevBox').classList.toggle('active-tile', isChecked);
}

function toggleResellerEditUnlimitedDevice() {
  const isChecked = document.getElementById('rslEditUnlimitedDevice').checked;
  document.getElementById('rslEditMaxDevice').disabled = isChecked;
  document.getElementById('rslEditUnlimDevBox').classList.toggle('active-tile', isChecked);
}

function formatDateRealtime(timestamp) {
  if (!timestamp || Number(timestamp) <= 0) return "-";
  const d = new Date(Number(timestamp));
  return d.toLocaleString('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function showToast(msg) {
  const container = document.getElementById('toastContainer');
  const div = document.createElement('div');
  div.className = 'glass-toast';

  const icon = document.createElement('i');
  icon.className = 'fa-solid fa-circle-check toast-icon';

  const span = document.createElement('span');
  span.textContent = msg;

  div.appendChild(icon);
  div.appendChild(span);
  container.appendChild(div);
  setTimeout(() => div.remove(), 2200);
}

function fallbackCopyText(text, onDone) {
  let copied = false;
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '12px';
    ta.style.left = '12px';
    ta.style.width = '1px';
    ta.style.height = '1px';
    ta.style.padding = '0';
    ta.style.border = 'none';
    ta.style.outline = 'none';
    ta.style.opacity = '0.01';
    ta.style.background = 'transparent';
    ta.style.color = 'transparent';
    ta.style.zIndex = '9999';

    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);

    copied = document.execCommand('copy');
    document.body.removeChild(ta);
  } catch (e) {
    copied = false;
  }
  onDone(copied);
}

function copyText(text) {
  const cleanText = String(text ?? '');
  if (!cleanText) return;

  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function' && window.isSecureContext) {
    navigator.clipboard.writeText(cleanText)
      .then(() => showToast(`Disalin: ${cleanText}`))
      .catch(() => {
        fallbackCopyText(cleanText, (ok) => {
          showToast(ok ? `Disalin: ${cleanText}` : "Gagal menyalin ke clipboard");
        });
      });
  } else {
    fallbackCopyText(cleanText, (ok) => {
      showToast(ok ? `Disalin: ${cleanText}` : "Gagal menyalin ke clipboard");
    });
  }
}

function copyField(fieldId) {
  const field = document.getElementById(fieldId);
  const val = field ? String(field.value || '').trim() : '';
  if (!val) {
    showToast("Kolom masih kosong!");
    return;
  }
  copyText(val);
}

function showModal(title, sub, type = 'success', keyText = null, autoCopy = false) {
  const modal = document.getElementById('customModal');
  const iconBox = document.getElementById('modalIconContainer');
  const icon = document.getElementById('modalIconClass');
  const keyWrap = document.getElementById('modalKeyBoxWrapper');
  const actions = document.getElementById('modalActionButtons');

  iconBox.className = "modal-icon-ring " + (type === 'danger' ? 'danger' : type === 'warning' ? 'warning' : '');
  icon.className = type === 'danger'
    ? 'fa-solid fa-triangle-exclamation'
    : type === 'warning'
      ? 'fa-solid fa-circle-exclamation'
      : 'fa-solid fa-circle-check';

  document.getElementById('modalTitleText').innerText = title;
  document.getElementById('modalSubText').innerText = sub;

  actions.innerHTML = '';
  modalCopyValue = keyText ? String(keyText) : null;

  if (modalCopyValue) {
    document.getElementById('keyTextModal').innerText = modalCopyValue;
    keyWrap.classList.remove('hidden');

    const btnCopy = document.createElement('button');
    btnCopy.type = 'button';
    btnCopy.className = 'modal-btn modal-btn-green';
    btnCopy.innerText = 'Salin Key';
    btnCopy.addEventListener('click', () => copyText(modalCopyValue));

    const btnClose = document.createElement('button');
    btnClose.type = 'button';
    btnClose.className = 'modal-btn modal-btn-dark';
    btnClose.innerText = 'Tutup';
    btnClose.addEventListener('click', closeModal);

    actions.appendChild(btnCopy);
    actions.appendChild(btnClose);

    if (autoCopy) copyText(modalCopyValue);
  } else {
    keyWrap.classList.add('hidden');
    const btnClose = document.createElement('button');
    btnClose.type = 'button';
    btnClose.className = 'modal-btn modal-btn-green';
    btnClose.innerText = 'Tutup';
    btnClose.addEventListener('click', closeModal);
    actions.appendChild(btnClose);
  }

  modal.classList.add('active');
}

function closeModal() {
  document.getElementById('customModal').classList.remove('active');
}

function loginReseller(savedKey = null) {
  const inputKey = (savedKey || document.getElementById('loginResellerKey').value).trim().toUpperCase();
  if (!inputKey) {
    showModal("Perhatian", "Masukkan Reseller Key terlebih dahulu!", "warning");
    return;
  }

  const btn = document.getElementById('btnLoginReseller');
  btn.disabled = true;

  db.ref('resellers/' + inputKey).once('value', (snap) => {
    btn.disabled = false;
    if (!snap.exists()) {
      localStorage.removeItem('senxit_rsl_key');
      showModal("Akses Ditolak", "Reseller Key tidak ditemukan di database!", "danger");
      return;
    }

    const data = snap.val();
    if ((data.status || 'active').toLowerCase() !== 'active') {
      localStorage.removeItem('senxit_rsl_key');
      showModal("Akun Suspended", "Akun reseller Anda dinonaktifkan oleh Owner.", "danger");
      return;
    }

    currentResellerKey = inputKey;
    localStorage.setItem('senxit_rsl_key', inputKey);
    enterResellerDashboard();
  }).catch(err => {
    btn.disabled = false;
    showModal("Error", err.message, "danger");
  });
}

function enterResellerDashboard() {
  document.getElementById('loginContainer').classList.add('hidden');
  document.getElementById('dashboardContainer').classList.remove('hidden');
  document.getElementById('resellerBottomNav').classList.remove('hidden');
  document.getElementById('loggedResellerName').innerText = currentResellerKey;

  db.ref('resellers/' + currentResellerKey).on('value', (snap) => {
    if (!snap.exists() || (snap.val().status || 'active').toLowerCase() !== 'active') {
      logoutReseller();
      showModal("Sesi Berakhir", "Akun reseller dinonaktifkan atau dihapus.", "danger");
      return;
    }
    currentResellerData = snap.val();
    document.getElementById('statMyCredit').innerText = Number(currentResellerData.credit || 0);

    const rslUsername = (currentResellerData.username || '').trim();
    document.getElementById('loggedResellerHeaderTitle').innerText = rslUsername ? rslUsername : "Reseller Panel";
  });

  db.ref('keys').orderByChild('createdBy').equalTo(currentResellerKey).on('value', (snap) => {
    myGeneratedKeys = snap.exists() ? snap.val() : {};
    updateMyKeyStats();
    renderMyKeys();
  });
}

function logoutReseller() {
  if (currentResellerKey) {
    db.ref('resellers/' + currentResellerKey).off();
    db.ref('keys').orderByChild('createdBy').equalTo(currentResellerKey).off();
  }
  currentResellerKey = null;
  currentResellerData = null;
  editingTargetKeyData = null;
  localStorage.removeItem('senxit_rsl_key');

  document.getElementById('dashboardContainer').classList.add('hidden');
  document.getElementById('resellerBottomNav').classList.add('hidden');
  document.getElementById('loginContainer').classList.remove('hidden');
}

function switchResellerTab(tab) {
  document.getElementById('navBtnCreate').classList.toggle('active', tab === 'CREATE');
  document.getElementById('navBtnEdit').classList.toggle('active', tab === 'EDIT');
  document.getElementById('navBtnHistory').classList.toggle('active', tab === 'HISTORY');

  document.getElementById('tabCreateView').classList.toggle('hidden', tab !== 'CREATE');
  document.getElementById('tabEditView').classList.toggle('hidden', tab !== 'EDIT');
  document.getElementById('tabHistoryView').classList.toggle('hidden', tab !== 'HISTORY');

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function createKeyAsReseller() {
  if (!currentResellerKey || !currentResellerData) return;

  const currentCredit = Number(currentResellerData.credit || 0);
  if (currentCredit <= 0) {
    showModal("Credit Habis", "Saldo credit Anda 0. Hubungi Owner untuk isi ulang credit.", "danger");
    return;
  }

  const selectedPrefix = document.getElementById('rslKeyPrefix').value || 'SENXIT-VIP-';
  const customInput = document.getElementById('rslCustomCode').value.trim().toUpperCase();
  let durationDays = parseInt(document.getElementById('rslDuration').value, 10) || 30;
  if (durationDays > MAX_RESELLER_DAYS) {
    durationDays = MAX_RESELLER_DAYS;
    document.getElementById('rslDuration').value = MAX_RESELLER_DAYS;
  } else if (durationDays < 1) {
    durationDays = 1;
    document.getElementById('rslDuration').value = 1;
  }

  const isUnlimitedDev = document.getElementById('rslUnlimitedDevice').checked;
  const maxDeviceInput = parseInt(document.getElementById('rslMaxDevice').value, 10) || 1;
  const finalMaxDevice = isUnlimitedDev ? UNLIMITED_VALUE : Math.max(1, maxDeviceInput);

  const randomSuffix = Math.random().toString(36).substring(2, 10).toUpperCase();
  let finalKey = '';
  if (customInput) {
    if (customInput.startsWith('SENXIT-VIP-') || customInput.startsWith('SENXIT-FREE-')) {
      finalKey = customInput;
    } else {
      finalKey = selectedPrefix + customInput;
    }
  } else {
    finalKey = selectedPrefix + randomSuffix;
  }

  const btn = document.getElementById('btnGenerateByReseller');
  btn.disabled = true;

  db.ref('keys/' + finalKey).once('value', (snap) => {
    if (snap.exists()) {
      btn.disabled = false;
      showModal("Key Sudah Ada", "Custom key tersebut sudah terdaftar, gunakan nama lain.", "warning");
      return;
    }

    const expiryTimestamp = Date.now() + (durationDays * 24 * 60 * 60 * 1000);

    db.ref('keys/' + finalKey).set({
      key: finalKey,
      prefix: selectedPrefix,
      status: "active",
      maxDevice: finalMaxDevice,
      unlimitedDevice: isUnlimitedDev,
      unlimitedExp: false,
      currentDevices: 0,
      createdBy: currentResellerKey,
      createdAt: Date.now(),
      expiredAt: expiryTimestamp
    }).then(() => {
      return db.ref('resellers/' + currentResellerKey).update({
        credit: firebase.database.ServerValue.increment(-1),
        totalGenerated: firebase.database.ServerValue.increment(1)
      });
    }).then(() => {
      btn.disabled = false;
      document.getElementById('rslCustomCode').value = '';
      const devLabel = isUnlimitedDev ? "Unlimited Device" : `${finalMaxDevice} Device`;
      const tierLabel = selectedPrefix.includes('FREE') ? "FREE" : "VIP";
      showModal("Key Berhasil Dibuat!", `${tierLabel} • ${durationDays} Hari • ${devLabel} (Sisa Credit: ${currentCredit - 1})`, "success", finalKey, true);
    }).catch(err => {
      btn.disabled = false;
      showModal("Gagal", err.message, "danger");
    });
  });
}

function checkResellerKey(targetKeyOverride = null) {
  const key = (targetKeyOverride || document.getElementById('editTargetKeyInput').value).trim().toUpperCase();
  if (!key) {
    showModal("Perhatian", "Masukkan Key User terlebih dahulu!", "warning");
    return;
  }

  document.getElementById('editTargetKeyInput').value = key;

  db.ref('keys/' + key).once('value', (snap) => {
    if (!snap.exists()) {
      editingTargetKeyData = null;
      document.getElementById('resellerEditFormSection').classList.add('hidden');
      showModal("Tidak Ditemukan", "Key tidak terdaftar di database!", "warning");
      return;
    }

    const data = snap.val();
    if (data.createdBy && data.createdBy !== currentResellerKey) {
      editingTargetKeyData = null;
      document.getElementById('resellerEditFormSection').classList.add('hidden');
      showModal("Akses Ditolak", "Anda hanya dapat mengedit key yang dibuat oleh akun reseller Anda.", "danger");
      return;
    }

    editingTargetKeyData = data;
    const rawMaxDev = (data.maxDevice !== undefined && data.maxDevice !== null) ? Number(data.maxDevice) : 1;
    const isUnlimDev = isUnlimitedDeviceValue(rawMaxDev);
    const statusUpper = (data.status || "active").toUpperCase();

    const statusEl = document.getElementById('rslEditCurrentStatus');
    statusEl.innerText = statusUpper;
    statusEl.className = statusUpper === 'ACTIVE' ? 'val-green' : 'val-red';

    document.getElementById('rslEditCurrentExp').innerText = formatDateRealtime(data.expiredAt);
    document.getElementById('rslEditCurrentMaxDev').innerText = isUnlimDev ? "Unlimited Device" : `${rawMaxDev} Device`;
    document.getElementById('rslEditCurrentDevCount').innerText = `${data.currentDevices || 0} Terhubung`;

    document.getElementById('rslEditStatus').value = (data.status || "active").toLowerCase();

    const now = Date.now();
    const expTime = Number(data.expiredAt || 0);
    let remainingDays = 30;
    if (expTime > now) {
      remainingDays = Math.min(MAX_RESELLER_DAYS, Math.max(1, Math.ceil((expTime - now) / (24 * 60 * 60 * 1000))));
    }
    document.getElementById('rslEditDurationDays').value = remainingDays;

    document.getElementById('rslEditUnlimitedDevice').checked = isUnlimDev;
    document.getElementById('rslEditMaxDevice').value = isUnlimDev ? 1 : rawMaxDev;
    toggleResellerEditUnlimitedDevice();

    document.getElementById('resellerEditFormSection').classList.remove('hidden');
  }).catch(err => {
    showModal("Gagal", err.message, "danger");
  });
}

function saveResellerKeyEdit() {
  if (!editingTargetKeyData) {
    showModal("Perhatian", "Silakan CEK Key terlebih dahulu!", "warning");
    return;
  }

  const targetKey = document.getElementById('editTargetKeyInput').value.trim().toUpperCase();
  const newStatus = document.getElementById('rslEditStatus').value;

  let durationDays = parseInt(document.getElementById('rslEditDurationDays').value, 10) || 1;
  if (durationDays > MAX_RESELLER_DAYS) {
    durationDays = MAX_RESELLER_DAYS;
    document.getElementById('rslEditDurationDays').value = MAX_RESELLER_DAYS;
  } else if (durationDays < 1) {
    durationDays = 1;
    document.getElementById('rslEditDurationDays').value = 1;
  }

  const isUnlimDev = document.getElementById('rslEditUnlimitedDevice').checked;
  const rawMaxDev = parseInt(document.getElementById('rslEditMaxDevice').value, 10) || 1;
  const finalMaxDevice = isUnlimDev ? UNLIMITED_VALUE : Math.max(1, rawMaxDev);
  const newExpiryTimestamp = Date.now() + (durationDays * 24 * 60 * 60 * 1000);

  const btn = document.getElementById('btnSaveResellerKeyEdit');
  btn.disabled = true;

  db.ref('keys/' + targetKey).update({
    status: newStatus,
    expiredAt: newExpiryTimestamp,
    unlimitedExp: false,
    maxDevice: finalMaxDevice,
    unlimitedDevice: isUnlimDev
  }).then(() => {
    btn.disabled = false;
    const devLabel = isUnlimDev ? "Unlimited Device" : `${finalMaxDevice} Device`;
    showModal("Berhasil Diupdate!", `Key ${targetKey} diperbarui (${durationDays} Hari • ${devLabel})`, "success");
    checkResellerKey(targetKey);
  }).catch(err => {
    btn.disabled = false;
    showModal("Gagal", err.message, "danger");
  });
}

function quickEditMyKey(keyName) {
  switchResellerTab('EDIT');
  checkResellerKey(keyName);
}

function updateMyKeyStats() {
  const list = Object.values(myGeneratedKeys || {});
  const now = Date.now();
  let active = 0;

  list.forEach(item => {
    const isExp = Number(item.expiredAt) > 0 && now > Number(item.expiredAt);
    if ((item.status || 'active').toLowerCase() === 'active' && !isExp) {
      active++;
    }
  });

  document.getElementById('statMyTotalKeys').innerText = list.length;
  document.getElementById('statMyActiveKeys').innerText = active;
}

function renderMyKeys() {
  const container = document.getElementById('myKeyListContainer');
  const filter = document.getElementById('searchMyKeyFilter').value.toLowerCase().trim();
  const entries = Object.entries(myGeneratedKeys || {}).reverse();
  const now = Date.now();

  container.innerHTML = '';
  let count = 0;

  for (let [keyId, item] of entries) {
    const keyName = String(item.key || keyId);
    if (filter && !keyName.toLowerCase().includes(filter)) continue;

    const expVal = Number(item.expiredAt);
    const maxDevVal = (item.maxDevice !== undefined && item.maxDevice !== null) ? Number(item.maxDevice) : 1;
    const isUnlimDev = isUnlimitedDeviceValue(maxDevVal);
    const isExpired = (item.status || 'active').toLowerCase() !== 'active' || (expVal > 0 && now > expVal);
    const expDateStr = formatDateRealtime(expVal);

    const isFreeKey = keyName.startsWith('SENXIT-FREE-') || (item.prefix && item.prefix.includes('FREE'));
    const tierBadge = isFreeKey
      ? '<span class="glass-chip chip-mint">FREE</span>'
      : '<span class="glass-chip chip-neutral">VIP</span>';

    const deviceBadge = isUnlimDev
      ? '<span class="glass-chip chip-mint">UNLIMITED DEVICE</span>'
      : `<span class="glass-chip chip-neutral">${maxDevVal} DEVICE</span>`;

    const devUsageStr = isUnlimDev
      ? `${item.currentDevices || 0} / ∞`
      : `${item.currentDevices || 0}/${maxDevVal}`;

    const card = document.createElement('div');
    card.className = 'key-glass-card';

    const topRow = document.createElement('div');
    topRow.className = 'key-card-head';

    const codeEl = document.createElement('div');
    codeEl.className = 'key-code-label';
    codeEl.innerText = keyName;

    const btnRow = document.createElement('div');
    btnRow.className = 'card-btn-row';

    const copyBtn = document.createElement('button');
    copyBtn.type = 'button';
    copyBtn.className = 'mini-glass-btn';
    copyBtn.title = 'Salin Key';
    copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i>';
    copyBtn.addEventListener('click', () => copyText(keyName));

    const editBtn = document.createElement('button');
    editBtn.type = 'button';
    editBtn.className = 'mini-glass-btn';
    editBtn.title = 'Edit Key';
    editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
    editBtn.addEventListener('click', () => quickEditMyKey(keyName));

    btnRow.appendChild(copyBtn);
    btnRow.appendChild(editBtn);
    topRow.appendChild(codeEl);
    topRow.appendChild(btnRow);

    const chipRow = document.createElement('div');
    chipRow.className = 'chip-row';
    chipRow.innerHTML = `
      ${!isExpired
        ? '<span class="glass-chip chip-active">ACTIVE</span>'
        : '<span class="glass-chip chip-expired">EXPIRED</span>'}
      ${tierBadge}
      ${deviceBadge}
    `;

    const footRow = document.createElement('div');
    footRow.className = 'key-card-foot';
    footRow.innerHTML = `
      <span>Exp: <strong>${expDateStr}</strong></span>
      <span>Device: ${devUsageStr}</span>
    `;

    card.appendChild(topRow);
    card.appendChild(chipRow);
    card.appendChild(footRow);
    container.appendChild(card);
    count++;
  }

  if (count === 0) {
    container.innerHTML = '<div class="empty-state">Tidak ada key ditemukan.</div>';
  }
}

window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('modalKeyBoxWrapper').addEventListener('click', () => {
    if (modalCopyValue) copyText(modalCopyValue);
  });

  const savedKey = localStorage.getItem('senxit_rsl_key');
  if (savedKey) {
    document.getElementById('loginResellerKey').value = savedKey;
    loginReseller(savedKey);
  }
});
