/* ==========================================================================
   ZAMURAI TATTOO & PIERCING STUDIO — GLOBAL INTERACTION CONTROLLER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Intersection Observer for smooth scroll reveals
  const revealElements = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealElements.length > 0) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('visible'));
  }

  // Mobile Menu Drawer Toggle
  const mobileBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (mobileBtn && mobileDrawer) {
    mobileBtn.addEventListener('click', () => {
      mobileDrawer.classList.toggle('hidden');
    });
  }

  // Keep the floating WhatsApp action clear of the mobile hero copy.
  const whatsappFab = document.querySelector('.whatsapp-fab');
  const heroSection = document.querySelector('.hero-section');
  if (whatsappFab && heroSection && 'IntersectionObserver' in window) {
    const compactViewport = window.matchMedia('(max-width: 639px)');
    let heroIsVisible = false;
    const updateWhatsappVisibility = () => {
      const shouldHide = compactViewport.matches && heroIsVisible;
      whatsappFab.classList.toggle('is-hidden', shouldHide);
      whatsappFab.setAttribute('aria-hidden', String(shouldHide));
      whatsappFab.tabIndex = shouldHide ? -1 : 0;
    };
    const heroBounds = heroSection.getBoundingClientRect();
    heroIsVisible = heroBounds.bottom > 0 && heroBounds.top < window.innerHeight;
    updateWhatsappVisibility();

    const heroObserver = new IntersectionObserver((entries) => {
      heroIsVisible = entries.some((entry) => entry.isIntersecting);
      updateWhatsappVisibility();
    });
    heroObserver.observe(heroSection);
    compactViewport.addEventListener('change', updateWhatsappVisibility);
  }

  // Scroll-controlled cinematic video for the homepage introduction.
  // The still poster remains visible when motion or network settings call for less media.
  const cinematicHero = document.querySelector('.hero-cinematic-section');
  const heroVideo = document.getElementById('heroScrollVideo');
  const heroVideoPanel = heroVideo?.closest('.hero-video-feature');
  const compactScrubLayout = window.matchMedia('(max-width: 767px)').matches;
  const heroScrubTrigger = heroVideoPanel;
  const heroVideoSource = heroVideo?.querySelector('source[data-src]');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const constrainedConnection = connection?.saveData ||
    connection?.effectiveType === '2g' || connection?.effectiveType === 'slow-2g';

  if (cinematicHero && heroVideo && heroVideoPanel && heroScrubTrigger && heroVideoSource &&
      window.gsap && window.ScrollTrigger && !prefersReducedMotion && !constrainedConnection) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    let scrubInitialized = false;
    const initializeScrub = () => {
      if (scrubInitialized || heroVideo.readyState < HTMLMediaElement.HAVE_CURRENT_DATA ||
          !Number.isFinite(heroVideo.duration) || heroVideo.duration <= 0) return;

      scrubInitialized = true;
      const playhead = { time: 0 };
      const lastFrame = Math.max(0, heroVideo.duration - 0.04);

      window.gsap.timeline({
        scrollTrigger: {
          trigger: heroScrubTrigger,
          start: () => {
            const stickyHeader = document.querySelector('header');
            return `top top+=${stickyHeader?.offsetHeight || 0}`;
          },
          end: () => `+=${Math.round(window.innerHeight * (compactScrubLayout ? 1.05 : 1.4))}`,
          scrub: 0.12,
          pin: heroScrubTrigger,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true
        }
      })
        .to(playhead, {
          time: lastFrame,
          duration: 1,
          ease: 'none',
          onUpdate: () => {
            if (heroVideo.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA &&
                Math.abs(heroVideo.currentTime - playhead.time) > 0.015) {
              heroVideo.currentTime = playhead.time;
            }
          }
        }, 0)
        .to(heroVideo, { opacity: 0, duration: 0.22, ease: 'none' }, 0.78);
    };

    const loadHeroVideo = () => {
      if (heroVideoSource.src) return;
      heroVideo.preload = 'auto';
      heroVideoSource.src = heroVideoSource.dataset.src;
      heroVideo.load();
    };

    heroVideo.addEventListener('loadeddata', initializeScrub, { once: true });
    heroVideo.addEventListener('loadedmetadata', initializeScrub, { once: true });

    if ('IntersectionObserver' in window) {
      const videoLoadObserver = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          videoLoadObserver.disconnect();
          loadHeroVideo();
        }
      }, { rootMargin: '240px 0px' });
      videoLoadObserver.observe(cinematicHero);
    } else {
      loadHeroVideo();
    }
  }

  // Dynamic Decap CMS Portfolio Gallery Loader
  const grid = document.getElementById("portfolioGrid");
  if (grid) {
    fetch('/data/gallery.json?v=' + Date.now())
      .then(response => {
        if (!response.ok) return null;
        return response.json();
      })
      .then(data => {
        if (data && data.items && data.items.length > 0) {
          grid.innerHTML = ""; // Clear static placeholder items when CMS data loads
          data.items.forEach(item => {
            let catClass = "realism";
            if (item.style === "Fine Line" || item.style?.includes("Custom")) catClass = "custom";
            if (item.style === "Piercing") catClass = "piercing";

            const card = document.createElement("div");
            card.className = "portfolio-item group rounded-2xl overflow-hidden bg-charcoal border border-white/10";
            card.setAttribute("data-category", catClass);
            
            card.innerHTML = `
              <div class="relative h-80 overflow-hidden">
                <img src="${item.image}" alt="${item.title}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                <div class="absolute bottom-3 left-3 right-3 p-3 rounded-xl glass-panel text-xs">
                  <div class="flex justify-between font-mono text-[10px] text-gold">
                    <span>${item.style ? item.style.toUpperCase() : 'MASTERWORK'}</span>
                    <span>${item.category ? item.category.toUpperCase() : 'FORT KOCHI'}</span>
                  </div>
                  <p class="font-serif text-lg font-bold text-alabaster mt-0.5">${item.title}</p>
                </div>
              </div>
            `;
            grid.appendChild(card);
          });
        }
      })
      .catch(err => {
        console.log("Using static fallback portfolio grid.");
      });
  }
});

// Direct WhatsApp Consultation Dispatch
function sendQuickWhatsApp(customText) {
  const text = customText || "Hi Stevin! I visited zamuraitattoo.com and would like to book a consultation at Zamurai Tattoo & Piercing Studio in Chullikkal, Fort Kochi.";
  window.open(`https://wa.me/919048169666?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
}

// Google Ads WhatsApp lead conversion tracking.
(function initGoogleAdsWhatsAppConversions() {
  const conversionId = 'AW-18496446534';
  const conversionSendTo = 'AW-18496446534/0J6vCIG0iZsdEMbA5fNE';
  const tagScriptUrl = 'https://www.googletagmanager.com/gtag/js?id=' + conversionId;

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function() {
    window.dataLayer.push(arguments);
  };

  if (!window.__zamuraiGoogleAdsTagInitialized) {
    window.__zamuraiGoogleAdsTagInitialized = true;
    window.gtag('js', new Date());
    window.gtag('config', conversionId, { send_page_view: false });

    const tagAlreadyLoaded = Array.from(document.scripts).some((script) =>
      script.src.includes('googletagmanager.com/gtag/js?id=' + conversionId)
    );

    if (!tagAlreadyLoaded) {
      const googleAdsTag = document.createElement('script');
      googleAdsTag.async = true;
      googleAdsTag.src = tagScriptUrl;
      document.head.appendChild(googleAdsTag);
    }
  }

  const sendConversion = (callback) => {
    const eventParameters = { send_to: conversionSendTo };
    if (typeof callback === 'function') {
      eventParameters.event_callback = callback;
      eventParameters.event_timeout = 1000;
    }
    window.gtag('event', 'conversion', eventParameters);
  };

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    const whatsappLink = target.closest('a[href*="wa.me/"], a[href*="api.whatsapp.com/send"]');
    const programmaticCta = target.closest('[onclick*="sendEstimatorWhatsApp"], [onclick*="sendQuickWhatsApp"]');
    if (!whatsappLink && !programmaticCta) return;

    if (whatsappLink && whatsappLink.target !== '_blank') {
      event.preventDefault();
      let navigationStarted = false;
      const continueToWhatsApp = () => {
        if (navigationStarted) return;
        navigationStarted = true;
        window.location.assign(whatsappLink.href);
      };
      sendConversion(continueToWhatsApp);
      return;
    }

    sendConversion();
  }, true);
})();
