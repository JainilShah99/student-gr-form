(() => {
  'use strict';

  const GUJ_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
  const TOTAL_SECTIONS = 6;
  const OTHER_VALUE = '__OTHER__';

  const STD_ENG_MAP = {
    'બાલવાટિકા': 'Balvatika',
    'ધોરણ ૧': 'Standard 1',
    'ધોરણ ૨': 'Standard 2',
    'ધોરણ ૩': 'Standard 3',
    'ધોરણ ૪': 'Standard 4',
    'ધોરણ ૫': 'Standard 5',
    'ધોરણ ૬': 'Standard 6',
    'ધોરણ ૭': 'Standard 7',
    'ધોરણ ૮': 'Standard 8',
    'ધોરણ ૯': 'Standard 9',
    'ધોરણ ૧૦': 'Standard 10',
    'ધોરણ ૧૧': 'Standard 11',
    'ધોરણ ૧૨': 'Standard 12'
  };

  const VARG_MAP = {
    'વર્ગ - અ': { guj: 'અ', eng: 'A' },
    'વર્ગ - બ': { guj: 'બ', eng: 'B' },
    'વર્ગ - ક': { guj: 'ક', eng: 'C' },
    'વર્ગ - ડ': { guj: 'ડ', eng: 'D' },
    'વર્ગ - ઇ': { guj: 'ઇ', eng: 'E' },
    'વર્ગ - ફ': { guj: 'ફ', eng: 'F' },
    'વર્ગ - ગ': { guj: 'ગ', eng: 'G' },
    'વર્ગ - હ': { guj: 'હ', eng: 'H' },
    'વર્ગ - જ': { guj: 'જ', eng: 'J' }
  };

  const MONTH_NAMES_GUJ = [
    'જાન્યુઆરી', 'ફેબ્રુઆરી', 'માર્ચ', 'એપ્રિલ', 'મે', 'જૂન',
    'જુલાઈ', 'ઓગસ્ટ', 'સપ્ટેમ્બર', 'ઓક્ટોબર', 'નવેમ્બર', 'ડિસેમ્બર'
  ];

  const API_BASE = 'https://student-gr-api.jainilshah2101.workers.dev';

  const state = {
    currentSection: 1,
    academicYears: [],
    highlightedIndex: -1,
    manualFullNameGuj: false,
    manualFullNameEng: false,
    manualStdEng: { admission: false, leaving: false },
    isSaving: false,
    editOriginalGr: null,
    confettiFrameId: null,
    lastSubmittedRecord: null,
    calendar: {
      activeTarget: null,
      anchorEl: null,
      viewYear: new Date().getFullYear(),
      viewMonth: new Date().getMonth(),
      selectedDate: null
    }
  };

  // DOM References
  const form = document.getElementById('studentGrForm');
  const sections = Array.from(document.querySelectorAll('.form-section'));
  const stepperItems = Array.from(document.querySelectorAll('.stepper-item'));
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const reviewBtn = document.getElementById('reviewBtn');
  const footerStepIndicator = document.getElementById('footerStepIndicator');
  const progressText = document.getElementById('overallProgressText');
  const progressFill = document.getElementById('overallProgressFill');
  const progressBar = document.getElementById('overallProgressBar');

  // Academic Year Dropdown Elements
  const ayDropdown = document.getElementById('academicYearDropdown');
  const ayHidden = document.getElementById('academicYear');
  const ayTrigger = document.getElementById('academicYearTrigger');
  const aySelectedText = document.getElementById('academicYearSelectedText');
  const aySearch = document.getElementById('academicYearSearch');
  const ayOptionsList = document.getElementById('academicYearOptions');

  // Calendar Popover Elements
  const calPopover = document.getElementById('customCalendarPopover');
  const calMonthSelect = document.getElementById('calMonthSelect');
  const calYearSelect = document.getElementById('calYearSelect');
  const calDaysGrid = document.getElementById('calDaysGrid');
  const calPrevMonth = document.getElementById('calPrevMonth');
  const calNextMonth = document.getElementById('calNextMonth');
  const calTodayBtn = document.getElementById('calTodayBtn');
  const calClearBtn = document.getElementById('calClearBtn');

  // Modals & Toasts
  const reviewModal = document.getElementById('reviewModal');
  const reviewModalBody = document.getElementById('reviewModalBody');
  const resetModal = document.getElementById('resetModal');
  const successOverlay = document.getElementById('successOverlay');
  const confettiCanvas = document.getElementById('confettiCanvas');
  const toastContainer = document.getElementById('toastContainer');

  /* ---------------- Utility Helpers ---------------- */
  function toGujaratiDigits(value) {
    return String(value).replace(/\d/g, (d) => GUJ_DIGITS[Number(d)]);
  }

  function toEnglishDigits(value) {
    return String(value).replace(/[૦-૯]/g, (ch) => String(GUJ_DIGITS.indexOf(ch)));
  }

  function showToast(message, type = 'default') {
    const toast = document.createElement('div');
    toast.className = `toast ${type !== 'default' ? `toast-${type}` : ''}`;
    toast.textContent = message;
    toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  function openModal(modal) {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    modal.hidden = true;
    if (![reviewModal, resetModal].some((m) => !m.hidden) && !successOverlay.classList.contains('is-visible')) {
      document.body.style.overflow = '';
    }
  }

  /* ---------------- Section 1: Academic Year (Mandatory) ---------------- */
  function generateAcademicYears() {
    const now = new Date();
    const currentStartYear = now.getMonth() >= 5 ? now.getFullYear() : now.getFullYear() - 1;
    const years = [];
    for (let y = currentStartYear; y >= 1900; y--) {
      years.push(`${y}–${y + 1}`);
    }
    state.academicYears = years;
  }

  function renderAcademicYearOptions(filterText = '') {
    const normalizedFilter = toEnglishDigits(filterText.trim().toLowerCase());
    const filtered = state.academicYears.filter((yr) =>
      yr.toLowerCase().includes(normalizedFilter) || yr.replace('–', '-').includes(normalizedFilter)
    );

    ayOptionsList.innerHTML = '';
    state.highlightedIndex = -1;

    if (filtered.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'select-empty';
      empty.textContent = 'કોઈ શૈક્ષણિક વર્ષ મળ્યું નથી';
      ayOptionsList.appendChild(empty);
      return;
    }

    const fragment = document.createDocumentFragment();
    filtered.forEach((yr) => {
      const li = document.createElement('li');
      li.className = 'select-option';
      li.setAttribute('role', 'option');
      li.dataset.value = yr;
      if (ayHidden.value === yr) {
        li.classList.add('selected');
        li.setAttribute('aria-selected', 'true');
      }
      const labelSpan = document.createElement('span');
      labelSpan.textContent = yr;
      li.appendChild(labelSpan);

      if (ayHidden.value === yr) {
        const checkSpan = document.createElement('span');
        checkSpan.textContent = '✓';
        li.appendChild(checkSpan);
      }

      li.addEventListener('click', () => selectAcademicYear(yr));
      fragment.appendChild(li);
    });
    ayOptionsList.appendChild(fragment);
  }

  function openAcademicDropdown() {
    ayDropdown.classList.add('open');
    ayTrigger.setAttribute('aria-expanded', 'true');
    renderAcademicYearOptions(aySearch.value);
    const selectedEl = ayOptionsList.querySelector('.select-option.selected');
    if (selectedEl) {
      selectedEl.scrollIntoView({ block: 'nearest' });
    }
    setTimeout(() => aySearch.focus(), 40);
  }

  function closeAcademicDropdown() {
    ayDropdown.classList.remove('open');
    ayTrigger.setAttribute('aria-expanded', 'false');
    state.highlightedIndex = -1;
  }

  function selectAcademicYear(value) {
    ayHidden.value = value;
    aySelectedText.textContent = value;
    aySelectedText.classList.remove('placeholder');
    closeAcademicDropdown();
    validateAcademicYear();
    updateSectionIndicators();
    updateOverallProgress();
  }

  function validateAcademicYear() {
    const group = ayHidden.closest('.field-group');
    const feedback = document.getElementById('academicYearFeedback');
    if (!ayHidden.value.trim()) {
      group.classList.add('is-invalid');
      feedback.textContent = 'કૃપા કરીને શૈક્ષણિક વર્ષ પસંદ કરો.';
      return false;
    }
    group.classList.remove('is-invalid');
    feedback.textContent = '';
    return true;
  }

  function initAcademicYearDropdown() {
    generateAcademicYears();
    renderAcademicYearOptions();

    ayTrigger.addEventListener('click', () => {
      if (ayDropdown.classList.contains('open')) {
        closeAcademicDropdown();
      } else {
        openAcademicDropdown();
      }
    });

    aySearch.addEventListener('input', (e) => {
      renderAcademicYearOptions(e.target.value);
    });

    aySearch.addEventListener('keydown', (e) => {
      const options = Array.from(ayOptionsList.querySelectorAll('.select-option'));
      if (e.key === 'Escape') {
        closeAcademicDropdown();
        ayTrigger.focus();
        return;
      }
      if (!options.length) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        state.highlightedIndex = (state.highlightedIndex + 1) % options.length;
        updateHighlightedOption(options);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        state.highlightedIndex = (state.highlightedIndex - 1 + options.length) % options.length;
        updateHighlightedOption(options);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const target = options[state.highlightedIndex >= 0 ? state.highlightedIndex : 0];
        if (target) selectAcademicYear(target.dataset.value);
      }
    });

    document.addEventListener('click', (e) => {
      if (!ayDropdown.contains(e.target)) {
        closeAcademicDropdown();
      }
    });
  }

  function updateHighlightedOption(options) {
    options.forEach((opt, idx) => {
      opt.classList.toggle('highlighted', idx === state.highlightedIndex);
      if (idx === state.highlightedIndex) {
        opt.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  /* ---------------- Section 2: Full Name Auto-Computation ---------------- */
  function initFullNameSync() {
    const firstGuj = document.getElementById('firstNameGuj');
    const fatherGuj = document.getElementById('fatherNameGuj');
    const surnameGuj = document.getElementById('surnameGuj');
    const fullGuj = document.getElementById('fullNameGuj');

    const firstEng = document.getElementById('firstNameEng');
    const fatherEng = document.getElementById('fatherNameEng');
    const surnameEng = document.getElementById('surnameEng');
    const fullEng = document.getElementById('fullNameEng');

    const syncGuj = () => {
      if (!state.manualFullNameGuj) {
        fullGuj.value = [firstGuj.value.trim(), fatherGuj.value.trim(), surnameGuj.value.trim()]
          .filter(Boolean)
          .join(' ');
      }
    };

    const syncEng = () => {
      if (!state.manualFullNameEng) {
        fullEng.value = [firstEng.value.trim(), fatherEng.value.trim(), surnameEng.value.trim()]
          .filter(Boolean)
          .join(' ');
      }
    };

    [firstGuj, fatherGuj, surnameGuj].forEach((el) => el.addEventListener('input', syncGuj));
    [firstEng, fatherEng, surnameEng].forEach((el) => el.addEventListener('input', syncEng));

    fullGuj.addEventListener('input', () => {
      state.manualFullNameGuj = fullGuj.value.trim().length > 0;
    });
    fullEng.addEventListener('input', () => {
      state.manualFullNameEng = fullEng.value.trim().length > 0;
    });
  }

  /* ---------------- Section 3: DOB Picker & Word Lookup ---------------- */
  function computeDobOutputs() {
    const dEng = parseInt(document.getElementById('dobDayEng').value, 10);
    const mEng = parseInt(document.getElementById('dobMonthEng').value, 10);
    const yEng = parseInt(document.getElementById('dobYearEng').value, 10);

    const dobNumericGuj = document.getElementById('dobNumericGuj');
    const dobNumericEng = document.getElementById('dobNumericEng');
    const dobWordsGuj = document.getElementById('dobWordsGuj');
    const dobWordsEng = document.getElementById('dobWordsEng');

    if (
      Number.isInteger(dEng) && dEng >= 1 && dEng <= 31 &&
      Number.isInteger(mEng) && mEng >= 1 && mEng <= 12 &&
      Number.isInteger(yEng) && yEng >= 1901 && yEng <= 2100
    ) {
      const engStr = `${dEng}-${mEng}-${yEng}`;
      dobNumericEng.value = engStr;
      dobNumericGuj.value = toGujaratiDigits(engStr);

      if (typeof DOB_LOOKUP !== 'undefined') {
        const gDay = DOB_LOOKUP.guj.days[dEng] || '';
        const gMonth = DOB_LOOKUP.guj.months[mEng] || '';
        const gYear = DOB_LOOKUP.guj.years[yEng] || '';
        dobWordsGuj.value = [gDay, gMonth, gYear].filter(Boolean).join(' ');

        const eDay = DOB_LOOKUP.eng.days[dEng] || '';
        const eMonth = DOB_LOOKUP.eng.months[mEng] || '';
        const eYear = DOB_LOOKUP.eng.years[yEng] || '';
        dobWordsEng.value = [eDay, eMonth, eYear].filter(Boolean).join(' ');
      }
    } else {
      dobNumericEng.value = '';
      dobNumericGuj.value = '';
      dobWordsGuj.value = '';
      dobWordsEng.value = '';
    }
  }

  function applyDobDate(dateObj) {
    const dobPicker = document.getElementById('dobPicker');
    const dayGuj = document.getElementById('dobDayGuj');
    const dayEng = document.getElementById('dobDayEng');
    const monthGuj = document.getElementById('dobMonthGuj');
    const monthEng = document.getElementById('dobMonthEng');
    const yearGuj = document.getElementById('dobYearGuj');
    const yearEng = document.getElementById('dobYearEng');

    if (!dateObj) {
      dobPicker.value = '';
      [dayGuj, dayEng, monthGuj, monthEng, yearGuj, yearEng].forEach((el) => {
        el.value = '';
        validateFieldFormat(el);
      });
      computeDobOutputs();
      updateSectionIndicators();
      updateOverallProgress();
      return;
    }

    const d = dateObj.getDate();
    const m = dateObj.getMonth() + 1;
    const y = dateObj.getFullYear();

    dobPicker.value = `${String(d).padStart(2, '0')}-${String(m).padStart(2, '0')}-${y}`;
    dayEng.value = d;
    monthEng.value = m;
    yearEng.value = y;
    dayGuj.value = toGujaratiDigits(d);
    monthGuj.value = toGujaratiDigits(m);
    yearGuj.value = toGujaratiDigits(y);

    computeDobOutputs();
    [dayGuj, dayEng, monthGuj, monthEng, yearGuj, yearEng].forEach(validateFieldFormat);
    updateSectionIndicators();
    updateOverallProgress();
  }

  function initDobSync() {
    const dobPicker = document.getElementById('dobPicker');
    const dayGuj = document.getElementById('dobDayGuj');
    const dayEng = document.getElementById('dobDayEng');
    const monthGuj = document.getElementById('dobMonthGuj');
    const monthEng = document.getElementById('dobMonthEng');
    const yearGuj = document.getElementById('dobYearGuj');
    const yearEng = document.getElementById('dobYearEng');

    dobPicker.addEventListener('click', () => {
      const btn = document.querySelector('[data-calendar-target="dob"]');
      openCalendarFor('dob', dobPicker, btn);
    });

    const syncFromEng = () => {
      const d = parseInt(dayEng.value, 10);
      const m = parseInt(monthEng.value, 10);
      const y = parseInt(yearEng.value, 10);

      dayGuj.value = dayEng.value ? toGujaratiDigits(dayEng.value) : '';
      monthGuj.value = monthEng.value ? toGujaratiDigits(monthEng.value) : '';
      yearGuj.value = yearEng.value ? toGujaratiDigits(yearEng.value) : '';

      if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1901 && y <= 2100) {
        dobPicker.value = `${String(d).padStart(2, '0')}-${String(m).padStart(2, '0')}-${y}`;
      } else {
        dobPicker.value = '';
      }
      computeDobOutputs();
    };

    const syncFromGuj = () => {
      const dStr = toEnglishDigits(dayGuj.value).replace(/\D/g, '');
      const mStr = toEnglishDigits(monthGuj.value).replace(/\D/g, '');
      const yStr = toEnglishDigits(yearGuj.value).replace(/\D/g, '');

      dayEng.value = dStr;
      monthEng.value = mStr;
      yearEng.value = yStr;

      const d = parseInt(dStr, 10);
      const m = parseInt(mStr, 10);
      const y = parseInt(yStr, 10);
      if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1901 && y <= 2100) {
        dobPicker.value = `${String(d).padStart(2, '0')}-${String(m).padStart(2, '0')}-${y}`;
      } else {
        dobPicker.value = '';
      }
      computeDobOutputs();
    };

    [dayEng, monthEng, yearEng].forEach((el) => el.addEventListener('input', syncFromEng));
    [dayGuj, monthGuj, yearGuj].forEach((el) => el.addEventListener('input', syncFromGuj));
  }

  /* ---------------- Custom White-Theme Calendar Popover ---------------- */
  function parseDateString(str) {
    if (!str) return null;
    const clean = toEnglishDigits(str).trim();
    const match = clean.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
    if (!match) return null;
    const d = parseInt(match[1], 10);
    const m = parseInt(match[2], 10);
    const y = parseInt(match[3], 10);
    if (y < 1901 || y > 2100 || m < 1 || m > 12 || d < 1 || d > 31) return null;
    const dt = new Date(y, m - 1, d);
    if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }

  function populateCalendarSelectors() {
    calMonthSelect.innerHTML = '';
    MONTH_NAMES_GUJ.forEach((name, idx) => {
      const opt = document.createElement('option');
      opt.value = String(idx);
      opt.textContent = name;
      calMonthSelect.appendChild(opt);
    });

    calYearSelect.innerHTML = '';
    for (let y = 2100; y >= 1901; y--) {
      const opt = document.createElement('option');
      opt.value = String(y);
      opt.textContent = String(y);
      calYearSelect.appendChild(opt);
    }
  }

  function renderCalendarDays() {
    const { viewYear, viewMonth, selectedDate } = state.calendar;
    calMonthSelect.value = String(viewMonth);
    calYearSelect.value = String(viewYear);

    calDaysGrid.innerHTML = '';
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const today = new Date();
    const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
    const selectedKey = selectedDate
      ? `${selectedDate.getFullYear()}-${selectedDate.getMonth()}-${selectedDate.getDate()}`
      : null;

    // Leading days from previous month
    for (let i = firstDay - 1; i >= 0; i--) {
      const dayNum = prevMonthDays - i;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day outside';
      btn.textContent = String(dayNum);
      btn.addEventListener('click', () => {
        const dt = new Date(viewYear, viewMonth - 1, dayNum);
        selectCalendarDate(dt);
      });
      calDaysGrid.appendChild(btn);
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day';
      btn.textContent = String(d);
      const key = `${viewYear}-${viewMonth}-${d}`;
      if (key === todayKey) btn.classList.add('today');
      if (key === selectedKey) btn.classList.add('selected');
      btn.addEventListener('click', () => {
        selectCalendarDate(new Date(viewYear, viewMonth, d));
      });
      calDaysGrid.appendChild(btn);
    }

    // Trailing days to complete grid
    const totalCells = firstDay + daysInMonth;
    const trailing = (7 - (totalCells % 7)) % 7;
    for (let d = 1; d <= trailing; d++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day outside';
      btn.textContent = String(d);
      btn.addEventListener('click', () => {
        const dt = new Date(viewYear, viewMonth + 1, d);
        selectCalendarDate(dt);
      });
      calDaysGrid.appendChild(btn);
    }
  }

  function positionCalendarPopover(anchorEl) {
    const rect = anchorEl.getBoundingClientRect();
    const popWidth = Math.min(312, window.innerWidth - 24);
    const popHeight = 350;

    let left = rect.right - popWidth;
    if (left < 12) left = Math.max(12, rect.left);
    if (left + popWidth > window.innerWidth - 12) {
      left = window.innerWidth - popWidth - 12;
    }

    const spaceBelow = window.innerHeight - rect.bottom;
    let top = spaceBelow >= popHeight + 10 || spaceBelow >= rect.top
      ? rect.bottom + 8
      : rect.top - popHeight - 8;
    top = Math.max(12, Math.min(top, window.innerHeight - popHeight - 12));

    calPopover.style.left = `${left}px`;
    calPopover.style.top = `${top}px`;
  }

  function getExistingDateForTarget(target) {
    if (target === 'dob') {
      return parseDateString(document.getElementById('dobPicker').value);
    }
    if (target === 'admissionGuj') {
      return parseDateString(document.getElementById('admissionDateGuj').value) ||
        parseDateString(document.getElementById('admissionDateEng').value);
    }
    if (target === 'admissionEng') {
      return parseDateString(document.getElementById('admissionDateEng').value) ||
        parseDateString(document.getElementById('admissionDateGuj').value);
    }
    if (target === 'leavingGuj') {
      return parseDateString(document.getElementById('leavingDateGuj').value) ||
        parseDateString(document.getElementById('leavingDateEng').value);
    }
    if (target === 'leavingEng') {
      return parseDateString(document.getElementById('leavingDateEng').value) ||
        parseDateString(document.getElementById('leavingDateGuj').value);
    }
    return null;
  }

  function openCalendarFor(target, anchorEl, triggerBtn) {
    if (state.calendar.activeTarget === target && !calPopover.hidden) {
      closeCalendar();
      return;
    }

    document.querySelectorAll('.calendar-trigger-btn.active').forEach((b) => b.classList.remove('active'));
    if (triggerBtn) triggerBtn.classList.add('active');

    const existing = getExistingDateForTarget(target);
    const fallback = target === 'dob' ? new Date(2012, 0, 1) : new Date();
    const refDate = existing || fallback;

    state.calendar.activeTarget = target;
    state.calendar.anchorEl = anchorEl;
    state.calendar.selectedDate = existing;
    state.calendar.viewYear = refDate.getFullYear();
    state.calendar.viewMonth = refDate.getMonth();

    renderCalendarDays();
    calPopover.hidden = false;
    positionCalendarPopover(anchorEl);
    requestAnimationFrame(() => calPopover.classList.add('visible'));
  }

  function closeCalendar() {
    calPopover.classList.remove('visible');
    document.querySelectorAll('.calendar-trigger-btn.active').forEach((b) => b.classList.remove('active'));
    setTimeout(() => {
      if (!calPopover.classList.contains('visible')) {
        calPopover.hidden = true;
        state.calendar.activeTarget = null;
      }
    }, 180);
  }

  function selectCalendarDate(dateObj) {
    const target = state.calendar.activeTarget;
    if (!target) return;

    if (target === 'dob') {
      applyDobDate(dateObj);
    } else {
      const formattedEng = dateObj
        ? `${String(dateObj.getDate()).padStart(2, '0')}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${dateObj.getFullYear()}`
        : '';
      const formattedGuj = formattedEng ? toGujaratiDigits(formattedEng) : '';

      if (target === 'admissionGuj' || target === 'admissionEng') {
        const gujEl = document.getElementById('admissionDateGuj');
        const engEl = document.getElementById('admissionDateEng');
        if (!dateObj) {
          if (target === 'admissionGuj') gujEl.value = '';
          else engEl.value = '';
        } else if (target === 'admissionGuj') {
          gujEl.value = formattedGuj;
          if (!engEl.value.trim()) engEl.value = formattedEng;
        } else {
          engEl.value = formattedEng;
          if (!gujEl.value.trim()) gujEl.value = formattedGuj;
        }
      } else if (target === 'leavingGuj' || target === 'leavingEng') {
        const gujEl = document.getElementById('leavingDateGuj');
        const engEl = document.getElementById('leavingDateEng');
        if (!dateObj) {
          if (target === 'leavingGuj') gujEl.value = '';
          else engEl.value = '';
        } else if (target === 'leavingGuj') {
          gujEl.value = formattedGuj;
          if (!engEl.value.trim()) engEl.value = formattedEng;
        } else {
          engEl.value = formattedEng;
          if (!gujEl.value.trim()) gujEl.value = formattedGuj;
        }
      }
      updateSectionIndicators();
      updateOverallProgress();
    }

    closeCalendar();
  }

  function initCustomCalendar() {
    populateCalendarSelectors();

    document.querySelectorAll('.calendar-trigger-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const target = btn.dataset.calendarTarget;
        const wrap = btn.closest('.custom-date-wrap');
        const anchor = wrap.querySelector('.form-input');
        openCalendarFor(target, anchor, btn);
      });
    });

    calPrevMonth.addEventListener('click', () => {
      if (state.calendar.viewMonth === 0) {
        if (state.calendar.viewYear > 1901) {
          state.calendar.viewYear--;
          state.calendar.viewMonth = 11;
        }
      } else {
        state.calendar.viewMonth--;
      }
      renderCalendarDays();
    });

    calNextMonth.addEventListener('click', () => {
      if (state.calendar.viewMonth === 11) {
        if (state.calendar.viewYear < 2100) {
          state.calendar.viewYear++;
          state.calendar.viewMonth = 0;
        }
      } else {
        state.calendar.viewMonth++;
      }
      renderCalendarDays();
    });

    calMonthSelect.addEventListener('change', () => {
      state.calendar.viewMonth = parseInt(calMonthSelect.value, 10);
      renderCalendarDays();
    });

    calYearSelect.addEventListener('change', () => {
      state.calendar.viewYear = parseInt(calYearSelect.value, 10);
      renderCalendarDays();
    });

    calTodayBtn.addEventListener('click', () => {
      selectCalendarDate(new Date());
    });

    calClearBtn.addEventListener('click', () => {
      selectCalendarDate(null);
    });

    document.addEventListener('click', (e) => {
      if (!calPopover.hidden && !calPopover.contains(e.target) && !e.target.closest('.custom-date-wrap')) {
        closeCalendar();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !calPopover.hidden) {
        closeCalendar();
      }
    });

    window.addEventListener('resize', () => {
      if (!calPopover.hidden && state.calendar.anchorEl) {
        positionCalendarPopover(state.calendar.anchorEl);
      }
    });
  }

  /* ---------------- Standard & Varg Dropdowns + Combined Display ---------------- */
  function initStandardVargGroup(prefix) {
    const stdSelect = document.getElementById(`${prefix}StdSelect`);
    const vargSelect = document.getElementById(`${prefix}VargSelect`);
    const stdOtherWrap = document.getElementById(`${prefix}StdOtherWrap`);
    const vargOtherWrap = document.getElementById(`${prefix}VargOtherWrap`);
    const stdOtherInput = document.getElementById(`${prefix}StdOther`);
    const vargOtherInput = document.getElementById(`${prefix}VargOther`);
    const combinedGujHidden = document.getElementById(`${prefix}StdGuj`);
    const combinedEngInput = document.getElementById(`${prefix}StdEng`);
    const badge = document.getElementById(`${prefix}CombinedBadge`);

    const updateCombined = () => {
      const stdVal = stdSelect.value;
      const vargVal = vargSelect.value;

      // Show/hide conditional Other textboxes independently
      const isStdOther = stdVal === OTHER_VALUE;
      const isVargOther = vargVal === OTHER_VALUE;

      if (stdOtherWrap.hidden === isStdOther) {
        stdOtherWrap.hidden = !isStdOther;
        if (isStdOther) stdOtherInput.focus();
      }
      if (vargOtherWrap.hidden === isVargOther) {
        vargOtherWrap.hidden = !isVargOther;
        if (isVargOther) vargOtherInput.focus();
      }

      // Build Gujarati parts
      let gujStdPart = '';
      let engStdPart = '';
      if (isStdOther) {
        const customStd = stdOtherInput.value.trim();
        gujStdPart = customStd;
        engStdPart = customStd;
      } else if (stdVal) {
        gujStdPart = stdVal;
        engStdPart = STD_ENG_MAP[stdVal] || stdVal;
      }

      let gujVargPart = '';
      let engVargPart = '';
      if (isVargOther) {
        const customVarg = vargOtherInput.value.trim();
        gujVargPart = customVarg;
        engVargPart = customVarg;
      } else if (vargVal && VARG_MAP[vargVal]) {
        gujVargPart = VARG_MAP[vargVal].guj;
        engVargPart = VARG_MAP[vargVal].eng;
      }

      const combinedGuj = [gujStdPart, gujVargPart].filter(Boolean).join(' - ');
      const combinedEng = [engStdPart, engVargPart].filter(Boolean).join(' - ');

      combinedGujHidden.value = combinedGuj;
      if (combinedGuj) {
        badge.textContent = combinedGuj;
        badge.hidden = false;
      } else {
        badge.textContent = '';
        badge.hidden = true;
      }

      if (!state.manualStdEng[prefix]) {
        combinedEngInput.value = combinedEng;
      }

      updateSectionIndicators();
      updateOverallProgress();
    };

    stdSelect.addEventListener('change', updateCombined);
    vargSelect.addEventListener('change', updateCombined);
    stdOtherInput.addEventListener('input', updateCombined);
    vargOtherInput.addEventListener('input', updateCombined);

    combinedEngInput.addEventListener('input', () => {
      state.manualStdEng[prefix] = combinedEngInput.value.trim().length > 0;
    });
  }

  /* ---------------- Section 4 & 5: Bilingual Dropdown Sync ---------------- */
  function initBilingualDropdowns() {
    const pairs = [
      {
        a: 'mediumGuj',
        b: 'mediumEng',
        aToB: { 'ગુજરાતી': 'GUJARATI', 'અંગ્રેજી': 'ENGLISH', 'હિન્દી': 'HINDI' },
        bToA: { GUJARATI: 'ગુજરાતી', ENGLISH: 'અંગ્રેજી', HINDI: 'હિન્દી' }
      },
      {
        a: 'progressGuj',
        b: 'progressEng',
        aToB: { 'સારી': 'GOOD', 'મધ્યમ': 'MEDIUM', 'સાધારણ': 'AVARAGE' },
        bToA: { GOOD: 'સારી', MEDIUM: 'મધ્યમ', AVARAGE: 'સાધારણ' }
      },
      {
        a: 'conductGuj',
        b: 'conductEng',
        aToB: { 'સારી': 'GOOD', 'મધ્યમ': 'MEDIUM', 'સાધારણ': 'AVARAGE' },
        bToA: { GOOD: 'સારી', MEDIUM: 'મધ્યમ', AVARAGE: 'સાધારણ' }
      }
    ];

    pairs.forEach(({ a, b, aToB, bToA }) => {
      const elA = document.getElementById(a);
      const elB = document.getElementById(b);
      elA.addEventListener('change', () => {
        if (elA.value in aToB) elB.value = aToB[elA.value];
      });
      elB.addEventListener('change', () => {
        if (elB.value in bToA) elA.value = bToA[elB.value];
      });
    });
  }

  /* ---------------- Leaving Reason Other Option (Independent Guj & Eng) ---------------- */
  function initLeavingReasonOther() {
    const setupIndependentOther = (selectId, wrapId, inputId) => {
      const sel = document.getElementById(selectId);
      const wrap = document.getElementById(wrapId);
      const inp = document.getElementById(inputId);

      const sync = () => {
        const isOther = sel.value === OTHER_VALUE;
        if (wrap.hidden === isOther) {
          wrap.hidden = !isOther;
          if (isOther) inp.focus();
        }
        updateSectionIndicators();
        updateOverallProgress();
      };

      sel.addEventListener('change', sync);
      inp.addEventListener('input', () => {
        updateSectionIndicators();
        updateOverallProgress();
      });
    };

    setupIndependentOther('leavingReasonGuj', 'leavingReasonGujOtherWrap', 'leavingReasonGujOther');
    setupIndependentOther('leavingReasonEng', 'leavingReasonEngOtherWrap', 'leavingReasonEngOther');
  }

  /* ---------------- Format-Only Validation (Except Academic Year) ---------------- */
  function validateFieldFormat(field) {
    if (field.id === 'academicYear') {
      return validateAcademicYear();
    }

    const group = field.closest('.field-group');
    if (!group) return true;

    const feedback = group.querySelector('.field-feedback');
    const val = field.value.trim();

    if (!val) {
      group.classList.remove('is-invalid');
      if (feedback) feedback.textContent = '';
      return true;
    }

    let errorMsg = '';

    if (field.id === 'dobDayEng' || field.id === 'dobDayGuj') {
      const num = parseInt(toEnglishDigits(val), 10);
      if (Number.isNaN(num) || num < 1 || num > 31) {
        errorMsg = 'તારીખ ૧ થી ૩૧ ની વચ્ચે હોવી જોઈએ.';
      }
    } else if (field.id === 'dobMonthEng' || field.id === 'dobMonthGuj') {
      const num = parseInt(toEnglishDigits(val), 10);
      if (Number.isNaN(num) || num < 1 || num > 12) {
        errorMsg = 'માસ ૧ થી ૧૨ ની વચ્ચે હોવો જોઈએ.';
      }
    } else if (field.id === 'dobYearEng' || field.id === 'dobYearGuj') {
      const num = parseInt(toEnglishDigits(val), 10);
      if (Number.isNaN(num) || num < 1901 || num > 2100) {
        errorMsg = 'વર્ષ ૧૯૦૧ થી ૨૧૦૦ ની વચ્ચે હોવું જોઈએ.';
      }
    } else if (field.id === 'aadhaarNumber') {
      const digits = toEnglishDigits(val).replace(/[\s-]/g, '');
      if (!/^\d{12}$/.test(digits)) {
        errorMsg = 'આધાર કાર્ડ નંબર ૧૨ અંકનો હોવો જોઈએ.';
      }
    } else if (field.id === 'penNumber') {
      const digits = toEnglishDigits(val).replace(/\s/g, '');
      if (!/^\d{11}$/.test(digits)) {
        errorMsg = 'પેન નંબર ૧૧ અંકનો હોવો જોઈએ.';
      }
    } else if (field.id === 'apaarId') {
      const digits = toEnglishDigits(val).replace(/\s/g, '');
      if (!/^\d{12}$/.test(digits)) {
        errorMsg = 'અપાર આઈ.ડી. નંબર ૧૨ અંકનો હોવો જોઈએ.';
      }
    }

    if (errorMsg) {
      group.classList.add('is-invalid');
      if (feedback) feedback.textContent = errorMsg;
      return false;
    }

    group.classList.remove('is-invalid');
    if (feedback) feedback.textContent = '';
    return true;
  }

  function validateSectionFormats(sectionNum) {
    const secEl = document.getElementById(`section-${sectionNum}`);
    const fields = Array.from(secEl.querySelectorAll('input, select'));
    let allValid = true;
    let firstInvalid = null;

    fields.forEach((field) => {
      if (!validateFieldFormat(field)) {
        allValid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (!allValid && firstInvalid) {
      if (firstInvalid.id === 'academicYear') {
        ayTrigger.focus();
      } else {
        firstInvalid.focus();
      }
    }
    return allValid;
  }

  function updateSectionIndicators() {
    stepperItems.forEach((item) => {
      const step = Number(item.dataset.step);
      const secEl = document.getElementById(`section-${step}`);
      const fields = Array.from(secEl.querySelectorAll('input[name], select[name]'));
      const hasData = fields.some((f) => f.value.trim() !== '');
      item.classList.toggle('has-data', hasData);
    });
  }

  function updateOverallProgress() {
    const trackableFields = Array.from(
      form.querySelectorAll('input[name]:not([type="hidden"]), select[name], #academicYear, #admissionStdGuj, #leavingStdGuj')
    );
    const filledCount = trackableFields.filter((el) => el.value.trim() !== '').length;
    const pct = Math.round((filledCount / trackableFields.length) * 100);
    progressText.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;
    progressBar.setAttribute('aria-valuenow', String(pct));
  }

  /* ---------------- Navigation (Academic Year Required on Section 1) ---------------- */
  function goToSection(stepNum) {
    if (stepNum < 1 || stepNum > TOTAL_SECTIONS) return;

    // Enforce Academic Year selection before leaving Section 1
    if (state.currentSection === 1 && stepNum > 1 && !validateAcademicYear()) {
      showToast('કૃપા કરીને આગળ વધતા પહેલા શૈક્ષણિક વર્ષ પસંદ કરો.', 'error');
      ayTrigger.focus();
      return;
    }

    const isBackward = stepNum < state.currentSection;
    state.currentSection = stepNum;
    closeAcademicDropdown();
    closeCalendar();

    sections.forEach((sec) => {
      const isTarget = Number(sec.dataset.section) === stepNum;
      sec.hidden = !isTarget;
      sec.classList.remove('active', 'dir-back');
      if (isTarget) {
        if (isBackward) sec.classList.add('dir-back');
        void sec.offsetWidth;
        sec.classList.add('active');
      }
    });

    stepperItems.forEach((item) => {
      const itemStep = Number(item.dataset.step);
      const isActive = itemStep === stepNum;
      item.classList.toggle('active', isActive);
      const btn = item.querySelector('.stepper-btn');
      if (isActive) {
        btn.setAttribute('aria-current', 'step');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    prevBtn.disabled = stepNum === 1;
    nextBtn.hidden = stepNum === TOTAL_SECTIONS;
    reviewBtn.hidden = stepNum !== TOTAL_SECTIONS;
    footerStepIndicator.textContent = `${stepNum} / ${TOTAL_SECTIONS}`;

    updateSectionIndicators();

    const cardTop = form.getBoundingClientRect().top + window.scrollY - 84;
    window.scrollTo({ top: Math.max(0, cardTop), behavior: 'smooth' });
  }

  function setGrFeedback(message) {
    const grInput = document.getElementById('grNumber');
    const feedback = document.getElementById('grNumberFeedback');
    const group = grInput?.closest('.field-group');
    if (!grInput || !group) return;
    if (message) {
      group.classList.add('is-invalid');
      if (feedback) feedback.textContent = message;
    } else {
      group.classList.remove('is-invalid');
      if (feedback) feedback.textContent = '';
    }
  }

  async function validateGrNumber(checkRemote = true) {
    const grInput = document.getElementById('grNumber');
    const gr = grInput ? grInput.value.trim() : '';
    if (!gr) {
      setGrFeedback('કૃપા કરીને વિદ્યાર્થીનો જી.આર. નંબર દાખલ કરો (GR Number is required).');
      return false;
    }
    if (checkRemote && gr !== state.editOriginalGr) {
      if (!window.GRAuth?.getSession()) {
        const authed = await ensureAuthenticated();
        if (!authed) {
          setGrFeedback('GR નંબર ચકાસવા માટે સ્ટાફ લૉગિન જરૂરી છે.');
          return false;
        }
      }
      try {
        const res = await window.GRAuth.authFetch(`/api/students/check/${encodeURIComponent(gr)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.exists) {
            setGrFeedback(
              `GR Number ${gr} already exists for student ${data.studentName}. Please enter a different GR Number.`
            );
            return false;
          }
        }
      } catch (err) {
        console.warn('GR check skipped (offline?):', err);
      }
    }
    setGrFeedback('');
    return true;
  }

  function initNavigation() {
    prevBtn.addEventListener('click', () => {
      goToSection(state.currentSection - 1);
    });

    async function handleSectionAdvance(targetSection) {
      if (state.currentSection === 2 && targetSection > 2) {
        const grOk = await validateGrNumber(true);
        if (!grOk) {
          const msg = document.getElementById('grNumberFeedback')?.textContent || 'GR Number તપાસો.';
          document.getElementById('grNumber')?.focus();
          showToast(msg, 'error');
          return;
        }
      }
      goToSection(targetSection);
    }

    nextBtn.addEventListener('click', () => {
      handleSectionAdvance(state.currentSection + 1);
    });

    stepperItems.forEach((item) => {
      item.querySelector('.stepper-btn').addEventListener('click', () => {
        handleSectionAdvance(Number(item.dataset.step));
      });
    });
  }

  /* ---------------- Review, Reset & Submit ---------------- */
  function getResolvedLeavingReason(selectId, otherInputId) {
    const sel = document.getElementById(selectId);
    const inp = document.getElementById(otherInputId);
    if (!sel) return '';
    return sel.value === OTHER_VALUE ? inp.value.trim() : sel.value.trim();
  }

  function collectFormData() {
    const data = {};
    const fields = form.querySelectorAll('input[name], select[name]');
    fields.forEach((field) => {
      if (field.name === 'dobPickerDisplay') return;
      data[field.name] = field.value.trim();
    });
    data.leavingReasonGuj = getResolvedLeavingReason('leavingReasonGuj', 'leavingReasonGujOther');
    data.leavingReasonEng = getResolvedLeavingReason('leavingReasonEng', 'leavingReasonEngOther');
    return data;
  }

  function buildReviewModal() {
    reviewModalBody.innerHTML = '';

    sections.forEach((sec) => {
      const secNum = Number(sec.dataset.section);
      const heading = sec.querySelector('.section-title').textContent.trim();

      const block = document.createElement('div');
      block.className = 'review-section-block';

      const titleBar = document.createElement('div');
      titleBar.className = 'review-section-title';
      titleBar.innerHTML = `<span>${heading}</span>`;
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'review-edit-link';
      editBtn.textContent = 'સુધારો';
      editBtn.addEventListener('click', () => {
        closeModal(reviewModal);
        goToSection(secNum);
      });
      titleBar.appendChild(editBtn);
      block.appendChild(titleBar);

      const grid = document.createElement('div');
      grid.className = 'review-grid';

      const groups = sec.querySelectorAll('.field-group');
      groups.forEach((group) => {
        const labelEl = group.querySelector('.field-label:not(.sub-label)');
        if (!labelEl) return;

        const combinedHidden = group.querySelector('#admissionStdGuj, #leavingStdGuj');
        const inputEl = combinedHidden || group.querySelector('input[name], select[name]');
        if (!inputEl || inputEl.name === 'dobPickerDisplay') return;

        const labelClone = labelEl.cloneNode(true);
        labelClone.querySelectorAll('.auto-badge').forEach((b) => b.remove());
        const labelText = labelClone.textContent.trim();

        let valText = inputEl.value.trim();
        if (inputEl.id === 'leavingReasonGuj') {
          valText = getResolvedLeavingReason('leavingReasonGuj', 'leavingReasonGujOther');
        } else if (inputEl.id === 'leavingReasonEng') {
          valText = getResolvedLeavingReason('leavingReasonEng', 'leavingReasonEngOther');
        }

        const item = document.createElement('div');
        item.className = 'review-item';

        const lbl = document.createElement('span');
        lbl.className = 'review-label';
        lbl.textContent = labelText;

        const val = document.createElement('span');
        val.className = `review-val ${valText ? '' : 'empty'}`;
        val.textContent = valText || '—';

        item.appendChild(lbl);
        item.appendChild(val);
        grid.appendChild(item);
      });

      block.appendChild(grid);
      reviewModalBody.appendChild(block);
    });
  }

  function resetFormToDefaults() {
    form.reset();
    state.manualFullNameGuj = false;
    state.manualFullNameEng = false;
    state.manualStdEng = { admission: false, leaving: false };

    document.getElementById('lastSchoolGuj').value = 'શ્રી સ્વામીનારાયણ';
    document.getElementById('lastSchoolEng').value = 'SHRI';
    document.getElementById('mediumGuj').value = 'ગુજરાતી';
    document.getElementById('mediumEng').value = 'GUJARATI';
    document.getElementById('progressGuj').value = 'સારી';
    document.getElementById('progressEng').value = 'GOOD';
    document.getElementById('conductGuj').value = 'સારી';
    document.getElementById('conductEng').value = 'GOOD';

    // Reset Standard/Varg & Leaving Reason conditional boxes
    ['admission', 'leaving'].forEach((prefix) => {
      document.getElementById(`${prefix}StdOtherWrap`).hidden = true;
      document.getElementById(`${prefix}VargOtherWrap`).hidden = true;
      document.getElementById(`${prefix}StdGuj`).value = '';
      const badge = document.getElementById(`${prefix}CombinedBadge`);
      badge.textContent = '';
      badge.hidden = true;
    });
    document.getElementById('leavingReasonGujOtherWrap').hidden = true;
    document.getElementById('leavingReasonEngOtherWrap').hidden = true;

    ayHidden.value = '';
    aySearch.value = '';
    aySelectedText.textContent = 'શૈક્ષણિક વર્ષ પસંદ કરો';
    aySelectedText.classList.add('placeholder');
    renderAcademicYearOptions();

    form.querySelectorAll('.field-group').forEach((g) => {
      g.classList.remove('is-invalid');
      const fb = g.querySelector('.field-feedback');
      if (fb) fb.textContent = '';
    });

    updateSectionIndicators();
    updateOverallProgress();
    goToSection(1);
  }

  /* ---------------- Success Celebration & Confetti (Reference: D:\school-claude) ---------------- */
  function runConfetti() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = confettiCanvas.getContext('2d');
    if (!ctx) return;

    const palette = ['#059669', '#10B981', '#34D399', '#5B5BF0', '#F59E0B', '#22D3EE'];
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    confettiCanvas.width = w * dpr;
    confettiCanvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const shapes = ['rect', 'circle', 'ribbon'];
    const particles = [];

    const spawnBurst = (originX, originY, count, angleMin, angleMax, speedMin, speedMax) => {
      for (let i = 0; i < count; i++) {
        const angle = angleMin + Math.random() * (angleMax - angleMin);
        const speed = speedMin + Math.random() * (speedMax - speedMin);
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 5 + Math.random() * 5,
          color: palette[Math.floor(Math.random() * palette.length)],
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.22,
          drag: 0.982,
          gravity: 0.28 + Math.random() * 0.14
        });
      }
    };

    spawnBurst(0, h, 48, -Math.PI * 0.45, -Math.PI * 0.15, 11, 19);
    spawnBurst(w, h, 48, -Math.PI * 0.85, -Math.PI * 0.55, 11, 19);
    spawnBurst(w * 0.5, h * 0.42, 50, 0, Math.PI * 2, 4, 13);

    const startTime = performance.now();
    const duration = 2800;

    const tick = (now) => {
      const elapsed = now - startTime;
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = elapsed > 1800 ? Math.max(0, 1 - (elapsed - 1800) / 1000) : 1;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vRot;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.shape === 'ribbon') {
          ctx.fillRect(-p.size * 0.8, -p.size * 0.22, p.size * 1.6, p.size * 0.44);
        } else {
          ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * 0.72);
        }
        ctx.restore();
      }

      if (elapsed < duration) {
        state.confettiFrameId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, w, h);
        state.confettiFrameId = null;
      }
    };

    if (state.confettiFrameId) cancelAnimationFrame(state.confettiFrameId);
    state.confettiFrameId = requestAnimationFrame(tick);
  }

  function showSuccessCelebration(record) {
    const headline = document.getElementById('successHeadline');
    const summaryRows = document.getElementById('successSummaryRows');

    const words = 'માહિતી સફળતાપૂર્વક સાચવાઈ ગઈ!'.split(' ');
    headline.innerHTML = words
      .map((w, idx) => `<span class="word" style="animation-delay:${260 + idx * 65}ms">${w}</span>`)
      .join(' ');

    const rows = [
      { label: 'શૈક્ષણિક વર્ષ', value: record.academicYear || '—' },
      { label: 'જી.આર. નંબર', value: record.grNumber || '—' },
      { label: 'વિદ્યાર્થીનું નામ', value: record.fullNameGuj || record.fullNameEng || '—' }
    ];
    if (record.admissionStdGuj || record.admissionStdEng) {
      rows.push({
        label: 'પ્રવેશ ધોરણ',
        value: [record.admissionStdGuj, record.admissionStdEng].filter(Boolean).join(' · ')
      });
    }
    if (record.leavingStdGuj || record.leavingStdEng) {
      rows.push({
        label: 'છોડતી વખતે ધોરણ',
        value: [record.leavingStdGuj, record.leavingStdEng].filter(Boolean).join(' · ')
      });
    }
    if (record.leavingReasonGuj || record.leavingReasonEng) {
      rows.push({
        label: 'શાળા છોડવાનું કારણ',
        value: [record.leavingReasonGuj, record.leavingReasonEng].filter(Boolean).join(' · ')
      });
    }

    summaryRows.innerHTML = rows
      .map((r) => `<div class="summary-row"><span>${r.label}</span><strong>${r.value}</strong></div>`)
      .join('');

    document.body.style.overflow = 'hidden';
    successOverlay.classList.add('is-visible');
    successOverlay.setAttribute('aria-hidden', 'false');

    if (navigator.vibrate) {
      try { navigator.vibrate([20, 40, 20]); } catch (_) {}
    }
    requestAnimationFrame(runConfetti);
  }

  function closeSuccessCelebration() {
    successOverlay.classList.remove('is-visible');
    successOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (state.confettiFrameId) {
      cancelAnimationFrame(state.confettiFrameId);
      state.confettiFrameId = null;
    }
  }

  function persistRecord(record) {
    const storageKey = 'gr_student_records';
    const existingRaw = localStorage.getItem(storageKey);
    const existing = existingRaw ? JSON.parse(existingRaw) : [];
    if (!Array.isArray(existing)) {
      throw new Error('Invalid local storage structure');
    }
    const savedEntry = {
      id: Date.now(),
      savedAt: new Date().toISOString(),
      ...record
    };
    existing.push(savedEntry);
    localStorage.setItem(storageKey, JSON.stringify(existing));
    return savedEntry;
  }

  function initModalsAndSubmission() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modal = document.getElementById(btn.dataset.closeModal);
        if (modal) closeModal(modal);
      });
    });

    [reviewModal, resetModal].forEach((modal) => {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
      });
    });

    document.getElementById('resetTriggerBtn').addEventListener('click', () => {
      openModal(resetModal);
    });

    document.getElementById('confirmResetBtn').addEventListener('click', () => {
      resetFormToDefaults();
      closeModal(resetModal);
      showToast('ફોર્મ રીસેટ થઈ ગયું છે.', 'success');
    });

    const grInputEl = document.getElementById('grNumber');
    if (grInputEl) {
      grInputEl.addEventListener('blur', () => {
        if (grInputEl.value.trim()) validateGrNumber(Boolean(window.GRAuth?.getSession()));
      });
      grInputEl.addEventListener('input', () => {
        if (grInputEl.closest('.field-group')?.classList.contains('is-invalid')) {
          setGrFeedback('');
        }
      });
    }

    reviewBtn.addEventListener('click', async () => {
      if (!validateAcademicYear()) {
        goToSection(1);
        ayTrigger.focus();
        showToast('કૃપા કરીને શૈક્ષણિક વર્ષ પસંદ કરો.', 'error');
        return;
      }

      const grOk = await validateGrNumber(true);
      if (!grOk) {
        goToSection(2);
        grInputEl?.focus();
        const msg = document.getElementById('grNumberFeedback')?.textContent || 'GR Number તપાસો.';
        showToast(msg, 'error');
        return;
      }

      for (let s = 1; s <= TOTAL_SECTIONS; s++) {
        if (!validateSectionFormats(s)) {
          goToSection(s);
          validateSectionFormats(s);
          showToast(`વિભાગ ${s} માં દાખલ કરેલ વિગતનું સ્વરૂપ તપાસો.`, 'error');
          return;
        }
      }
      buildReviewModal();
      openModal(reviewModal);
    });

    async function saveRecordToCloud(record) {
      const isEdit = Boolean(state.editOriginalGr);
      const path = isEdit
        ? `/api/students/${encodeURIComponent(state.editOriginalGr)}`
        : '/api/students';
      const response = await window.GRAuth.authFetch(path, {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record)
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const err = new Error(data.error || `Cloud API error: ${response.status}`);
        err.code = data.code;
        err.status = response.status;
        throw err;
      }
      return data.student || record;
    }

    const confirmSubmitBtn = document.getElementById('confirmSubmitBtn');
    confirmSubmitBtn.addEventListener('click', async () => {
      if (state.isSaving) return;

      const authed = await ensureAuthenticated();
      if (!authed) return;

      state.isSaving = true;
      confirmSubmitBtn.disabled = true;
      confirmSubmitBtn.classList.add('is-loading');

      try {
        const record = collectFormData();
        const cloudRecord = await saveRecordToCloud(record);
        const savedRecord = persistRecord(cloudRecord);
        state.lastSubmittedRecord = savedRecord;

        if (state.editOriginalGr) {
          state.editOriginalGr = cloudRecord.grNumber;
          const editLbl = document.getElementById('editModeLabel');
          if (editLbl) editLbl.textContent = `GR નંબર: ${cloudRecord.grNumber}`;
        }

        closeModal(reviewModal);
        showSuccessCelebration(savedRecord);
        showToast(
          state.editOriginalGr
            ? 'વિદ્યાર્થીની માહિતી સફળતાપૂર્વક અપડેટ થઈ ગઈ છે.'
            : 'માહિતી ક્લાઉડ ડેટાબેઝ (Cloudflare D1) માં સાચવાઈ ગઈ છે.',
          'success'
        );
      } catch (err) {
        if (err.code === 'DUPLICATE_GR' || err.status === 409) {
          closeModal(reviewModal);
          goToSection(2);
          setGrFeedback(err.message);
          grInputEl?.focus();
          showToast(err.message, 'error');
        } else {
          showToast(err.message || 'માહિતી સાચવવામાં ભૂલ આવી. કૃપા કરીને ફરી પ્રયાસ કરો.', 'error');
        }
      } finally {
        state.isSaving = false;
        confirmSubmitBtn.disabled = false;
        confirmSubmitBtn.classList.remove('is-loading');
      }
    });

    document.getElementById('downloadJsonBtn').addEventListener('click', () => {
      if (!state.lastSubmittedRecord) return;
      const blob = new Blob([JSON.stringify(state.lastSubmittedRecord, null, 2)], {
        type: 'application/json;charset=utf-8'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `GR_${state.lastSubmittedRecord.grNumber || 'student'}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById('reviewSavedBtn').addEventListener('click', () => {
      closeSuccessCelebration();
      buildReviewModal();
      openModal(reviewModal);
    });

    document.getElementById('newEntryBtn').addEventListener('click', () => {
      closeSuccessCelebration();
      state.editOriginalGr = null;
      const banner = document.getElementById('editModeBanner');
      if (banner) banner.hidden = true;
      if (window.location.search.includes('edit=')) {
        window.history.replaceState(null, '', 'index.html');
      }
      resetFormToDefaults();
    });
  }

  /* ---------------- Real-time Format Validation Listeners ---------------- */
  function initRealTimeListeners() {
    form.querySelectorAll('input:not([type="hidden"]), select').forEach((field) => {
      field.addEventListener('input', () => {
        if (field.closest('.field-group')?.classList.contains('is-invalid')) {
          validateFieldFormat(field);
        }
        updateSectionIndicators();
        updateOverallProgress();
      });

      field.addEventListener('blur', () => {
        validateFieldFormat(field);
        updateSectionIndicators();
      });

      field.addEventListener('change', () => {
        validateFieldFormat(field);
        updateSectionIndicators();
        updateOverallProgress();
      });
    });
  }

  /* ---------------- Staff Authentication Modal & Header Control ---------------- */
  let pendingAuthResolve = null;

  function updateAuthStatusBtn() {
    const btn = document.getElementById('authStatusBtn');
    if (!btn) return;
    const isSignedIn = Boolean(window.GRAuth?.getSession());
    btn.textContent = isSignedIn ? '🔓 લૉગ આઉટ (Sign Out)' : '🔐 લૉગિન (Sign In)';
  }

  function ensureAuthenticated() {
    if (window.GRAuth?.getSession()) {
      return Promise.resolve(true);
    }
    const modal = document.getElementById('staffLoginModal');
    const input = document.getElementById('staffPasscodeInput');
    const feedback = document.getElementById('staffLoginFeedback');
    if (!modal) return Promise.resolve(false);

    if (feedback) feedback.textContent = '';
    if (input) input.value = '';
    openModal(modal);
    setTimeout(() => input?.focus(), 60);

    return new Promise((resolve) => {
      pendingAuthResolve = resolve;
    });
  }

  function initAuthControls() {
    const modal = document.getElementById('staffLoginModal');
    const loginForm = document.getElementById('staffLoginForm');
    const input = document.getElementById('staffPasscodeInput');
    const feedback = document.getElementById('staffLoginFeedback');
    const submitBtn = document.getElementById('staffLoginSubmitBtn');
    const authBtn = document.getElementById('authStatusBtn');
    const bannerSaveBtn = document.getElementById('bannerSaveBtn');

    updateAuthStatusBtn();

    if (bannerSaveBtn) {
      bannerSaveBtn.addEventListener('click', () => {
        reviewBtn?.click();
      });
    }

    if (authBtn) {
      authBtn.addEventListener('click', async () => {
        if (window.GRAuth?.getSession()) {
          await window.GRAuth.logout();
          updateAuthStatusBtn();
          showToast('તમે સફળતાપૂર્વક લૉગ આઉટ થઈ ગયા છો.', 'success');
        } else {
          await ensureAuthenticated();
        }
      });
    }

    if (modal) {
      modal.querySelectorAll('[data-close-modal="staffLoginModal"]').forEach((el) => {
        el.addEventListener('click', () => {
          if (pendingAuthResolve) {
            pendingAuthResolve(false);
            pendingAuthResolve = null;
          }
        });
      });
    }

    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const passcode = input?.value || '';
        if (!passcode) {
          if (feedback) feedback.textContent = 'કૃપા કરીને સ્ટાફ પાસકોડ દાખલ કરો.';
          return;
        }
        if (submitBtn) submitBtn.disabled = true;
        if (feedback) feedback.textContent = '';

        const res = await window.GRAuth.login(passcode);
        if (submitBtn) submitBtn.disabled = false;

        if (!res.ok) {
          if (feedback) feedback.textContent = res.error || 'અમાન્ય પાસકોડ.';
          return;
        }

        updateAuthStatusBtn();
        closeModal(modal);
        showToast('સ્ટાફ પ્રમાણીકરણ સફળ થયું.', 'success');
        if (pendingAuthResolve) {
          pendingAuthResolve(true);
          pendingAuthResolve = null;
        }
      });
    }
  }

  /* ---------------- Edit Mode Loader (?edit=GR_NUMBER) ---------------- */
  function populateFormForEdit(student) {
    state.editOriginalGr = student.grNumber;
    const banner = document.getElementById('editModeBanner');
    const label = document.getElementById('editModeLabel');
    if (banner && label) {
      label.textContent = `GR નંબર: ${student.grNumber}${student.fullNameGuj ? ' · ' + student.fullNameGuj : ''}`;
      banner.hidden = false;
    }

    if (student.academicYear) {
      selectAcademicYear(student.academicYear);
    }

    state.manualFullNameGuj = true;
    state.manualFullNameEng = true;
    state.manualStdEng.admission = Boolean(student.admissionStdEng);
    state.manualStdEng.leaving = Boolean(student.leavingStdEng);

    const fields = form.querySelectorAll('input[name], select[name]');
    fields.forEach((field) => {
      if (field.name === 'dobPickerDisplay' || field.name === 'academicYear') return;
      if (Object.prototype.hasOwnProperty.call(student, field.name)) {
        field.value = student[field.name] ?? '';
      }
    });

    [
      'admissionStdSelect',
      'admissionVargSelect',
      'leavingStdSelect',
      'leavingVargSelect',
      'leavingReasonGuj',
      'leavingReasonEng'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.dispatchEvent(new Event('change', { bubbles: true }));
    });

    if (student.admissionStdEng) {
      const el = document.getElementById('admissionStdEng');
      if (el) el.value = student.admissionStdEng;
    }
    if (student.leavingStdEng) {
      const el = document.getElementById('leavingStdEng');
      if (el) el.value = student.leavingStdEng;
    }

    if (student.dobDayEng && student.dobMonthEng && student.dobYearEng) {
      const y = String(student.dobYearEng).padStart(4, '0');
      const m = String(student.dobMonthEng).padStart(2, '0');
      const d = String(student.dobDayEng).padStart(2, '0');
      const picker = document.getElementById('dobPicker');
      if (picker) picker.value = `${d}/${m}/${y}`;
    }

    updateSectionIndicators();
    updateOverallProgress();
  }

  async function initEditModeFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const editGr = params.get('edit');
    if (!editGr) return;

    const authed = await ensureAuthenticated();
    if (!authed) {
      showToast('રેકોર્ડ સંપાદિત કરવા માટે સ્ટાફ લૉગિન જરૂરી છે.', 'error');
      return;
    }

    try {
      const res = await window.GRAuth.authFetch(`/api/students/${encodeURIComponent(editGr)}`);
      if (!res.ok) throw new Error('વિદ્યાર્થીનો રેકોર્ડ મળ્યો નથી અથવા લૉગિન સમાપ્ત થયું છે.');
      const data = await res.json();
      if (data.student) {
        populateFormForEdit(data.student);
        if (reviewBtn) {
          reviewBtn.innerHTML = 'ચકાસો અને ફેરફાર સાચવો (Save Changes) <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>';
        }
        showToast(`GR નંબર ${data.student.grNumber} સંપાદન માટે લોડ થયો છે.`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'રેકોર્ડ લોડ કરવામાં ભૂલ આવી.', 'error');
    }
  }

  /* ---------------- Bootstrap ---------------- */
  function init() {
    initAcademicYearDropdown();
    initFullNameSync();
    initDobSync();
    initCustomCalendar();
    initStandardVargGroup('admission');
    initStandardVargGroup('leaving');
    initBilingualDropdowns();
    initLeavingReasonOther();
    initRealTimeListeners();
    initNavigation();
    initModalsAndSubmission();
    initAuthControls();
    updateSectionIndicators();
    updateOverallProgress();
    initEditModeFromUrl();
  }

  init();
})();
