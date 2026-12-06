/* SiteBook v1.0 - 5-Step Interactive App Tour (Coach Marks) */

(function () {
  const TOUR_KEY = 'sitebook_tour_v1_done';

  // Tour CSS-ஐ தானாகவே இணைக்க (தனி CSS ஃபைல் தேவையில்லை)
  const style = document.createElement('style');
  style.textContent = `
    #tourOverlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.72);
      z-index: 9000;
      display: none;
    }
    #tourOverlay.open { display: block; }

    #tourSpot {
      position: fixed;
      border: 2.5px solid #F5B400;
      border-radius: 14px;
      box-shadow: 0 0 0 9999px rgba(0, 0, 0, 0.72), 0 0 18px rgba(245, 180, 0, 0.65);
      z-index: 9001;
      pointer-events: none;
      transition: all 0.28s ease;
    }

    #tourCard {
      position: fixed;
      left: 14px;
      right: 14px;
      max-width: 400px;
      margin: 0 auto;
      background: #161D27;
      color: #F3F4F6;
      border: 1.5px solid #F5B400;
      border-radius: 16px;
      padding: 14px;
      z-index: 9002;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.55);
      transition: top 0.25s ease, bottom 0.25s ease;
    }

    .tour-arrow {
      font-size: 22px;
      text-align: center;
      color: #F5B400;
      line-height: 1;
      animation: tourBounce 0.9s infinite;
    }

    @keyframes tourBounce {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }

    .tour-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 6px;
    }

    .tour-step {
      font-size: 11px;
      font-weight: 800;
      color: #111827;
      background: #F5B400;
      padding: 2px 8px;
      border-radius: 999px;
    }

    .tour-title {
      font-size: 15px;
      font-weight: 800;
      color: #F5B400;
      margin-bottom: 4px;
    }

    .tour-desc {
      font-size: 12.5px;
      line-height: 1.5;
      color: #E5E7EB;
      margin-bottom: 12px;
    }

    .tour-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .tour-btn {
      border: none;
      border-radius: 10px;
      padding: 8px 14px;
      font-size: 12px;
      font-weight: 800;
      cursor: pointer;
    }

    .tour-skip {
      background: rgba(255, 255, 255, 0.1);
      color: #D1D5DB;
    }

    .tour-next {
      background: #F5B400;
      color: #111827;
    }
  `;
  document.head.appendChild(style);

  const STEPS = [
    {
      sel: '.hero-banner',
      pos: 'below',
      ta: {
        title: '1. முதன்மை சைட் (Active Site)',
        desc: 'இதைத் தொட்டு உங்கள் புதிய கட்டுமான சைட்டைச் சேர்க்கலாம் அல்லது ஏற்கனவே உள்ள சைட்டுகளைப் பார்க்கலாம்.'
      },
      en: {
        title: '1. Active Site',
        desc: 'Tap here to add a new construction site or switch between your existing projects.'
      }
    },
    {
      sel: '#page-dashboard .card',
      pos: 'below',
      ta: {
        title: '2. சூப்பர்வைசர் பண இருப்பு',
        desc: 'மொத்த வரவு, செலவு மற்றும் கையில் உள்ள நிகர இருப்பை இங்கே உடனுக்குடன் பார்க்கலாம்.'
      },
      en: {
        title: '2. Supervisor Cash Balance',
        desc: 'Track your total Cash In, Cash Out, and Net Balance at a glance.'
      }
    },
    {
      sel: '.tools-grid',
      pos: 'below',
      ta: {
        title: '3. விரைவு கருவிகள் (Quick Tools)',
        desc: '19 சிவில் கால்குலேட்டர்கள், அளவு புத்தகம் (M-Book), Daily Report, சைட் போட்டோ மற்றும் PDF அறிக்கைகளை இங்கிருந்து எளிதாகத் திறக்கலாம்.'
      },
      en: {
        title: '3. Quick Tools',
        desc: 'Access 19 Civil Calculators, M-Book, Daily Reports, Site Photos, and PDF Reports in one tap.'
      }
    },
    {
      sel: '.bottom-nav',
      pos: 'above',
      ta: {
        title: '4. முக்கிய பிரிவுகள் (Bottom Menu)',
        desc: 'சைட், ஆட்கள் வருகை & வாரச் சம்பளம், மெட்டீரியல் கடை/வாகனக் கணக்கு மற்றும் வரவு-செலவு பக்கங்களுக்கு இங்கிருந்து மாறலாம்.'
      },
      en: {
        title: '4. Main Sections',
        desc: 'Switch quickly between Home, Sites, Labour Attendance, Materials & Vehicles, and Accounts.'
      }
    },
    {
      sel: '.top-actions',
      pos: 'below',
      ta: {
        title: '5. மொழி & கலர் தீம்கள்',
        desc: 'தமிழ் / English மொழியை மாற்றவும், கண்களுக்கு இதமான 5 கலர் தீம்களை மாற்றவும் இந்த பட்டன்களைப் பயன்படுத்தவும்.'
      },
      en: {
        title: '5. Language & Color Themes',
        desc: 'Switch between Tamil & English, or cycle through 5 eye-care color themes anytime.'
      }
    }
  ];

  let curStep = 0;

  function ensureElements() {
    if (document.getElementById('tourOverlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'tourOverlay';
    overlay.innerHTML = `<div id="tourSpot"></div><div id="tourCard"></div>`;
    document.body.appendChild(overlay);
  }

  function showStep(index) {
    if (index >= STEPS.length) {
      endTour();
      return;
    }
    curStep = index;
    const step = STEPS[index];
    const target = document.querySelector(step.sel);
    if (!target) {
      showStep(index + 1);
      return;
    }

    target.scrollIntoView({ behavior: 'smooth', block: 'center' });

    setTimeout(() => {
      const rect = target.getBoundingClientRect();
      const spot = document.getElementById('tourSpot');
      const card = document.getElementById('tourCard');
      const lang = (typeof db !== 'undefined' && db.settings && db.settings.lang === 'en') ? 'en' : 'ta';
      const txt = step[lang];
      const isLast = index === STEPS.length - 1;

      spot.style.top = (rect.top - 4) + 'px';
      spot.style.left = (rect.left - 4) + 'px';
      spot.style.width = (rect.width + 8) + 'px';
      spot.style.height = (rect.height + 8) + 'px';

      const arrowTop = step.pos === 'below' ? '<div class="tour-arrow">▲</div>' : '';
      const arrowBot = step.pos === 'above' ? '<div class="tour-arrow" style="margin-top:8px;">▼</div>' : '';

      card.innerHTML = `
        ${arrowTop}
        <div class="tour-head">
          <span class="tour-step">${index + 1} / ${STEPS.length}</span>
          <span style="font-size:11px;color:#9CA3AF;">SiteBook Guide</span>
        </div>
        <div class="tour-title">${txt.title}</div>
        <div class="tour-desc">${txt.desc}</div>
        <div class="tour-actions">
          <button class="tour-btn tour-skip" onclick="endAppTour()">${lang === 'ta' ? 'தவிர் (Skip)' : 'Skip'}</button>
          <button class="tour-btn tour-next" onclick="nextAppTour()">${isLast ? (lang === 'ta' ? 'முடி ✓' : 'Finish ✓') : (lang === 'ta' ? 'அடுத்து ▸' : 'Next ▸')}</button>
        </div>
        ${arrowBot}
      `;

      if (step.pos === 'above') {
        card.style.top = 'auto';
        card.style.bottom = (window.innerHeight - rect.top + 14) + 'px';
      } else {
        card.style.bottom = 'auto';
        let topPos = rect.bottom + 14;
        if (topPos + 190 > window.innerHeight) {
          topPos = Math.max(16, rect.top - 190);
        }
        card.style.top = topPos + 'px';
      }
    }, 180);
  }

  function endTour() {
    localStorage.setItem(TOUR_KEY, '1');
    const ov = document.getElementById('tourOverlay');
    if (ov) ov.classList.remove('open');
  }

  window.startAppTour = function () {
    if (typeof navTo === 'function') navTo('dashboard');
    ensureElements();
    document.getElementById('tourOverlay').classList.add('open');
    showStep(0);
  };

  window.nextAppTour = function () {
    showStep(curStep + 1);
  };

  window.endAppTour = endTour;

  // முதல் முறை ஆப் திறக்கும்போது மட்டும் Splash முடிந்ததும் தானாகத் தொடங்கும்
  window.addEventListener('load', () => {
    if (!localStorage.getItem(TOUR_KEY)) {
      setTimeout(() => {
        window.startAppTour();
      }, 1100);
    }
  });
})();
