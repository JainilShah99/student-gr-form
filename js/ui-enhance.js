/* ==========================================================================
   THE LIVING REGISTER — Purely Presentational UI Enhancements
   Zero functional side effects: never calls app.js, never prevents default,
   never writes field values. Safe to remove (kill-switch compliant).
   ========================================================================== */
(() => {
  'use strict';

  const GUJ_NUMS = ['૦૧', '૦૨', '૦૩', '૦૪', '૦૫', '૦૬'];

  /* 1. Header Scroll Hairline Fallback */
  const header = document.querySelector('.app-header');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 2. Thread Rail Fill + Story-Segment Sync */
  const stepperList = document.getElementById('stepperList');
  const threadFill = document.getElementById('threadFill');
  const storySegments = Array.from(document.querySelectorAll('.story-seg'));
  const storyLabel = document.getElementById('storyActiveLabel');

  function syncStepperVisuals() {
    if (!stepperList) return;
    const items = Array.from(stepperList.querySelectorAll('.stepper-item'));
    let activeIdx = 0;

    items.forEach((item, idx) => {
      const isActive = item.classList.contains('active');
      const hasData = item.classList.contains('has-data');
      if (isActive) activeIdx = idx;

      const seg = storySegments[idx];
      if (seg) {
        seg.classList.toggle('is-active', isActive);
        seg.classList.toggle('is-done', hasData && !isActive);
      }
    });

    if (threadFill) {
      const ratio = items.length > 1 ? activeIdx / (items.length - 1) : 0;
      threadFill.style.transform = `scaleY(${ratio})`;
    }

    if (storyLabel && items[activeIdx]) {
      const titleEl = items[activeIdx].querySelector('.step-title');
      const title = titleEl ? titleEl.textContent.trim() : '';
      storyLabel.textContent = `${GUJ_NUMS[activeIdx] || ''} · ${title}`;
    }
  }

  if (stepperList) {
    const stepperObserver = new MutationObserver(syncStepperVisuals);
    stepperObserver.observe(stepperList, {
      attributes: true,
      subtree: true,
      attributeFilter: ['class']
    });
    syncStepperVisuals();
  }

  storySegments.forEach((seg) => {
    seg.addEventListener('click', () => {
      const step = seg.dataset.storyStep;
      const targetBtn = document.querySelector(`.stepper-btn[data-step="${step}"]`);
      if (targetBtn) targetBtn.click();
    });
  });

  /* 3. Academic Year Hero Display + Gentle Shake on Invalid */
  const ayHidden = document.getElementById('academicYear');
  const ayHeroDisplay = document.getElementById('ayHeroDisplay');
  const ayFieldGroup = ayHidden ? ayHidden.closest('.field-group') : null;
  const ayTrigger = document.getElementById('academicYearTrigger');

  function syncAyHero() {
    if (!ayHidden || !ayHeroDisplay) return;
    const val = ayHidden.value.trim();
    ayHeroDisplay.textContent = val || '—';
    ayHeroDisplay.classList.toggle('is-empty', !val);
  }

  if (ayFieldGroup) {
    let wasInvalid = false;
    const triggerShake = () => {
      if (!ayTrigger) return;
      ayTrigger.classList.remove('is-shaking');
      void ayTrigger.offsetWidth;
      ayTrigger.classList.add('is-shaking');
    };

    const ayClassObserver = new MutationObserver(() => {
      syncAyHero();
      const isInvalid = ayFieldGroup.classList.contains('is-invalid');
      if (isInvalid && !wasInvalid) {
        triggerShake();
      }
      wasInvalid = isInvalid;
    });
    ayClassObserver.observe(ayFieldGroup, {
      attributes: true,
      attributeFilter: ['class']
    });

    if (ayHidden) {
      const ayValObserver = new MutationObserver(syncAyHero);
      ayValObserver.observe(ayHidden, {
        attributes: true,
        attributeFilter: ['value']
      });
    }

    if (ayTrigger) {
      ayTrigger.addEventListener('animationend', () => {
        ayTrigger.classList.remove('is-shaking');
      });
    }

    // Re-shake if user clicks Next again while still invalid
    const nextBtn = document.getElementById('nextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (ayFieldGroup.classList.contains('is-invalid')) {
          triggerShake();
        }
      });
    }

    syncAyHero();
  }

  /* 4. Ink-Bloom Filled State on Field Groups (Read-Only) */
  const form = document.getElementById('studentGrForm');
  function syncFilledStates() {
    if (!form) return;
    form.querySelectorAll('.field-group').forEach((group) => {
      const inputs = Array.from(group.querySelectorAll('input[name]:not([type="hidden"]), select[name]'));
      const filled = inputs.some((el) => el.value && el.value.trim() !== '');
      group.classList.toggle('is-filled', filled);
    });
    syncAyHero();
  }

  if (form) {
    form.addEventListener('input', syncFilledStates, { passive: true });
    form.addEventListener('change', syncFilledStates, { passive: true });
    syncFilledStates();
  }
})();
