(() => {
  'use strict';

  const GUJ_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];
  const TOTAL_SECTIONS = 6;

  const state = {
    currentSection: 1,
    academicYears: [],
    highlightedIndex: -1,
    manualFullNameGuj: false,
    manualFullNameEng: false,
    lastSubmittedRecord: null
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
  const ayPanel = document.getElementById('academicYearPanel');
  const aySearch = document.getElementById('academicYearSearch');
  const ayOptionsList = document.getElementById('academicYearOptions');

  // Modals & Toasts
  const reviewModal = document.getElementById('reviewModal');
  const reviewModalBody = document.getElementById('reviewModalBody');
  const resetModal = document.getElementById('resetModal');
  const successModal = document.getElementById('successModal');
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
    }, 3200);
  }

  function openModal(modal) {
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(modal) {
    modal.hidden = true;
    if (![reviewModal, resetModal, successModal].some((m) => !m.hidden)) {
      document.body.style.overflow = '';
    }
  }

  /* ---------------- Section 1: Academic Year Generator & Searchable Dropdown ---------------- */
  function generateAcademicYears() {
    const now = new Date();
    // Academic year in Gujarat schools starts in June (month index 5)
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
    validateField(ayHidden);
    updateSectionCompletion();
    updateOverallProgress();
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

  function initDobSync() {
    const dobPicker = document.getElementById('dobPicker');
    const dayGuj = document.getElementById('dobDayGuj');
    const dayEng = document.getElementById('dobDayEng');
    const monthGuj = document.getElementById('dobMonthGuj');
    const monthEng = document.getElementById('dobMonthEng');
    const yearGuj = document.getElementById('dobYearGuj');
    const yearEng = document.getElementById('dobYearEng');

    dobPicker.addEventListener('change', () => {
      if (!dobPicker.value) return;
      const [yStr, mStr, dStr] = dobPicker.value.split('-');
      const y = parseInt(yStr, 10);
      const m = parseInt(mStr, 10);
      const d = parseInt(dStr, 10);

      dayEng.value = d;
      monthEng.value = m;
      yearEng.value = y;
      dayGuj.value = toGujaratiDigits(d);
      monthGuj.value = toGujaratiDigits(m);
      yearGuj.value = toGujaratiDigits(y);

      computeDobOutputs();
      [dayGuj, dayEng, monthGuj, monthEng, yearGuj, yearEng].forEach(validateField);
      updateSectionCompletion();
      updateOverallProgress();
    });

    const syncFromEng = () => {
      const d = parseInt(dayEng.value, 10);
      const m = parseInt(monthEng.value, 10);
      const y = parseInt(yearEng.value, 10);

      dayGuj.value = dayEng.value ? toGujaratiDigits(dayEng.value) : '';
      monthGuj.value = monthEng.value ? toGujaratiDigits(monthEng.value) : '';
      yearGuj.value = yearEng.value ? toGujaratiDigits(yearEng.value) : '';

      if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1901 && y <= 2100) {
        dobPicker.value = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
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
        dobPicker.value = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }
      computeDobOutputs();
    };

    [dayEng, monthEng, yearEng].forEach((el) => el.addEventListener('input', syncFromEng));
    [dayGuj, monthGuj, yearGuj].forEach((el) => el.addEventListener('input', syncFromGuj));
  }

  /* ---------------- Section 4 & 5: Date Pickers & Bilingual Dropdown Sync ---------------- */
  function initDatePickersAndDropdowns() {
    const bindDateCombo = (pickerId, gujInputId, engInputId, syncBoth) => {
      const picker = document.getElementById(pickerId);
      const gujInput = document.getElementById(gujInputId);
      const engInput = document.getElementById(engInputId);
      picker.addEventListener('change', () => {
        if (!picker.value) return;
        const [y, m, d] = picker.value.split('-');
        const formattedEng = `${d}-${m}-${y}`;
        const formattedGuj = toGujaratiDigits(formattedEng);
        if (syncBoth === 'guj') {
          gujInput.value = formattedGuj;
          if (!engInput.value) engInput.value = formattedEng;
        } else {
          engInput.value = formattedEng;
          if (!gujInput.value) gujInput.value = formattedGuj;
        }
        validateField(gujInput);
        validateField(engInput);
        updateSectionCompletion();
        updateOverallProgress();
      });
    };

    bindDateCombo('admissionDatePicker', 'admissionDateGuj', 'admissionDateEng', 'guj');
    bindDateCombo('admissionDateEngPicker', 'admissionDateGuj', 'admissionDateEng', 'eng');
    bindDateCombo('leavingDatePicker', 'leavingDateGuj', 'leavingDateEng', 'guj');
    bindDateCombo('leavingDateEngPicker', 'leavingDateGuj', 'leavingDateEng', 'eng');

    // Bilingual paired select sync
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
      },
      {
        a: 'leavingReasonGuj',
        b: 'leavingReasonEng',
        aToB: {
          '': '',
          'અન્યત્ર જવાથી': 'TO GO ELSE WHERE',
          'અભ્યાસ છોડી દેવાથી': 'LEFT FROM EDUCATION',
          'અવસાન થવાથી': 'DUE TO DEAD'
        },
        bToA: {
          '': '',
          'TO GO ELSE WHERE': 'અન્યત્ર જવાથી',
          'LEFT FROM EDUCATION': 'અભ્યાસ છોડી દેવાથી',
          'DUE TO DEAD': 'અવસાન થવાથી'
        }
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

  /* ---------------- Validation Engine ---------------- */
  function validateField(field) {
    const group = field.closest('.field-group');
    if (!group) return true;

    const feedback = group.querySelector('.field-feedback');
    const val = field.value.trim();
    let errorMsg = '';

    if (field.hasAttribute('required') && !val) {
      errorMsg = 'આ વિગત ભરવી ફરજિયાત છે.';
    } else if (val) {
      // Specific field rules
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
          errorMsg = 'આધાર કાર્ડ નંબર બરાબર ૧૨ અંકનો હોવો જોઈએ.';
        }
      } else if (field.id === 'penNumber') {
        const digits = toEnglishDigits(val).replace(/\s/g, '');
        if (!/^\d{11}$/.test(digits)) {
          errorMsg = 'પેન નંબર (PEN) ૧૧ અંકનો હોવો જોઈએ.';
        }
      } else if (field.id === 'apaarId') {
        const digits = toEnglishDigits(val).replace(/\s/g, '');
        if (!/^\d{12}$/.test(digits)) {
          errorMsg = 'અપાર આઈ.ડી. નંબર ૧૨ અંકનો હોવો જોઈએ.';
        }
      }
    }

    if (errorMsg) {
      group.classList.add('is-invalid');
      group.classList.remove('is-valid');
      if (feedback) feedback.textContent = errorMsg;
      return false;
    }

    group.classList.remove('is-invalid');
    if (val) {
      group.classList.add('is-valid');
    } else {
      group.classList.remove('is-valid');
    }
    if (feedback) feedback.textContent = '';
    return true;
  }

  function validateSection(sectionNum, focusFirstInvalid = true) {
    const secEl = document.getElementById(`section-${sectionNum}`);
    const fields = Array.from(secEl.querySelectorAll('input, select')).filter(
      (el) => el.type !== 'date' || el.hasAttribute('required')
    );
    let allValid = true;
    let firstInvalid = null;

    fields.forEach((field) => {
      const ok = validateField(field);
      if (!ok) {
        allValid = false;
        if (!firstInvalid) firstInvalid = field;
      }
    });

    if (!allValid && focusFirstInvalid && firstInvalid) {
      if (firstInvalid.id === 'academicYear') {
        ayTrigger.focus();
      } else {
        firstInvalid.focus();
      }
    }
    return allValid;
  }

  function isSectionComplete(sectionNum) {
    const secEl = document.getElementById(`section-${sectionNum}`);
    const requiredFields = Array.from(secEl.querySelectorAll('[required]'));
    if (requiredFields.length === 0) return false;
    return requiredFields.every((field) => {
      const val = field.value.trim();
      if (!val) return false;
      return !field.closest('.field-group')?.classList.contains('is-invalid');
    });
  }

  function updateSectionCompletion() {
    stepperItems.forEach((item) => {
      const step = Number(item.dataset.step);
      item.classList.toggle('completed', isSectionComplete(step));
    });
  }

  function updateOverallProgress() {
    const trackableFields = Array.from(
      form.querySelectorAll('input[name]:not([type="date"]), select[name]')
    );
    const filledCount = trackableFields.filter((el) => el.value.trim() !== '').length;
    const pct = Math.round((filledCount / trackableFields.length) * 100);
    progressText.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;
    progressBar.setAttribute('aria-valuenow', String(pct));
  }

  /* ---------------- Navigation ---------------- */
  function goToSection(stepNum) {
    if (stepNum < 1 || stepNum > TOTAL_SECTIONS) return;
    state.currentSection = stepNum;

    sections.forEach((sec) => {
      const isTarget = Number(sec.dataset.section) === stepNum;
      sec.hidden = !isTarget;
      sec.classList.toggle('active', isTarget);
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
    footerStepIndicator.textContent = `વિભાગ ${stepNum} / ${TOTAL_SECTIONS}`;

    updateSectionCompletion();

    // Smooth scroll to top of form
    const cardTop = form.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top: Math.max(0, cardTop), behavior: 'smooth' });
  }

  function initNavigation() {
    prevBtn.addEventListener('click', () => {
      goToSection(state.currentSection - 1);
    });

    nextBtn.addEventListener('click', () => {
      if (!validateSection(state.currentSection, true)) {
        showToast('કૃપા કરીને આ વિભાગની ફરજિયાત વિગતો પૂર્ણ કરો.', 'error');
        return;
      }
      goToSection(state.currentSection + 1);
    });

    stepperItems.forEach((item) => {
      item.querySelector('.stepper-btn').addEventListener('click', () => {
        const target = Number(item.dataset.step);
        if (target > state.currentSection && !validateSection(state.currentSection, true)) {
          showToast('આગળ વધતા પહેલા વર્તમાન વિભાગની ફરજિયાત વિગતો ભરો.', 'error');
          return;
        }
        goToSection(target);
      });
    });
  }

  /* ---------------- Review, Reset & Submit ---------------- */
  function collectFormData() {
    const data = {};
    const fields = form.querySelectorAll('input[name]:not([type="date"]), select[name]');
    fields.forEach((field) => {
      data[field.name] = field.value.trim();
    });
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
        const labelEl = group.querySelector('.field-label');
        const inputEl = group.querySelector('input[name], select[name]');
        if (!labelEl || !inputEl) return;

        // Clean label text without auto-badge
        const labelClone = labelEl.cloneNode(true);
        labelClone.querySelectorAll('.auto-badge').forEach((b) => b.remove());
        const labelText = labelClone.textContent.trim();
        const valText = inputEl.value.trim();

        const item = document.createElement('div');
        item.className = 'review-item';

        const lbl = document.createElement('span');
        lbl.className = 'review-label';
        lbl.textContent = labelText;

        const val = document.createElement('span');
        val.className = `review-val ${valText ? '' : 'empty'}`;
        val.textContent = valText || 'ભરેલ નથી';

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

    // Restore Excel FormDefaults
    document.getElementById('lastSchoolGuj').value = 'શ્રી સ્વામીનારાયણ';
    document.getElementById('lastSchoolEng').value = 'SHRI';
    document.getElementById('mediumGuj').value = 'ગુજરાતી';
    document.getElementById('mediumEng').value = 'GUJARATI';
    document.getElementById('progressGuj').value = 'સારી';
    document.getElementById('progressEng').value = 'GOOD';
    document.getElementById('conductGuj').value = 'સારી';
    document.getElementById('conductEng').value = 'GOOD';

    // Reset Academic Year UI
    ayHidden.value = '';
    aySearch.value = '';
    aySelectedText.textContent = 'શૈક્ષણિક વર્ષ પસંદ કરો (દા.ત. 2026–2027)';
    aySelectedText.classList.add('placeholder');
    renderAcademicYearOptions();

    // Clear validation states
    form.querySelectorAll('.field-group').forEach((g) => {
      g.classList.remove('is-invalid', 'is-valid');
      const fb = g.querySelector('.field-feedback');
      if (fb) fb.textContent = '';
    });

    updateSectionCompletion();
    updateOverallProgress();
    goToSection(1);
  }

  function initModalsAndSubmission() {
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const modal = document.getElementById(btn.dataset.closeModal);
        if (modal) closeModal(modal);
      });
    });

    [reviewModal, resetModal, successModal].forEach((modal) => {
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
      showToast('ફોર્મ સફળતાપૂર્વક રીસેટ થઈ ગયું છે.', 'success');
    });

    reviewBtn.addEventListener('click', () => {
      for (let s = 1; s <= TOTAL_SECTIONS; s++) {
        if (!validateSection(s, false)) {
          goToSection(s);
          validateSection(s, true);
          showToast(`વિભાગ ${s} માં કેટલીક ફરજિયાત વિગતો બાકી અથવા અમાન્ય છે.`, 'error');
          return;
        }
      }
      buildReviewModal();
      openModal(reviewModal);
    });

    document.getElementById('confirmSubmitBtn').addEventListener('click', () => {
      const record = collectFormData();
      state.lastSubmittedRecord = record;
      closeModal(reviewModal);
      const nameDisplay = record.fullNameGuj || record.fullNameEng || 'વિદ્યાર્થી';
      document.getElementById('successSummaryText').textContent =
        `${nameDisplay} (G.R. No: ${record.grNumber || '-'}) ની નોંધણી સફળતાપૂર્વક સાચવવામાં આવી છે.`;
      openModal(successModal);
      showToast('નોંધણી સફળતાપૂર્વક પૂર્ણ થઈ!', 'success');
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

    document.getElementById('newEntryBtn').addEventListener('click', () => {
      closeModal(successModal);
      resetFormToDefaults();
    });
  }

  /* ---------------- Real-time Field Listeners ---------------- */
  function initRealTimeValidation() {
    form.querySelectorAll('input:not([type="hidden"]):not([type="date"]), select').forEach((field) => {
      field.addEventListener('input', () => {
        if (field.closest('.field-group')?.classList.contains('is-invalid') || field.value.trim()) {
          validateField(field);
        }
        updateSectionCompletion();
        updateOverallProgress();
      });

      field.addEventListener('blur', () => {
        validateField(field);
        updateSectionCompletion();
      });

      field.addEventListener('change', () => {
        validateField(field);
        updateSectionCompletion();
        updateOverallProgress();
      });
    });
  }

  /* ---------------- Bootstrap ---------------- */
  function init() {
    initAcademicYearDropdown();
    initFullNameSync();
    initDobSync();
    initDatePickersAndDropdowns();
    initRealTimeValidation();
    initNavigation();
    initModalsAndSubmission();
    updateSectionCompletion();
    updateOverallProgress();
  }

  init();
})();
