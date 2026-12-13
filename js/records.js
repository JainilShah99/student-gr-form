(() => {
  'use strict';

  const state = {
    q: '',
    page: 1,
    limit: 20,
    totalPages: 1,
    total: 0,
    pendingDeleteGr: null
  };

  const authGateCard = document.getElementById('authGateCard');
  const recordsSection = document.getElementById('recordsSection');
  const recordsLoginForm = document.getElementById('recordsLoginForm');
  const recordsPasscodeInput = document.getElementById('recordsPasscodeInput');
  const recordsLoginFeedback = document.getElementById('recordsLoginFeedback');
  const recordsLoginBtn = document.getElementById('recordsLoginBtn');
  const logoutBtn = document.getElementById('logoutBtn');

  const recordsGrid = document.getElementById('recordsGrid');
  const searchInput = document.getElementById('searchInput');
  const pageSizeSelect = document.getElementById('pageSizeSelect');
  const refreshBtn = document.getElementById('refreshBtn');
  const totalCountPill = document.getElementById('totalCountPill');
  const paginationInfo = document.getElementById('paginationInfo');
  const prevPageBtn = document.getElementById('prevPageBtn');
  const nextPageBtn = document.getElementById('nextPageBtn');

  const deleteModal = document.getElementById('deleteModal');
  const deleteConfirmText = document.getElementById('deleteConfirmText');
  const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
  const cancelDeleteBtn = document.getElementById('cancelDeleteBtn');
  const closeDeleteModalBtn = document.getElementById('closeDeleteModalBtn');
  const toastContainer = document.getElementById('toastContainer');

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3400);
  }

  function showLockedView() {
    authGateCard.hidden = false;
    recordsSection.hidden = true;
    totalCountPill.hidden = true;
    logoutBtn.hidden = true;
    recordsGrid.innerHTML = '';
    recordsPasscodeInput.value = '';
    recordsLoginFeedback.textContent = '';
  }

  function showUnlockedView() {
    authGateCard.hidden = true;
    recordsSection.hidden = false;
    totalCountPill.hidden = false;
    logoutBtn.hidden = false;
  }

  function openDeleteModal(grNumber, studentName) {
    state.pendingDeleteGr = grNumber;
    deleteConfirmText.textContent = `શું તમે GR નંબર "${grNumber}" (${studentName || 'વિદ્યાર્થી'}) નો રેકોર્ડ કાયમ માટે કાઢી નાખવા માંગો છો?`;
    deleteModal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeDeleteModal() {
    state.pendingDeleteGr = null;
    deleteModal.hidden = true;
    document.body.style.overflow = '';
  }

  function renderCards(students) {
    if (!students.length) {
      recordsGrid.innerHTML = `<div class="grid-state-card">કોઈ વિદ્યાર્થી રેકોર્ડ મળ્યો નથી. (No records found)</div>`;
      return;
    }

    recordsGrid.innerHTML = students
      .map((s) => {
        const nameGuj = s.fullNameGuj || [s.firstNameGuj, s.fatherNameGuj, s.surnameGuj].filter(Boolean).join(' ') || '—';
        const nameEng = s.fullNameEng || [s.firstNameEng, s.fatherNameEng, s.surnameEng].filter(Boolean).join(' ') || '—';
        const dob = s.dobNumericEng || s.dobNumericGuj || '—';
        const std = s.admissionStdGuj || s.admissionStdEng || s.admissionStandard || '—';
        const medium = s.mediumGuj || s.mediumEng || '—';
        const ids = [
          s.aadhaarNumber ? `Aadhaar: ${s.aadhaarNumber}` : '',
          s.penNumber ? `PEN: ${s.penNumber}` : '',
          s.apaarId ? `APAAR: ${s.apaarId}` : ''
        ]
          .filter(Boolean)
          .join(' · ') || '—';

        const viewHref = `view.html?gr=${encodeURIComponent(s.grNumber)}`;
        const editHref = `index.html?edit=${encodeURIComponent(s.grNumber)}`;
        const displayName = nameEng !== '—' ? nameEng : nameGuj;

        return `
          <article class="student-card">
            <div>
              <div class="student-card-top">
                <span class="gr-badge">GR #${escapeHtml(s.grNumber)}</span>
                <span class="ay-pill">${escapeHtml(s.academicYear || '—')}</span>
              </div>
              <h2 class="student-card-name-guj">${escapeHtml(nameGuj)}</h2>
              <p class="student-card-name-eng">${escapeHtml(nameEng)}</p>
              <div class="student-card-meta">
                <div class="meta-item">
                  <span class="meta-label">જન્મ તારીખ (DOB)</span>
                  <span class="meta-val">${escapeHtml(dob)}</span>
                </div>
                <div class="meta-item">
                  <span class="meta-label">દાખલ ધોરણ / માધ્યમ</span>
                  <span class="meta-val">${escapeHtml(std)} (${escapeHtml(medium)})</span>
                </div>
                <div class="meta-item meta-item-full">
                  <span class="meta-label">ઓળખ નંબર (IDs)</span>
                  <span class="meta-val">${escapeHtml(ids)}</span>
                </div>
              </div>
            </div>
            <div class="student-card-actions">
              <a href="${viewHref}" target="_blank" rel="noopener noreferrer" class="btn-card-view">જુઓ · View</a>
              <a href="${editHref}" class="btn-card-edit">સુધારો · Edit</a>
              <button type="button" class="btn-card-delete" data-delete-gr="${escapeHtml(s.grNumber)}" data-delete-name="${escapeHtml(displayName)}">કાઢી નાખો</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  async function loadRecords() {
    recordsGrid.innerHTML = `<div class="grid-state-card">માહિતી લોડ થઈ રહી છે...</div>`;
    try {
      const params = new URLSearchParams({
        q: state.q,
        page: String(state.page),
        limit: String(state.limit)
      });
      const res = await window.GRAuth.authFetch(`/api/students?${params.toString()}`);
      if (res.status === 401) {
        showLockedView();
        showToast('સત્ર સમાપ્ત થયું છે. કૃપા કરીને ફરી સાઇન ઇન કરો.', 'error');
        return;
      }
      if (!res.ok) throw new Error('ડેટા લોડ કરવામાં ભૂલ આવી.');
      const data = await res.json();

      state.total = data.total ?? 0;
      state.totalPages = data.totalPages ?? 1;
      state.page = data.page ?? 1;

      totalCountPill.textContent = `${state.total} નોંધ`;
      paginationInfo.textContent = `પેજ ${state.page} / ${state.totalPages} (કુલ ${state.total})`;
      prevPageBtn.disabled = state.page <= 1;
      nextPageBtn.disabled = state.page >= state.totalPages;

      renderCards(data.students || []);
    } catch (err) {
      recordsGrid.innerHTML = `<div class="grid-state-card">ડેટાબેઝ સાથે જોડાણ થઈ શક્યું નથી. કૃપા કરીને ફરી પ્રયાસ કરો.</div>`;
      showToast(err.message || 'લોડ કરવામાં ભૂલ આવી.', 'error');
    }
  }

  recordsLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const passcode = recordsPasscodeInput.value;
    if (!passcode) {
      recordsLoginFeedback.textContent = 'કૃપા કરીને સ્ટાફ પાસકોડ દાખલ કરો.';
      return;
    }
    recordsLoginBtn.disabled = true;
    recordsLoginFeedback.textContent = '';

    const res = await window.GRAuth.login(passcode);
    recordsLoginBtn.disabled = false;

    if (!res.ok) {
      recordsLoginFeedback.textContent = res.error || 'અમાન્ય પાસકોડ.';
      return;
    }

    showUnlockedView();
    showToast('સફળતાપૂર્વક સાઇન ઇન થયું.', 'success');
    await loadRecords();
  });

  logoutBtn.addEventListener('click', async () => {
    await window.GRAuth.logout();
    showLockedView();
    showToast('તમે લૉગ આઉટ થઈ ગયા છો.', 'success');
  });

  let searchTimer = null;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.q = searchInput.value.trim();
      state.page = 1;
      loadRecords();
    }, 300);
  });

  pageSizeSelect.addEventListener('change', () => {
    state.limit = Number(pageSizeSelect.value) || 20;
    state.page = 1;
    loadRecords();
  });

  refreshBtn.addEventListener('click', loadRecords);

  prevPageBtn.addEventListener('click', () => {
    if (state.page > 1) {
      state.page -= 1;
      loadRecords();
    }
  });

  nextPageBtn.addEventListener('click', () => {
    if (state.page < state.totalPages) {
      state.page += 1;
      loadRecords();
    }
  });

  recordsGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delete-gr]');
    if (!btn) return;
    openDeleteModal(btn.dataset.deleteGr, btn.dataset.deleteName);
  });

  [cancelDeleteBtn, closeDeleteModalBtn].forEach((btn) => {
    btn.addEventListener('click', closeDeleteModal);
  });
  deleteModal.addEventListener('click', (e) => {
    if (e.target === deleteModal) closeDeleteModal();
  });

  confirmDeleteBtn.addEventListener('click', async () => {
    if (!state.pendingDeleteGr) return;
    const gr = state.pendingDeleteGr;
    confirmDeleteBtn.disabled = true;

    try {
      const res = await window.GRAuth.authFetch(`/api/students/${encodeURIComponent(gr)}`, {
        method: 'DELETE'
      });
      if (res.status === 401) {
        closeDeleteModal();
        showLockedView();
        showToast('સત્ર સમાપ્ત થયું છે. કૃપા કરીને ફરી સાઇન ઇન કરો.', 'error');
        return;
      }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'રેકોર્ડ કાઢી શકાયો નથી.');
      closeDeleteModal();
      showToast(`GR નંબર ${gr} સફળતાપૂર્વક કાઢી નાખ્યો છે.`, 'success');
      if (state.page > 1 && recordsGrid.querySelectorAll('.student-card').length === 1) {
        state.page -= 1;
      }
      await loadRecords();
    } catch (err) {
      showToast(err.message || 'કાઢી નાખવામાં ભૂલ આવી.', 'error');
    } finally {
      confirmDeleteBtn.disabled = false;
    }
  });

  async function init() {
    const valid = await window.GRAuth.verifySession();
    if (valid) {
      showUnlockedView();
      await loadRecords();
    } else {
      showLockedView();
    }
  }

  init();
})();
