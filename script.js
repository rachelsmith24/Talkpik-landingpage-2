const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = document.querySelectorAll(".site-nav a, .footer-nav a, .brand, .footer-brand, .header-cta, .text-link");
const contactForm = document.querySelector(".contact-form");
const topLogos = document.querySelectorAll(".brand, .footer-brand");

const scrollToPageTop = (behavior = "auto") => {
  window.scrollTo({
    top: 0,
    left: 0,
    behavior
  });
};
const headerNavLinks = Array.from(document.querySelectorAll('.site-nav a[href^="#"]'));
const trackedSections = headerNavLinks
  .map((link) => {
    const section = document.querySelector(link.getAttribute('href'));
    return section ? { link, section } : null;
  })
  .filter(Boolean);

const setActiveHeaderLink = (activeId) => {
  headerNavLinks.forEach((link) => {
    const isActive = link.getAttribute('href') === `#${activeId}`;
    link.classList.toggle('is-active', isActive);
    link.setAttribute('aria-current', isActive ? 'page' : 'false');
  });
};

const updateActiveHeaderLink = () => {
  if (trackedSections.length === 0) {
    return;
  }

  const headerOffset = siteNav ? siteNav.closest('.site-header')?.offsetHeight ?? 0 : 0;
  const focusLine = window.scrollY + headerOffset + 24;

  let activeSection = trackedSections[0].section.id;

  trackedSections.forEach(({ section }) => {
    if (focusLine >= section.offsetTop) {
      activeSection = section.id;
    }
  });

  setActiveHeaderLink(activeSection);
};
if ("scrollRestoration" in window.history) {
  window.history.scrollRestoration = "manual";
}

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
}

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    if (siteNav && siteNav.classList.contains("is-open")) {
      siteNav.classList.remove("is-open");
      menuToggle?.setAttribute("aria-expanded", "false");
    }
  });
});
headerNavLinks.forEach((link) => {
  link.addEventListener('click', () => {
    const targetId = link.getAttribute('href')?.replace('#', '');
    if (targetId) {
      setActiveHeaderLink(targetId);
    }
  });
});

window.addEventListener('scroll', updateActiveHeaderLink, { passive: true });
window.addEventListener('resize', updateActiveHeaderLink);
topLogos.forEach((logo) => {
  logo.addEventListener("click", (event) => {
    event.preventDefault();
    scrollToPageTop("smooth");
  });
});
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
  });
}

const setupExperienceAnimation = () => {
  if (!window.gsap || !window.ScrollTrigger) {
    return;
  }

  const pinWrap = document.querySelector(".experience-pin-wrap");
  const panels = gsap.utils.toArray(".experience-panel");

  if (!pinWrap || panels.length === 0) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const desktopMM = gsap.matchMedia();

  desktopMM.add("(min-width: 1101px)", () => {
    let currentIndex = 0;
    let isTransitioning = false;
    const panelCount = panels.length;

    const setPanelState = (activeIndex) => {
      panels.forEach((panel, index) => {
        panel.classList.toggle("is-active", index === activeIndex);
        gsap.set(panel, {
          autoAlpha: 1,
          yPercent: index <= activeIndex ? 0 : 100,
          zIndex: index + 1
        });
      });
    };

    const animateToPanel = (nextIndex) => {
      if (nextIndex === currentIndex || isTransitioning) {
        return;
      }

      isTransitioning = true;

      const direction = nextIndex > currentIndex ? 1 : -1;
      const incomingPanel = panels[nextIndex];
      const outgoingPanel = panels[currentIndex];

      panels.forEach((panel, index) => {
        panel.classList.toggle("is-active", index === nextIndex);
      });

      gsap.killTweensOf([incomingPanel, outgoingPanel]);

      if (direction > 0) {
        gsap.set(incomingPanel, {
          autoAlpha: 1,
          yPercent: 100,
          zIndex: panelCount + 1
        });

        gsap.to(incomingPanel, {
          yPercent: 0,
          duration: 0.85,
          ease: "back.out(0.9)",
          onComplete: () => {
            currentIndex = nextIndex;
            setPanelState(currentIndex);
            isTransitioning = false;
          }
        });
      } else {
        gsap.set(incomingPanel, {
          autoAlpha: 1,
          yPercent: 0,
          zIndex: currentIndex
        });

        gsap.set(outgoingPanel, {
          autoAlpha: 1,
          yPercent: 0,
          zIndex: panelCount + 1
        });

        gsap.to(outgoingPanel, {
          yPercent: 100,
          duration: 0.85,
          ease: "back.out(0.9)",
          onComplete: () => {
            currentIndex = nextIndex;
            setPanelState(currentIndex);
            isTransitioning = false;
          }
        });
      }
    };

    setPanelState(0);

    const trigger = ScrollTrigger.create({
      trigger: pinWrap,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (self) => {
        const nextIndex = Math.min(
          panelCount - 1,
          Math.floor(self.progress * panelCount)
        );

        if (nextIndex !== currentIndex) {
          animateToPanel(nextIndex);
        }
      }
    });

    return () => {
      trigger.kill();
      gsap.killTweensOf(panels);
    };
  });
};

window.addEventListener("load", () => {
  scrollToPageTop("auto");
  setupExperienceAnimation();
  updateActiveHeaderLink();
});

window.addEventListener("pageshow", () => {
  scrollToPageTop("auto");
  updateActiveHeaderLink();
});
