/**
 * SpektrumPracy.pl - Application Logic
 * Interactive elements, animations, signature counters and local storage simulation.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const navLinksList = document.querySelectorAll('.nav-link');
  const navCtaBtn = document.getElementById('nav-cta-btn');
  
  const signModal = document.getElementById('sign-modal');
  const closeModalBtn = document.getElementById('close-modal');
  const triggerSignButtons = document.querySelectorAll('.trigger-sign-modal');
  const petitionForm = document.getElementById('petition-form');
  
  const contactForm = document.getElementById('contact-form');
  const faqItems = document.querySelectorAll('.faq-item');
  const toastContainer = document.getElementById('toast-container');
  
  // --- Signature Counter State Management ---
  const DEFAULT_SIGNATURES = 2570;
  const TARGET_SIGNATURES = 5000;
  
  function getSignatureCount() {
    const saved = localStorage.getItem('petition_signatures');
    if (saved) {
      return parseInt(saved, 10);
    }
    localStorage.setItem('petition_signatures', DEFAULT_SIGNATURES.toString());
    return DEFAULT_SIGNATURES;
  }
  
  function updateCounters(count, animate = false) {
    const badgeCount = document.getElementById('hero-badge-count');
    const statSignatures = document.getElementById('stat-signatures');
    const progressBar = document.getElementById('progress-bar');
    
    // Percentage calculation
    const percentage = Math.min((count / TARGET_SIGNATURES) * 100, 100);
    
    if (animate) {
      // Animate signature count numbers
      animateNumber(statSignatures, parseInt(statSignatures.textContent, 10), count, 1000);
      animateNumber(badgeCount, parseInt(badgeCount.textContent, 10), count, 1000);
    } else {
      statSignatures.textContent = count;
      badgeCount.textContent = count;
    }
    
    // Update progress bar width
    progressBar.style.width = `${percentage}%`;
  }
  
  function animateNumber(element, start, end, duration) {
    if (start === end) return;
    const range = end - start;
    let current = start;
    const increment = end > start ? 1 : -1;
    const stepTime = Math.abs(Math.floor(duration / range));
    
    const timer = setInterval(() => {
      current += increment;
      element.textContent = current;
      if (current === end) {
        clearInterval(timer);
      }
    }, Math.max(stepTime, 20)); // cap interval speed to 20ms min
  }
  
  // Initialize Counters
  const currentCount = getSignatureCount();
  updateCounters(currentCount, false);
  
  // --- Sticky Navigation ---
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
  
  // --- Mobile Menu Toggle ---
  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    const isExpanded = navLinks.classList.contains('active');
    menuToggle.setAttribute('aria-label', isExpanded ? 'Zamknij menu' : 'Otwórz menu');
    menuToggle.innerHTML = isExpanded ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
  });
  
  // Close mobile menu on link click
  navLinksList.forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
      menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
    });
  });
  
  // --- Scroll Reveal Animations ---
  const fadeElements = document.querySelectorAll('.fade-in');
  
  const revealOnScroll = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // Stop observing once animated
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });
  
  fadeElements.forEach(el => revealOnScroll.observe(el));
  
  // --- FAQ Accordion ---
  faqItems.forEach(item => {
    const questionButton = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    
    questionButton.addEventListener('click', () => {
      const isActive = item.classList.contains('active');
      
      // Close all other accordion items
      faqItems.forEach(otherItem => {
        if (otherItem !== item) {
          otherItem.classList.remove('active');
          otherItem.querySelector('.faq-answer').style.maxHeight = null;
        }
      });
      
      // Toggle current item
      if (isActive) {
        item.classList.remove('active');
        answer.style.maxHeight = null;
      } else {
        item.classList.add('active');
        // Set dynamic height for transition
        answer.style.maxHeight = answer.scrollHeight + 'px';
      }
    });
  });
  
  // --- Toast Notification System ---
  function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-info';
    toast.innerHTML = `
      <i class="fa-solid ${icon}"></i>
      <span>${message}</span>
    `;
    
    toastContainer.appendChild(toast);
    
    // Trigger entrance animation
    setTimeout(() => toast.classList.add('active'), 100);
    
    // Remove Toast after 4s
    setTimeout(() => {
      toast.classList.remove('active');
      // wait for transition to end before deleting
      setTimeout(() => toast.remove(), 400);
    }, 4000);
  }
  
  // --- Modal Operations (Sign Petition) ---
  function openModal() {
    signModal.classList.add('active');
    signModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Disable page scrolling
  }
  
  function closeModal() {
    signModal.classList.remove('active');
    signModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; // Re-enable page scrolling
  }
  
  triggerSignButtons.forEach(btn => btn.addEventListener('click', openModal));
  navCtaBtn.addEventListener('click', openModal);
  closeModalBtn.addEventListener('click', closeModal);
  
  // Close modal when clicking on backdrop overlay
  signModal.addEventListener('click', (e) => {
    if (e.target === signModal) {
      closeModal();
    }
  });
  
  // ESC key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && signModal.classList.contains('active')) {
      closeModal();
    }
  });
  
  // --- Form Submissions ---
  
  // 1. Petition Sign Form
  petitionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const submitBtn = petitionForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    
    // Loading indicator state
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Przetwarzanie...';
    
    // Simulate API request delay
    setTimeout(() => {
      const count = getSignatureCount();
      const newCount = count + 1;
      
      // Save state
      localStorage.setItem('petition_signatures', newCount.toString());
      
      // Update counters in UI with animations
      updateCounters(newCount, true);
      
      // Reset button & form
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
      petitionForm.reset();
      
      // Close modal & notify
      closeModal();
      showToast('Dziękujemy! Twój podpis został pomyślnie zarejestrowany.');
    }, 1200);
  });
  
  // 2. Contact Form
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    
    const name = document.getElementById('contact-name').value;
    const email = document.getElementById('contact-email').value;
    const message = document.getElementById('contact-message').value;
    
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Wysyłanie...';
    
    fetch('https://formsubmit.co/ajax/martgant@gmail.com', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        "Imię i Nazwisko": name,
        "Email nadawcy": email,
        "Wiadomość": message,
        _subject: 'Nowa wiadomość ze strony SpektrumPracy.pl',
        _cc: 'marcin-gantkowski@outlook.com',
        _captcha: 'false'
      })
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Błąd wysyłania');
      }
      return response.json();
    })
    .then(data => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
      contactForm.reset();
      showToast('Wiadomość wysłana! Skontaktujemy się z Tobą wkrótce.');
    })
    .catch(error => {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
      showToast('Wystąpił błąd podczas wysyłania wiadomości. Spróbuj ponownie.', 'error');
    });
  });
  
  // --- Sharing & Social Media Integrations ---
  const shareData = {
    title: 'Petycja: Wsparcie osób w spektrum autyzmu na rynku pracy',
    text: 'Zebraliśmy już ponad 2570 podpisów o dostosowanie rekrutacji i centra wsparcia dla osób w spektrum. Podpisz petycję!',
    url: window.location.href
  };
  
  // Copy link
  document.getElementById('share-copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareData.url);
      showToast('Link został skopiowany do schowka!', 'info');
    } catch (err) {
      showToast('Nie udało się skopiować linku.', 'info');
    }
  });
  
  // Facebook share
  document.getElementById('share-facebook').addEventListener('click', () => {
    const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareData.url)}`;
    window.open(url, '_blank', 'width=600,height=400');
  });
  
  // LinkedIn share
  document.getElementById('share-linkedin').addEventListener('click', () => {
    const url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareData.url)}`;
    window.open(url, '_blank', 'width=600,height=400');
  });
  
  // Twitter share
  document.getElementById('share-twitter').addEventListener('click', () => {
    const url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareData.text)}&url=${encodeURIComponent(shareData.url)}`;
    window.open(url, '_blank', 'width=600,height=400');
  });
});
