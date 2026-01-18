// Initialisation des tooltips Bootstrap
const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
const tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
  return new bootstrap.Tooltip(tooltipTriggerEl);
});

// Initialisation d'EmailJS
document.addEventListener('DOMContentLoaded', function() {
  emailjs.init('-kzh1eCzFM7fL6jYB');
  
  const timestampField = document.getElementById('formTimestamp');
  if (timestampField) {
    timestampField.value = Date.now();
  }
});

// Animation au scroll
window.addEventListener('scroll', function() {
  const navbar = document.querySelector('.navbar');
  if (window.scrollY > 100) {
    navbar.classList.add('navbar-scrolled');
  } else {
    navbar.classList.remove('navbar-scrolled');
  }
});

// Smooth scroll pour les ancres
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    e.preventDefault();
    
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      window.scrollTo({
        top: targetElement.offsetTop - 70,
        behavior: 'smooth'
      });
    }
  });
});

// Fonctions utilitaires
function sanitizeInput(input) {
  return input.replace(/<script[^>]*>.*?<\/script>/gi, '')
              .replace(/<[^>]*>/g, '')
              .replace(/javascript:/gi, '')
              .replace(/on\w+=/gi, '')
              .trim();
}

function validateEmail(email) {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email) && email.length <= 254;
}

function validatePhone(phone) {
  if (!phone) return true;
  const phoneRegex = /^[+]?[0-9\s\-\(\)]{8,20}$/;
  return phoneRegex.test(phone);
}

function validateName(name) {
  const nameRegex = /^[A-Za-zÀ-ÿ\s]{2,100}$/;
  return nameRegex.test(name);
}

// Validation et soumission du formulaire
const form = document.getElementById('formInscription');
const formMessage = document.getElementById('formMessage');

