/* SiteBook - Universal Keyboard Fix for ALL Modals, Bottom Sheets & Forms */
(function () {
  const style = document.createElement('style');
  style.textContent = `
    /* 1. சாதாரண பக்கங்களில் உள்ள Input-களுக்கு கீழே இடம் உருவாக்குதல் */
    body.sb-kb-open {
      padding-bottom: 48vh !important;
    }

    /* 2. அனைத்து Modal / Overlay திரைகளையும் மேல்பகுதிக்கு நகர்த்துதல் */
    .sb-kb-overlay {
      align-items: flex-start !important;
      justify-content: flex-start !important;
      padding-top: 10px !important;
      padding-bottom: 10px !important;
      overflow-y: auto !important;
    }

    /* 3. Bottom Sheet / Popup பெட்டியை கீபோர்டுக்கு மேலே பொருத்துதல் */
    .sb-kb-box {
      position: relative !important;
      top: 0 !important;
      bottom: auto !important;
      transform: none !important;
      margin-top: 4px !important;
      margin-bottom: 16px !important;
      max-height: var(--sb-kb-max-h, 52vh) !important;
      overflow-y: auto !important;
      border-radius: 16px !important;
      -webkit-overflow-scrolling: touch !important;
    }
  `;
  document.head.appendChild(style);

  let activeOverlay = null;
  let activeBox = null;

  function isInputEl(el) {
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
  }

  function updateMaxHeight() {
    if (window.visualViewport) {
      const avail = Math.max(220, Math.floor(window.visualViewport.height - 28));
      document.documentElement.style.setProperty('--sb-kb-max-h', avail + 'px');
    } else {
      document.documentElement.style.setProperty('--sb-kb-max-h', '52vh');
    }
  }

  function clearLift() {
    document.body.classList.remove('sb-kb-open');
    if (activeOverlay) {
      activeOverlay.classList.remove('sb-kb-overlay');
      activeOverlay = null;
    }
    if (activeBox) {
      activeBox.classList.remove('sb-kb-box');
      activeBox = null;
    }
  }

  // எந்த பாப்-அப் உள்ளே டைப் செய்தாலும் அதைத் தானாகக் கண்டறியும் பகுதி
  function detectAndLiftModal(inputEl) {
    clearLift();
    document.body.classList.add('sb-kb-open');
    updateMaxHeight();

    let el = inputEl.parentElement;
    let foundFixed = null;
    let childBeforeFixed = null;

    while (el && el !== document.body && el !== document.documentElement) {
      const cs = window.getComputedStyle(el);
      if (cs.position === 'fixed') {
        foundFixed = el;
        break;
      }
      childBeforeFixed = el;
      el = el.parentElement;
    }

    if (foundFixed) {
      const rect = foundFixed.getBoundingClientRect();
      // முழுத் திரையை மறைக்கும் Overlay என்றால் அதன் உள்ளே உள்ள பெட்டியை மேலே நகர்த்தும்
      if (rect.height >= window.innerHeight * 0.85 && childBeforeFixed) {
        activeOverlay = foundFixed;
        activeBox = childBeforeFixed;
        activeOverlay.classList.add('sb-kb-overlay');
        activeBox.classList.add('sb-kb-box');
      } else {
        // நேரடியாக கீழே ஒட்டியிருக்கும் Bottom Sheet என்றால் அதையே மேலே நகர்த்தும்
        activeBox = foundFixed;
        activeBox.classList.add('sb-kb-box');
      }
    }
  }

  function scrollInputIntoView(el) {
    if (!el) return;
    [200, 420].forEach((delay) => {
      setTimeout(() => {
        updateMaxHeight();
        try {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        } catch (err) {
          el.scrollIntoView(true);
        }
      }, delay);
    });
  }

  document.addEventListener('focusin', (e) => {
    if (isInputEl(e.target)) {
      detectAndLiftModal(e.target);
      scrollInputIntoView(e.target);
    }
  });

  document.addEventListener('focusout', () => {
    setTimeout(() => {
      if (!isInputEl(document.activeElement)) {
        clearLift();
      }
    }, 200);
  });

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
      const kbHeight = window.innerHeight - window.visualViewport.height;
      if (kbHeight > 110) {
        updateMaxHeight();
        if (isInputEl(document.activeElement)) {
          if (!activeBox) detectAndLiftModal(document.activeElement);
          scrollInputIntoView(document.activeElement);
        }
      } else {
        clearLift();
      }
    });
  }
})();
