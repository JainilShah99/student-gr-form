# UI Redesign Functional Contract (`d:\School project`)

This document records the immutable DOM, data, storage, and behavioural contract of the existing Student Registration Form (`app.js`, `dob-data.js`, `index.html`). All redesign changes MUST preserve this contract 100%.

## 1. JavaScript-Referenced IDs (`app.js`)

- **Form & Navigation**: `studentGrForm`, `prevBtn`, `nextBtn`, `reviewBtn`, `footerStepIndicator`, `overallProgressBar`, `overallProgressFill`, `overallProgressText`, `resetTriggerBtn`
- **Academic Year**: `academicYear`, `academicYearDropdown`, `academicYearTrigger`, `academicYearSelectedText`, `academicYearSearch`, `academicYearOptions`, `academicYearFeedback`
- **Name & Basic Details**: `firstNameGuj`, `firstNameEng`, `fatherNameGuj`, `fatherNameEng`, `surnameGuj`, `surnameEng`, `fullNameGuj`, `fullNameEng`
- **Date of Birth**: `dobPicker`, `dobDayGuj`, `dobDayEng`, `dobMonthGuj`, `dobMonthEng`, `dobYearGuj`, `dobYearEng`, `dobNumericGuj`, `dobNumericEng`, `dobWordsGuj`, `dobWordsEng`
- **Custom Calendar Popover**: `customCalendarPopover`, `calMonthSelect`, `calYearSelect`, `calDaysGrid`, `calPrevMonth`, `calNextMonth`, `calTodayBtn`, `calClearBtn`
- **School & Leaving**: `lastSchoolGuj`, `lastSchoolEng`, `admissionDateGuj`, `admissionDateEng`, `admissionStdSelect`, `admissionVargSelect`, `admissionStdOtherWrap`, `admissionStdOther`, `admissionVargOtherWrap`, `admissionVargOther`, `admissionStdGuj`, `admissionStdEng`, `admissionCombinedBadge`, `mediumGuj`, `mediumEng`, `progressGuj`, `progressEng`, `conductGuj`, `conductEng`, `leavingDateGuj`, `leavingDateEng`, `leavingStdSelect`, `leavingVargSelect`, `leavingStdOtherWrap`, `leavingStdOther`, `leavingVargOtherWrap`, `leavingVargOther`, `leavingStdGuj`, `leavingStdEng`, `leavingCombinedBadge`, `leavingReasonGuj`, `leavingReasonGujOtherWrap`, `leavingReasonGujOther`, `leavingReasonEng`, `leavingReasonEngOtherWrap`, `leavingReasonEngOther`
- **Modals, Success & Toasts**: `reviewModal`, `reviewModalBody`, `resetModal`, `confirmResetBtn`, `confirmSubmitBtn`, `successOverlay`, `confettiCanvas`, `successHeadline`, `successSummaryRows`, `downloadJsonBtn`, `reviewSavedBtn`, `newEntryBtn`, `toastContainer`

## 2. JavaScript-Referenced Classes & Attributes

- **Classes**: `.form-section`, `.section-title`, `.stepper-item`, `.stepper-btn`, `.field-group`, `.field-label:not(.sub-label)`, `.field-feedback`, `.form-input`, `.auto-badge`, `.calendar-trigger-btn`, `.custom-date-wrap`, `.select-option`, `.select-option.selected`
- **State Classes Toggled by `app.js`**: `active`, `dir-back`, `has-data`, `open`, `placeholder`, `highlighted`, `selected`, `today`, `visible`, `is-invalid`, `is-loading`, `is-visible`
- **Data Attributes**: `data-section`, `data-step`, `data-calendar-target`, `data-close-modal`, `data-value`
- **ARIA Attributes**: `aria-current`, `aria-expanded`, `aria-selected`, `aria-hidden`, `aria-valuenow`

## 3. Storage & Record JSON Shape

- **`localStorage` key**: `gr_student_records` (JSON array of saved student objects)
- **Saved Record Shape**:
  - `id` (timestamp ms), `savedAt` (ISO string)
  - All `input[name]` and `select[name]` values (excluding `dobPickerDisplay`)
  - Resolved `leavingReasonGuj` and `leavingReasonEng` (uses custom "Other" input when `__OTHER__` is selected, otherwise predefined option)
  - Combined `admissionStdGuj` / `admissionStdEng` and `leavingStdGuj` / `leavingStdEng` alongside separate `admissionStandard`, `admissionVarg`, `admissionStdOther`, `admissionVargOther`, `leavingStandard`, `leavingVarg`, `leavingStdOther`, `leavingVargOther`

## 4. Behavioural Guarantees

1. **Academic Year (`#academicYear`)** is the ONLY mandatory field (`required`). Moving past Section 1 or opening Review without selecting an Academic Year shows `#academicYearFeedback` and blocks navigation.
2. All other 50+ fields are optional; format validation runs only on non-empty values (`dobDay*`, `dobMonth*`, `dobYear*`, `aadhaarNumber`, `penNumber`, `apaarId`).
3. Full name (`fullNameGuj`, `fullNameEng`) auto-populates from first + father + surname unless manually edited.
4. DOB picker & numeric inputs stay bidirectionally synced and auto-compute `dobNumeric*` and `dobWords*` from `DOB_LOOKUP`.
5. Admission & Leaving Standard/Varg dropdowns independently toggle `Other` textboxes and compute Gujarati (`ધોરણ ૧૦ - અ`) and English (`Standard 10 - A`) combined values.
6. Leaving Reason Gujarati & English dropdowns independently toggle `Other` textboxes without overwriting each other.
7. Save action persists to `localStorage`, guards against duplicate clicks (`state.isSaving`), and triggers `showSuccessCelebration()` only on success.
8. **Kill-Switch**: Removing `<script src="js/ui-enhance.js" defer></script>` leaves the entire form 100% functional.