if(form) {
  // Character counter for motivation field
  const motivationField = document.getElementById('motivation');
  const motivationCounter = document.getElementById('motivationCount');
  if (motivationField && motivationCounter) {
    motivationField.addEventListener('input', function() {
      let count = this.value.length;
      if (count > 500) {
        this.value = this.value.substring(0, 500);
        count = 500;
      }
      motivationCounter.textContent = count;
    });
  }
  

  // Enhanced real-time validation 
  const inputs = form.querySelectorAll('input, select, textarea');
  inputs.forEach(input => {
    input.addEventListener('blur', validateField);
    input.addEventListener('input', clearFieldError);
  });

  // Soumission du formulaire
  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    // Récupérer les données du formulaire AVANT la vérification
    const formData = new FormData(form);
    const formValues = Object.fromEntries(formData.entries());

    // Vérification simple
    if (!formValues.prenom || !formValues.nom || !formValues.email) {
      showMessage("Veuillez remplir tous les champs obligatoires.", "danger");
      return;
    }

    // Désactivation du bouton et spinner
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span>Envoi...`;

    try {
      // Générer une date d'entretien
      const interviewDate = new Date();
      interviewDate.setDate(interviewDate.getDate() + 2);
      interviewDate.setHours(10, 0, 0, 0);
      const formattedDate = interviewDate.toLocaleDateString('fr-FR', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        hour: '2-digit',
        minute: '2-digit'
      });

      // Paramètres pour l'email
      const emailParams = {
        prenom: sanitizeInput(formValues.prenom),
        nom: sanitizeInput(formValues.nom),
        email: sanitizeInput(formValues.email),
        telephone: formValues.telephone ? sanitizeInput(formValues.telephone) : 'Non renseigné',
        formule: sanitizeInput(formValues.formule),
        motivation: sanitizeInput(formValues.motivation),
        date_entretien: formattedDate,
        to_email: sanitizeInput(formValues.email)
      };

      // Envoyer l'email de confirmation via EmailJS
      const emailResult = await emailjs.send(
        'service_5cp9z6u', 
        'template_sdkzh43', 
        emailParams,
        'Oe8-0UDEZivZKVgLu' 
      );
      console.log('Email envoyé:', emailResult);

      // Afficher le résultat
      showMessage(
        `🎉 Inscription confirmée ! Un email a été envoyé à ${formValues.email}.`, 
        'success'
      );
      form.reset();
      setTimeout(() => {
        const modal = bootstrap.Modal.getInstance(document.getElementById('inscriptionModal'));
        if (modal) modal.hide();
      }, 3000);

    } catch (error) {
      console.error('Erreur:', error);
      showMessage(
        error.message || 'Une erreur est survenue. Veuillez réessayer.', 
        'danger'
      );
    } finally {
      submitBtn.innerHTML = originalText;
      submitBtn.disabled = false;
    }
  });
}

// Fonction de validation des champs
function validateField(e) {
  const field = e.target;
  const value = field.value.trim();
  let isValid = true;
  let errorMessage = '';

  // Supprimer les anciens messages d'erreur
  clearFieldError(e);

  // Validation selon le type de champ
  switch(field.type) {
    case 'email':
      if (!value) {
        errorMessage = 'L\'email est requis';
        isValid = false;
      } else if (!validateEmail(value)) {
        errorMessage = 'Veuillez entrer un email valide';
        isValid = false;
      }
      break;
    
    case 'tel':
      if (value && !validatePhone(value)) {
        errorMessage = 'Veuillez entrer un numéro de téléphone valide';
        isValid = false;
      }
      break;
    
    case 'checkbox':
      if (!field.checked) {
        errorMessage = 'Vous devez accepter les conditions';
        isValid = false;
      }
      break;
    case 'number':
      if (field.name === 'duree' && (!value || Number(value) < 2)) {
        errorMessage = 'Veuillez entrer une durée d\'engagement d\'au moins 2 mois';
        isValid = false;
      }
      break;
    
    default:
      if (field.hasAttribute('required') && !value) {
        errorMessage = 'Ce champ est requis';
        isValid = false;
      } else if (field.name === 'motivation' && value.length < 10) {
        errorMessage = 'Veuillez détailler votre motivation (minimum 10 caractères)';
        isValid = false;
      }
  }

  // Afficher l'erreur si nécessaire
  if (!isValid) {
    showFieldError(field, errorMessage);
  }

  return isValid;
}

// Fonction pour afficher les erreurs de champ
function showFieldError(field, message) {
  field.classList.add('is-invalid');
  
  // Créer le message d'erreur
  const errorDiv = document.createElement('div');
  errorDiv.className = 'invalid-feedback';
  errorDiv.textContent = message;
  
  // Insérer après le champ
  field.parentNode.appendChild(errorDiv);
}

// Fonction pour effacer les erreurs de champ
function clearFieldError(e) {
  const field = e.target;
  field.classList.remove('is-invalid');
  
  // Supprimer le message d'erreur
  const errorDiv = field.parentNode.querySelector('.invalid-feedback');
  if (errorDiv) {
    errorDiv.remove();
  }
}

// Fonction pour afficher les messages généraux
function showMessage(message, type) {
  if (formMessage) {
    formMessage.className = `alert alert-${type} alert-dismissible fade show`;
    formMessage.innerHTML = `
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    `;
    formMessage.classList.remove('d-none');
    
    // Auto-fermeture après 5 secondes
    setTimeout(() => {
      formMessage.classList.add('d-none');
    }, 5000);
  }
}

// Animation des éléments au scroll
document.querySelectorAll('.animate-on-scroll').forEach(function(el){
  function onScroll(){
    const rect = el.getBoundingClientRect();
    if(rect.top < window.innerHeight - 60){
      el.classList.add('visible');
      window.removeEventListener('scroll', onScroll);
    }
  }
  window.addEventListener('scroll', onScroll);
  onScroll();
});

// [Le reste de votre code existant (coursData, renderCoursCards, etc.) reste inchangé]

// Remplissage automatique du champ formule dans le modal d'inscription
document.querySelectorAll('[data-bs-target="#inscriptionModal"][data-formule]').forEach(btn => {
  btn.addEventListener('click', function() {
    const formule = this.getAttribute('data-formule');
    const formuleField = document.getElementById('formule');
    if (formuleField) formuleField.value = formule;
  });
});

// Compteur de caractères pour le textarea motivation
document.addEventListener('DOMContentLoaded', function() {
    const motivationTextarea = document.getElementById('motivation');
    const charCountSpan = document.getElementById('charCount');
    
    if (motivationTextarea && charCountSpan) {
        motivationTextarea.addEventListener('input', function() {
            const currentLength = this.value.length;
            charCountSpan.textContent = currentLength;
            
            // Changer la couleur selon la limite
            if (currentLength > 450) {
                charCountSpan.style.color = '#dc3545'; // Rouge
            } else if (currentLength > 400) {
                charCountSpan.style.color = '#fd7e14'; // Orange
            } else {
                charCountSpan.style.color = '#6c757d'; // Gris
            }
        });
    }
    
    // Amélioration de l'accessibilité du modal
    const inscriptionModal = document.getElementById('inscriptionModal');
    if (inscriptionModal) {
        inscriptionModal.addEventListener('shown.bs.modal', function() {
            const firstInput = inscriptionModal.querySelector('input[type="text"]');
            if (firstInput) {
                firstInput.focus();
            }
        });
    }
    
    // Validation en temps réel des champs
    const formInputs = document.querySelectorAll('#formInscription input, #formInscription select, #formInscription textarea');
    formInputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
    });
    
    function validateField(field) {
        const isValid = field.checkValidity();
        
        if (isValid) {
            field.classList.remove('is-invalid');
            field.classList.add('is-valid');
        } else {
            field.classList.remove('is-valid');
            field.classList.add('is-invalid');
        }
    }
    
    // Gestion de la soumission du formulaire
    const formInscription = document.getElementById('formInscription');
    if (formInscription) {
        formInscription.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Validation complète du formulaire
            const isFormValid = this.checkValidity();
            
            if (isFormValid) {
                // Simuler l'envoi (à remplacer par votre logique d'envoi)
                const submitBtn = this.querySelector('button[type="submit"]');
                const originalText = submitBtn.textContent;
                
                submitBtn.disabled = true;
                submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Envoi en cours...';
                
                // Simulation d'envoi
                setTimeout(() => {
                    alert('Inscription envoyée avec succès !');
                    submitBtn.disabled = false;
                    submitBtn.textContent = originalText;
                    
                    // Fermer le modal
                    const modal = bootstrap.Modal.getInstance(document.getElementById('inscriptionModal'));
                    if (modal) {
                        modal.hide();
                    }
                    
                    // Réinitialiser le formulaire
                    this.reset();
                    
                    // Réinitialiser le compteur
                    if (charCountSpan) {
                        charCountSpan.textContent = '0';
                        charCountSpan.style.color = '#6c757d';
                    }
                }, 2000);
            } else {
                // Afficher les erreurs de validation
                this.classList.add('was-validated');
            }
        });
    }
});

// Fonction pour afficher la notification "Bientôt disponible!"
function showComingSoon(event) {
    event.preventDefault();
    
    // Créer le toast dynamiquement
    const toastContainer = document.getElementById('toast-container') || createToastContainer();
    
    const toastHtml = `
        <div class="toast align-items-center text-white bg-orange border-0" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body fw-semibold">
                    <i class="fas fa-clock me-2"></i>
                    Bientôt disponible !
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    `;
    
    toastContainer.insertAdjacentHTML('beforeend', toastHtml);
    
    // Initialiser et afficher le toast
    const toastElement = toastContainer.lastElementChild;
    const toast = new bootstrap.Toast(toastElement, {
        autohide: true,
        delay: 3000
    });
    
    toast.show();
    
    // Supprimer le toast après qu'il soit caché
    toastElement.addEventListener('hidden.bs.toast', function() {
        this.remove();
    });
}

// Créer le conteneur de toast s'il n'existe pas
function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
}

document.querySelectorAll('a[data-coming-soon]').forEach(anchor => {
  anchor.addEventListener('click', showComingSoon);
});

// ===== LAZY LOADING POUR LES IMAGES =====
document.addEventListener('DOMContentLoaded', function() {
  // Lazy loading avec Intersection Observer
  const imageObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const img = entry.target;
        if (img.dataset.src) {
          img.src = img.dataset.src;
          img.classList.add('loaded');
          img.removeAttribute('data-src');
          observer.unobserve(img);
        }
      }
    });
  }, {
    rootMargin: '50px 0px',
    threshold: 0.1
  });

  // Observer toutes les images avec data-src
  document.querySelectorAll('img[data-src]').forEach(img => {
    imageObserver.observe(img);
  });

  // Lazy loading pour les éléments généraux
  const lazyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('loaded');
      }
    });
  }, {
    rootMargin: '30px 0px',
    threshold: 0.1
  });

  document.querySelectorAll('.lazy-load').forEach(el => {
    lazyObserver.observe(el);
  });
});

// ===== ANIMATIONS AVANCÉES AU SCROLL =====
function initAdvancedAnimations() {
  const animationObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        const element = entry.target;
        
        // Ajouter un délai basé sur l'index pour un effet en cascade
        setTimeout(() => {
          element.classList.add('visible');
          
          // Animations spécifiques selon le type d'élément
          if (element.classList.contains('pricing-card')) {
            element.classList.add('scale-in');
          } else if (element.classList.contains('testimonial-card')) {
            element.classList.add('fade-in-up');
          } else if (element.classList.contains('service-card')) {
            element.classList.add('fade-in-left');
          } else if (element.classList.contains('company-logo-card')) {
            element.classList.add('fade-in-right');
          } else {
            element.classList.add('fade-in-up');
          }
        }, index * 100);
      }
    });
  }, {
    rootMargin: '0px 0px -50px 0px',
    threshold: 0.15
  });

  // Observer tous les éléments avec animation
  document.querySelectorAll('.animate-on-scroll').forEach(el => {
    animationObserver.observe(el);
  });
}

// ===== ANIMATIONS INTERACTIVES =====
function initInteractiveAnimations() {
  // Animation des cartes au hover
  document.querySelectorAll('.pricing-card, .service-card, .testimonial-card').forEach(card => {
    card.addEventListener('mouseenter', function() {
      this.classList.add('hover-lift');
    });
    
    card.addEventListener('mouseleave', function() {
      this.classList.remove('hover-lift');
    });
  });

  // Animation des boutons
  document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      // Effet ripple
      const ripple = document.createElement('span');
      const rect = this.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const x = e.clientX - rect.left - size / 2;
      const y = e.clientY - rect.top - size / 2;
      
      ripple.style.width = ripple.style.height = size + 'px';
      ripple.style.left = x + 'px';
      ripple.style.top = y + 'px';
      ripple.classList.add('ripple');
      
      this.appendChild(ripple);
      
      setTimeout(() => {
        ripple.remove();
      }, 600);
    });
  });

  // Animation du scroll top button
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.pageYOffset > 300) {
        scrollTopBtn.style.display = 'flex';
        scrollTopBtn.classList.add('fade-in-up');
      } else {
        scrollTopBtn.style.display = 'none';
        scrollTopBtn.classList.remove('fade-in-up');
      }
    });

    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }
}

// ===== ANIMATIONS DE TYPING POUR LES TITRES =====
function initTypingAnimation() {
  const typingElements = document.querySelectorAll('[data-typing]');
  
  typingElements.forEach(element => {
    const text = element.textContent;
    const speed = parseInt(element.dataset.typingSpeed) || 50;
    element.textContent = '';
    element.style.borderRight = '2px solid #FF7A00';
    
    let i = 0;
    const typeWriter = () => {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        setTimeout(typeWriter, speed);
      } else {
        // Clignotement du curseur
        setInterval(() => {
          element.style.borderRight = element.style.borderRight === '2px solid transparent' 
            ? '2px solid #FF7A00' 
            : '2px solid transparent';
        }, 500);
      }
    };
    
    // Démarrer l'animation quand l'élément est visible
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          typeWriter();
          observer.unobserve(entry.target);
        }
      });
    });
    
    observer.observe(element);
  });
}

// ===== PARALLAX EFFECT =====
function initParallaxEffect() {
  const parallaxElements = document.querySelectorAll('[data-parallax]');
  
  if (parallaxElements.length > 0) {
    window.addEventListener('scroll', () => {
      const scrolled = window.pageYOffset;
      
      parallaxElements.forEach(element => {
        const rate = scrolled * (parseFloat(element.dataset.parallax) || -0.5);
        element.style.transform = `translateY(${rate}px)`;
      });
    });
  }
}

// ===== AMÉLIORATION DU FORMULAIRE AVEC ANIMATIONS =====
function enhanceFormAnimations() {
  const form = document.getElementById('formInscription');
  if (!form) return;

  // Animation des champs au focus
  const formFields = form.querySelectorAll('input, select, textarea');
  formFields.forEach(field => {
    field.addEventListener('focus', function() {
      this.parentElement.classList.add('field-focused');
      this.classList.add('scale-in');
    });
    
    field.addEventListener('blur', function() {
      this.parentElement.classList.remove('field-focused');
      this.classList.remove('scale-in');
    });
  });

  // Animation de soumission
  form.addEventListener('submit', function(e) {
    const submitBtn = this.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.classList.add('pulse-animation');
      
      setTimeout(() => {
        submitBtn.classList.remove('pulse-animation');
      }, 2000);
    }
  });
}

// ===== COMPTEUR ANIMÉ =====
function initCounterAnimation() {
  const counters = document.querySelectorAll('[data-counter]');
  
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        const target = parseInt(counter.dataset.counter);
        const duration = parseInt(counter.dataset.duration) || 2000;
        const increment = target / (duration / 16);
        
        let current = 0;
        const updateCounter = () => {
          current += increment;
          if (current < target) {
            counter.textContent = Math.floor(current);
            requestAnimationFrame(updateCounter);
          } else {
            counter.textContent = target;
          }
        };
        
        updateCounter();
        counterObserver.unobserve(counter);
      }
    });
  });
  
  counters.forEach(counter => {
    counterObserver.observe(counter);
  });
}

// ===== INITIALISATION =====
document.addEventListener('DOMContentLoaded', function() {
  // Initialiser toutes les animations
  initAdvancedAnimations();
  initInteractiveAnimations();
  initTypingAnimation();
  initParallaxEffect();
  enhanceFormAnimations();
  initCounterAnimation();
  
  // Animation de chargement de la page
  document.body.classList.add('page-loaded');
  
  // Smooth scroll amélioré
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        
        // Animation de highlight sur la cible
        target.classList.add('highlight-target');
        setTimeout(() => {
          target.classList.remove('highlight-target');
        }, 2000);
      }
    });
  });
});

// Style CSS pour l'effet ripple (à ajouter dynamiquement)
const rippleStyle = document.createElement('style');
rippleStyle.textContent = `
  .ripple {
    position: absolute;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.6);
    transform: scale(0);
    animation: ripple-animation 0.6s linear;
    pointer-events: none;
  }
  
  @keyframes ripple-animation {
    to {
      transform: scale(4);
      opacity: 0;
    }
  }
  
  .highlight-target {
    animation: highlight 2s ease-in-out;
  }
  
  @keyframes highlight {
    0%, 100% { background-color: transparent; }
    50% { background-color: rgba(255, 122, 0, 0.1); }
  }
  
  .page-loaded {
    animation: pageLoad 0.8s ease-out;
  }
  
  @keyframes pageLoad {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }
  
  .field-focused {
    transform: scale(1.02);
    transition: transform 0.3s ease;
  }
`;
document.head.appendChild(rippleStyle);


// filepath: c:\Users\rachi\OneDrive\Desktop\StartuperSchool\js\script.js
document.querySelectorAll('#inscriptionModal input, #inscriptionModal select, #inscriptionModal textarea').forEach(el => {
  el.addEventListener('click', function(e) {
    e.stopPropagation();
  });
});