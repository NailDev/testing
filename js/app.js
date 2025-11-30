class TextAnimator {
  constructor(element, texts, speed = 100) {
    this.element = element;
    this.texts = texts;
    this.speed = speed;
    this.textIndex = 0;
    this.charIndex = 0;
    this.isDeleting = false;
    this.type();
  }

  type() {
    const currentText = this.texts[this.textIndex];

    if (this.isDeleting) {
      this.element.textContent = currentText.substring(0, this.charIndex - 1);
      this.charIndex--;
    } else {
      this.element.textContent = currentText.substring(0, this.charIndex + 1);
      this.charIndex++;
    }

    if (!this.isDeleting && this.charIndex === currentText.length) {
      setTimeout(() => (this.isDeleting = true), 1000);
    } else if (this.isDeleting && this.charIndex === 0) {
      this.isDeleting = false;
      this.textIndex = (this.textIndex + 1) % this.texts.length;
    }

    setTimeout(
      () => this.type(),
      this.isDeleting ? this.speed / 2 : this.speed
    );
  }
}
document.addEventListener("DOMContentLoaded", function () {
  const texts = [
    "быстрое действие",
    "надежное решение",
    "проверенное средство",
    "эффективная помощь",
  ];

  const typedElement = document.querySelector(".typed-text");
  new TextAnimator(typedElement, texts, 100);
});

class WorkingCarousel {
  constructor(container) {
    this.container = container;
    this.items = Array.from(
      container.querySelectorAll(".unit-goods__list-item")
    );
    this.list = container.querySelector(".unit-goods__list");
    this.prevBtn = container.querySelector(".b-swiper-controls__control--prev");
    this.nextBtn = container.querySelector(".b-swiper-controls__control--next");
    this.currentIndex = 0;
    this.isAnimating = false;

    this.init();
  }

  init() {
    this.setupLayout();
    this.bindEvents();
    this.updateControls();
    this.addProgressIndicators();
  }

  setupLayout() {
    this.updateItemWidth();
    this.updatePosition();
  }

  updateItemWidth() {
    const itemsPerView = this.getVisibleItems();
    const itemWidth = 100 / itemsPerView;

    this.items.forEach((item) => {
      item.style.flex = `0 0 ${itemWidth}%`;
    });
  }

  getVisibleItems() {
    const width = window.innerWidth;
    if (width < 768) return 1;
    if (width < 1024) return 2;
    return 3;
  }

