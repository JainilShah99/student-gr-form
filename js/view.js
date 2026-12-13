(() => {
  'use strict';

  const SECTIONS = [
    {
      num: '૦૧',
      title: 'શૈક્ષણિક વર્ષ',
      sub: 'Academic Year',
      fields: [['શૈક્ષણિક વર્ષ (Academic Year)', 'academicYear']]
    },
    {
      num: '૦૨',
      title: 'મૂળભૂત માહિતી',
      sub: 'Basic Details',
      fields: [
        ['વિદ્યાર્થીનો જી.આર. નંબર (GR Number)', 'grNumber'],
        ['વિદ્યાર્થીનું માત્ર નામ (ગુજરાતીમાં)', 'firstNameGuj'],
        ['વિદ્યાર્થીનું માત્ર નામ (અંગ્રેજીમાં)', 'firstNameEng'],
        ['પિતાનું નામ (ગુજરાતીમાં)', 'fatherNameGuj'],
        ['પિતાનું નામ (અંગ્રેજીમાં)', 'fatherNameEng'],
        ['અટક (ગુજરાતીમાં)', 'surnameGuj'],
        ['અટક (અંગ્રેજીમાં)', 'surnameEng'],
        ['પૂરું નામ (ગુજરાતીમાં)', 'fullNameGuj'],
        ['પૂરું નામ (અંગ્રેજીમાં)', 'fullNameEng'],
        ['માતાનું નામ (ગુજરાતીમાં)', 'motherNameGuj'],
        ['માતાનું નામ (અંગ્રેજીમાં)', 'motherNameEng'],
        ['ધર્મ અને જાતિ (ગુજરાતીમાં)', 'religionCasteGuj'],
        ['ધર્મ અને જાતિ (અંગ્રેજીમાં)', 'religionCasteEng'],
        ['જન્મ સ્થળ (ગુજરાતીમાં)', 'birthPlaceGuj'],
        ['જન્મ સ્થળ (અંગ્રેજીમાં)', 'birthPlaceEng']
      ]
    },
    {
      num: '૦૩',
      title: 'જન્મ તારીખ',
      sub: 'Date of Birth',
      fields: [
        ['જન્મ દિવસ (ગુજરાતી)', 'dobDayGuj'],
        ['જન્મ દિવસ (અંગ્રેજી)', 'dobDayEng'],
        ['જન્મ મહિનો (ગુજરાતી)', 'dobMonthGuj'],
        ['જન્મ મહિનો (અંગ્રેજી)', 'dobMonthEng'],
        ['જન્મ વર્ષ (ગુજરાતી)', 'dobYearGuj'],
        ['જન્મ વર્ષ (અંગ્રેજી)', 'dobYearEng'],
        ['જન્મ તારીખ આંકડામાં (ગુજરાતી)', 'dobNumericGuj'],
        ['જન્મ તારીખ આંકડામાં (અંગ્રેજી)', 'dobNumericEng'],
        ['જન્મ તારીખ શબ્દોમાં (ગુજરાતી)', 'dobWordsGuj'],
        ['જન્મ તારીખ શબ્દોમાં (અંગ્રેજી)', 'dobWordsEng']
      ]
    },
    {
      num: '૦૪',
      title: 'શાળાની માહિતી',
      sub: 'School Details',
      fields: [
        ['અગાઉની શાળાનું નામ (ગુજરાતી)', 'lastSchoolGuj'],
        ['અગાઉની શાળાનું નામ (અંગ્રેજી)', 'lastSchoolEng'],
        ['દાખલ તારીખ (ગુજરાતી)', 'admissionDateGuj'],
        ['દાખલ તારીખ (અંગ્રેજી)', 'admissionDateEng'],
        ['દાખલ ધોરણ અને વર્ગ (ગુજરાતી)', 'admissionStdGuj'],
        ['દાખલ ધોરણ અને વર્ગ (અંગ્રેજી)', 'admissionStdEng'],
        ['માધ્યમ (ગુજરાતી)', 'mediumGuj'],
        ['માધ્યમ (અંગ્રેજી)', 'mediumEng'],
        ['પ્રગતિ (ગુજરાતી)', 'progressGuj'],
        ['પ્રગતિ (અંગ્રેજી)', 'progressEng'],
        ['વર્તન (ગુજરાતી)', 'conductGuj'],
        ['વર્તન (અંગ્રેજી)', 'conductEng']
      ]
    },
    {
      num: '૦૫',
      title: 'શાળા છોડવા અંગે',
      sub: 'Leaving Details',
      fields: [
        ['શાળા છોડ્યા તારીખ (ગુજરાતી)', 'leavingDateGuj'],
        ['શાળા છોડ્યા તારીખ (અંગ્રેજી)', 'leavingDateEng'],
        ['છોડતી વખતે ધોરણ અને વર્ગ (ગુજરાતી)', 'leavingStdGuj'],
        ['છોડતી વખતે ધોરણ અને વર્ગ (અંગ્રેજી)', 'leavingStdEng'],
        ['શાળા છોડવાનું કારણ (ગુજરાતી)', 'leavingReasonGuj'],
        ['શાળા છોડવાનું કારણ (અંગ્રેજી)', 'leavingReasonEng'],
        ['ફી ભર્યાની વિગત (Fee Status)', 'feeStatus']
      ]
    },
    {
      num: '૦૬',
      title: 'ઓળખ અને પ્રમાણપત્ર',
      sub: 'IDs & Numbers',
      fields: [
        ['એલ.સી. નંબર (LC Number)', 'lcNumber'],
        ['એલ.સી. બુક નંબર (LC Book No.)', 'lcBookNumber'],
        ['આધાર નંબર (Aadhaar Number)', 'aadhaarNumber'],
        ['યુ-ડાયસ નંબર (UDISE Number)', 'udiseNumber'],
        ['પેન નંબર (PEN Number)', 'penNumber'],
        ['અપાર આઈ.ડી. (APAAR ID)', 'apaarId']
      ]
    }
  ];

  const viewAuthGate = document.getElementById('viewAuthGate');
  const viewLoginForm = document.getElementById('viewLoginForm');
  const viewPasscodeInput = document.getElementById('viewPasscodeInput');
  const viewLoginFeedback = document.getElementById('viewLoginFeedback');
  const viewLoginBtn = document.getElementById('viewLoginBtn');

  const viewStateCard = document.getElementById('viewStateCard');
  const profileContent = document.getElementById('profileContent');
  const printProfileBtn = document.getElementById('printProfileBtn');
  const editProfileLink = document.getElementById('editProfileLink');
  const sectionsContainer = document.getElementById('sectionsContainer');

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderProfile(student) {
    const nameGuj =
      student.fullNameGuj ||
      [student.firstNameGuj, student.fatherNameGuj, student.surnameGuj].filter(Boolean).join(' ') ||
      '—';
    const nameEng =
      student.fullNameEng ||
      [student.firstNameEng, student.fatherNameEng, student.surnameEng].filter(Boolean).join(' ') ||
      '—';

    document.title = `GR #${student.grNumber} — ${nameEng !== '—' ? nameEng : nameGuj}`;
    document.getElementById('heroGrBadge').textContent = `GR #${student.grNumber}`;
    document.getElementById('heroAyBadge').textContent = `શૈક્ષણિક વર્ષ: ${student.academicYear || '—'}`;
    document.getElementById('heroNameGuj').textContent = nameGuj;
    document.getElementById('heroNameEng').textContent = nameEng;
    document.getElementById('heroTimestamps').textContent =
      `નોંધણી: ${student.createdAt || '—'} · છેલ્લો સુધારો: ${student.updatedAt || '—'}`;

    editProfileLink.href = `index.html?edit=${encodeURIComponent(student.grNumber)}`;
    editProfileLink.hidden = false;
    printProfileBtn.hidden = false;

    sectionsContainer.innerHTML = SECTIONS.map((sec) => {
      const fieldsHtml = sec.fields
        .map(([label, key]) => {
          const val = (student[key] || '').trim();
          return `
            <div class="view-field">
              <span class="view-field-label">${escapeHtml(label)}</span>
              <span class="view-field-value ${val ? '' : 'is-empty'}">${escapeHtml(val || '—')}</span>
            </div>
          `;
        })
        .join('');

      return `
        <section class="view-section-card">
          <div class="view-section-head">
            <span class="view-section-num">${sec.num}</span>
            <h3 class="view-section-title">${sec.title}</h3>
            <span class="view-section-sub">${sec.sub}</span>
          </div>
          <div class="view-fields-grid">${fieldsHtml}</div>
        </section>
      `;
    }).join('');

    viewStateCard.hidden = true;
    profileContent.hidden = false;
  }

  async function loadStudent() {
    const params = new URLSearchParams(window.location.search);
    const gr = (params.get('gr') || '').trim();
    if (!gr) {
      viewStateCard.textContent = 'GR નંબર આપવામાં આવ્યો નથી. (Missing GR Number)';
      return;
    }

    const valid = await window.GRAuth.verifySession();
    if (!valid) {
      viewStateCard.hidden = true;
      profileContent.hidden = true;
      viewAuthGate.hidden = false;
      return;
    }

    viewAuthGate.hidden = true;
    viewStateCard.hidden = false;
    viewStateCard.textContent = 'માહિતી લોડ થઈ રહી છે...';

    try {
      const res = await window.GRAuth.authFetch(`/api/students/${encodeURIComponent(gr)}`);
      if (res.status === 401) {
        viewStateCard.hidden = true;
        viewAuthGate.hidden = false;
        return;
      }
      if (!res.ok) {
        viewStateCard.textContent = `GR નંબર "${gr}" માટે કોઈ વિદ્યાર્થી રેકોર્ડ મળ્યો નથી.`;
        return;
      }
      const data = await res.json();
      if (data.student) {
        renderProfile(data.student);
      } else {
        viewStateCard.textContent = 'વિદ્યાર્થીની માહિતી મળી નથી.';
      }
    } catch {
      viewStateCard.textContent = 'ડેટાબેઝ સાથે જોડાણ થઈ શક્યું નથી. કૃપા કરીને ફરી પ્રયાસ કરો.';
    }
  }

  printProfileBtn.addEventListener('click', () => window.print());

  viewLoginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const passcode = viewPasscodeInput.value;
    if (!passcode) {
      viewLoginFeedback.textContent = 'કૃપા કરીને સ્ટાફ પાસકોડ દાખલ કરો.';
      return;
    }
    viewLoginBtn.disabled = true;
    viewLoginFeedback.textContent = '';

    const res = await window.GRAuth.login(passcode);
    viewLoginBtn.disabled = false;

    if (!res.ok) {
      viewLoginFeedback.textContent = res.error || 'અમાન્ય પાસકોડ.';
      return;
    }

    await loadStudent();
  });

  loadStudent();
})();