  bindEvents() {
    this.prevBtn?.addEventListener("click", () => this.prev());
    this.nextBtn?.addEventListener("click", () => this.next());

    this.setupTouchEvents();

    document.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") this.prev();
      if (e.key === "ArrowRight") this.next();
    });

    window.addEventListener("resize", () => this.handleResize());
  }

  setupTouchEvents() {
    let startX = 0;
    let currentX = 0;
    let isSwiping = false;

    const handleStart = (e) => {
      startX = e.type.includes("mouse") ? e.pageX : e.touches[0].pageX;
      currentX = startX;
      isSwiping = true;
      this.list.style.transition = "none";
    };

    const handleMove = (e) => {
      if (!isSwiping) return;

      currentX = e.type.includes("mouse") ? e.pageX : e.touches[0].pageX;
      const diff = currentX - startX;

      if (Math.abs(diff) > 10) {
        const translateX =
          -this.currentIndex * (100 / this.getVisibleItems()) +
          (diff / this.list.offsetWidth) * 100;
        this.list.style.transform = `translateX(${translateX}%)`;
      }
    };

    const handleEnd = () => {
      if (!isSwiping) return;

      isSwiping = false;
      this.list.style.transition = `transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)`;

      const diff = currentX - startX;
      const swipeThreshold = 50;

      if (Math.abs(diff) > swipeThreshold) {
        if (diff > 0) {
          this.prev();
        } else {
          this.next();
        }
      } else {
        this.updatePosition();
      }
    };

    this.list.addEventListener("mousedown", handleStart);
    document.addEventListener("mousemove", handleMove);
    document.addEventListener("mouseup", handleEnd);

    this.list.addEventListener("touchstart", handleStart, { passive: true });
    document.addEventListener("touchmove", handleMove, { passive: true });
    document.addEventListener("touchend", handleEnd);
  }

  next() {
    if (this.isAnimating) return;

    const maxIndex = this.items.length - this.getVisibleItems();
    if (this.currentIndex < maxIndex) {
      this.isAnimating = true;
      this.currentIndex++;
      this.slideTo(this.currentIndex);
    }
  }

  prev() {
    if (this.isAnimating) return;

    if (this.currentIndex > 0) {
      this.isAnimating = true;
      this.currentIndex--;
      this.slideTo(this.currentIndex);
    }
  }

  slideTo(index) {
    this.currentIndex = Math.max(
      0,
      Math.min(index, this.items.length - this.getVisibleItems())
    );

    this.list.style.transition = `transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
    this.updatePosition();
    this.updateControls();
    this.updateProgressIndicators();

    setTimeout(() => {
      this.isAnimating = false;
    }, 500);
  }

  updatePosition() {
    const translateX = -this.currentIndex * (100 / this.getVisibleItems());
    this.list.style.transform = `translateX(${translateX}%)`;
  }

  updateControls() {
    const maxIndex = this.items.length - this.getVisibleItems();

    if (this.currentIndex === 0) {
      this.prevBtn.classList.add("swiper-button-disabled");
    } else {
      this.prevBtn.classList.remove("swiper-button-disabled");
    }

    if (this.currentIndex >= maxIndex) {
      this.nextBtn.classList.add("swiper-button-disabled");
    } else {
      this.nextBtn.classList.remove("swiper-button-disabled");
    }
  }

  addProgressIndicators() {
    const progressContainer = document.createElement("div");
    progressContainer.className = "carousel-progress";

    const totalSlides = Math.ceil(this.items.length / this.getVisibleItems());
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement("div");
      dot.className = `progress-dot ${i === 0 ? "active" : ""}`;
      dot.addEventListener("click", () => {
        this.slideTo(i * this.getVisibleItems());
      });
      progressContainer.appendChild(dot);
    }

    this.container.appendChild(progressContainer);
    this.progressDots = progressContainer.querySelectorAll(".progress-dot");
  }

  updateProgressIndicators() {
    if (!this.progressDots) return;

    const activeDot = Math.floor(this.currentIndex / this.getVisibleItems());
    this.progressDots.forEach((dot, index) => {
      dot.classList.toggle("active", index === activeDot);
    });
  }

  handleResize() {
    this.updateItemWidth();
    this.updatePosition();
    this.updateControls();
  }
}

document.addEventListener("DOMContentLoaded", function () {
  const goodsContainer = document.querySelector(".unit-goods");

  if (goodsContainer) {
    const carousel = new WorkingCarousel(goodsContainer);
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const cards = document.querySelectorAll(".unit-product");

  cards.forEach((card) => {
    card.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-5px)";
    });

    card.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0)";
    });
  });
});

// рпрпр

class ContactAnimations {
  constructor() {
    this.init();
  }

  init() {
    this.setupButtonEffects();
    this.setupScrollAnimation();
  }

  setupButtonEffects() {
    const buttons = document.querySelectorAll(".sec4-btn");

    buttons.forEach((btn) => {
      btn.addEventListener("mouseenter", function () {
        this.style.transform = "translateY(-3px) scale(1.02)";
      });

      btn.addEventListener("mouseleave", function () {
        this.style.transform = "translateY(0) scale(1)";
      });

      btn.addEventListener("mousedown", function () {
        this.style.transform = "translateY(-1px) scale(0.98)";
      });

      btn.addEventListener("mouseup", function () {
        this.style.transform = "translateY(-3px) scale(1.02)";
      });
    });
  }

  setupScrollAnimation() {
    const observerOptions = {
      threshold: 0.3,
      rootMargin: "0px 0px -50px 0px",
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.opacity = "1";
          entry.target.style.transform = "translateY(0)";
        }
      });
    }, observerOptions);

    const animatedElements = document.querySelectorAll(
      ".sec4-title, .sec4-subtitle, .sec4-actions, .sec4-feature"
    );
    animatedElements.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translateY(30px)";
      el.style.transition = "all 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94)";
      observer.observe(el);
    });
  }
}

document.addEventListener("DOMContentLoaded", function () {
  new ContactAnimations();
});

document.addEventListener("DOMContentLoaded", function () {
  const tgBtn = document.querySelector('a[href*="t.me"]');
  if (tgBtn) {
    tgBtn.addEventListener("click", function (e) {
      e.preventDefault();
      const tgUrl = this.href;

      console.log("Telegram link clicked");

      window.open(tgUrl, "_blank", "noopener,noreferrer");
    });
  }
});

class BurgerMenu {
  constructor() {
    this.burger = document.querySelector(".burger");
    this.navbar = document.querySelector(".navbar");
    this.overlay = document.querySelector(".mobile-overlay");
    this.isOpen = false;

    this.init();
  }

  init() {
    this.bindEvents();
  }

  bindEvents() {
    this.burger.addEventListener("click", () => this.toggleMenu());

    this.overlay.addEventListener("click", () => this.closeMenu());

    const navLinks = document.querySelectorAll(".navbar .nav");
    navLinks.forEach((link) => {
      link.addEventListener("click", () => this.closeMenu());
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.isOpen) {
        this.closeMenu();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 768 && this.isOpen) {
        this.closeMenu();
      }
    });
  }

  toggleMenu() {
    if (this.isOpen) {
      this.closeMenu();
    } else {
      this.openMenu();
    }
  }

  openMenu() {
    this.burger.classList.add("active");
    this.navbar.classList.add("active");
    this.overlay.classList.add("active");
    document.body.style.overflow = "hidden";
    this.isOpen = true;

    const navItems = document.querySelectorAll(".navbar .nav");
    navItems.forEach((item, index) => {
      item.style.transitionDelay = `${index * 0.1}s`;
      item.style.transform = "translateX(-20px)";
      item.style.opacity = "0";

      setTimeout(() => {
        item.style.transform = "translateX(0)";
        item.style.opacity = "1";
      }, 50);
    });
  }

  closeMenu() {
    this.burger.classList.remove("active");
    this.navbar.classList.remove("active");
    this.overlay.classList.remove("active");
    document.body.style.overflow = "";
    this.isOpen = false;

    const navItems = document.querySelectorAll(".navbar .nav");
    navItems.forEach((item) => {
      item.style.transitionDelay = "0s";
      item.style.transform = "";
      item.style.opacity = "";
    });
  }
}

document.addEventListener("DOMContentLoaded", function () {
  new BurgerMenu();
});
