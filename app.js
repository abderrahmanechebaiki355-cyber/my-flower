/**
 * BATOUL BACCALAUREATE CELEBRATION WEBSITE
 * Premium Futuristic Matte Interactive Experience
 * Main Application Script - LTR English with Touch/Mobile support
 */

document.addEventListener('DOMContentLoaded', () => {
  
  // ==========================================================================
  // 1. STATE & INITIALIZATION
  // ==========================================================================
  const state = {
    clickedFlowers: new Set(),
    isMusicPlaying: false,
    mouseX: -1000, // Place off-screen initially
    mouseY: -1000,
    cursorX: 0,
    cursorY: 0,
    isTouchDevice: 'ontouchstart' in window || navigator.maxTouchPoints > 0,
    isDesktop: window.matchMedia('(pointer: fine)').matches
  };

  // DOM Elements
  const preloader = document.getElementById('preloader');
  const bgMusic = document.getElementById('bg-music');
  const audioBtn = document.getElementById('audio-btn');
  const audioStatus = document.getElementById('audio-status');
  const startBtn = document.getElementById('start-btn');
  
  const customCursor = document.getElementById('custom-cursor');
  const cursorDot = customCursor ? customCursor.querySelector('.cursor-dot') : null;
  const cursorRing = customCursor ? customCursor.querySelector('.cursor-ring') : null;

  const noteModal = document.getElementById('note-modal');
  const noteTextContent = document.getElementById('note-text-content');
  const closeModalBtn = document.getElementById('close-modal-btn');

  const letterModal = document.getElementById('letter-modal');
  const letterModalContent = document.getElementById('letter-modal-content');
  const closeLetterModalBtn = document.getElementById('close-letter-modal-btn');

  const secretGarden = document.getElementById('secret-garden');
  const closeGardenBtn = document.getElementById('close-garden-btn');

  // Dismiss Preloader
  window.addEventListener('load', () => {
    setTimeout(() => {
      preloader.style.opacity = '0';
      setTimeout(() => {
        preloader.style.display = 'none';
      }, 800);
    }, 1200);
  });


  // ==========================================================================
  // 2. CANVAS PETAL ENGINE (HIGH PERFORMANCE PARTICLE SYSTEM)
  // ==========================================================================
  const canvas = document.getElementById('petal-canvas');
  const ctx = canvas.getContext('2d');
  let petals = [];
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  // Track Resize
  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  // Petal Class
  class Petal {
    constructor(x, y, scale, speedY, speedX, isCursorSpawned = false) {
      this.x = x ?? Math.random() * width;
      this.y = y ?? (isCursorSpawned ? y : -20);
      this.scale = scale ?? (0.35 + Math.random() * 0.7);
      this.speedY = speedY ?? (1 + Math.random() * 1.8);
      this.speedX = speedX ?? (Math.random() * 1.5 - 0.75);
      this.rotation = Math.random() * 360;
      this.rotationSpeed = Math.random() * 1.5 - 0.75;
      this.opacity = isCursorSpawned ? 0.95 : (0.4 + Math.random() * 0.5);
      this.isCursorSpawned = isCursorSpawned;
      this.life = isCursorSpawned ? 100 : null; // frames to live
      this.oscillation = Math.random() * 100;
      this.oscillationSpeed = 0.01 + Math.random() * 0.02;
    }

    update() {
      // General fall behavior
      this.y += this.speedY;
      
      // Sway horizontal based on sine oscillation
      this.oscillation += this.oscillationSpeed;
      this.x += this.speedX + Math.sin(this.oscillation) * 0.45;
      
      // Rotate
      this.rotation += this.rotationSpeed;

      // Handle custom cursor-spawned life
      if (this.isCursorSpawned && this.life !== null) {
        this.life--;
        this.opacity = Math.max(0, this.life / 100);
      }

      // Check boundary reset (except cursor petals, which just die)
      if (this.y > height + 20) {
        if (this.isCursorSpawned) {
          this.life = 0;
        } else {
          this.y = -20;
          this.x = Math.random() * width;
          this.speedY = 1 + Math.random() * 1.8;
          this.speedX = Math.random() * 1.5 - 0.75;
          this.opacity = 0.4 + Math.random() * 0.5;
        }
      }
    }

    draw() {
      if (this.opacity <= 0) return;
      
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      ctx.scale(this.scale, this.scale);
      
      // Draw organic curved matte petal shape
      ctx.beginPath();
      ctx.fillStyle = `rgba(247, 200, 216, ${this.opacity * 0.85})`; // #F7C8D8 Soft Pink
      ctx.strokeStyle = `rgba(223, 165, 181, ${this.opacity * 0.35})`; // #DFA5B5 Dusty Rose
      ctx.lineWidth = 1;
      
      // Petal outline paths
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(-10, -15, -5, -30);
      ctx.quadraticCurveTo(0, -40, 5, -30);
      ctx.quadraticCurveTo(10, -15, 0, 0);
      
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  // Populate background particles
  const totalBackgroundPetals = Math.min(30, Math.floor(width / 40));
  for (let i = 0; i < totalBackgroundPetals; i++) {
    petals.push(new Petal(null, Math.random() * height));
  }

  // Burst of petals (blooming effect)
  function triggerBlossomBurst(count = 70) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        petals.push(new Petal(
          Math.random() * width,
          Math.random() * (height * 0.6) - 100, // upper screen parts
          0.4 + Math.random() * 0.7,
          1.8 + Math.random() * 2.5,
          Math.random() * 3 - 1.5
        ));
      }, i * 15);
    }
  }

  // Canvas Anim Loop
  function animate() {
    ctx.clearRect(0, 0, width, height);

    // Update and draw petals
    petals = petals.filter(p => {
      if (p.isCursorSpawned && p.life <= 0) return false;
      p.update();
      p.draw();
      return true;
    });

    requestAnimationFrame(animate);
  }
  animate();


  // ==========================================================================
  // 3. CURSOR ENGINE (WITH MOBILE TOUCH DETECTION)
  // ==========================================================================
  // Desktop mouse tracking
  window.addEventListener('mousemove', (e) => {
    state.mouseX = e.clientX;
    state.mouseY = e.clientY;

    if (state.isDesktop && customCursor) {
      const target = e.target;
      const isInteractive = target.closest('a, button, .flower-card, .envelope-wrapper, .close-modal-btn, .close-letter-modal-btn, .close-garden-btn');
      if (isInteractive) {
        customCursor.classList.add('hovering');
      } else {
        customCursor.classList.remove('hovering');
      }
    }
  });

  // Mobile touch tracking for interactives
  window.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      state.mouseX = e.touches[0].clientX;
      state.mouseY = e.touches[0].clientY;
      
      // Spawn occasional petal trails on touchmove (scaled down rate for mobile performance)
      if (Math.random() > 0.85) {
        petals.push(new Petal(
          state.mouseX,
          state.mouseY,
          0.3 + Math.random() * 0.3,
          0.8 + Math.random() * 1,
          Math.random() * 1 - 0.5,
          true
        ));
      }
    }
  }, { passive: true });

  window.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      state.mouseX = e.touches[0].clientX;
      state.mouseY = e.touches[0].clientY;
    }
  }, { passive: true });

  // Reset coordinates when fingers lift or mouse leaves window to let ambient sway resume
  window.addEventListener('touchend', () => {
    state.mouseX = -1000;
    state.mouseY = -1000;
  });
  document.addEventListener('mouseleave', () => {
    state.mouseX = -1000;
    state.mouseY = -1000;
  });

  // Smooth custom cursor positioning (Desktop only)
  if (state.isDesktop && customCursor) {
    function updateCursorPosition() {
      const dx = state.mouseX - state.cursorX;
      const dy = state.mouseY - state.cursorY;
      
      state.cursorX += dx * 0.15;
      state.cursorY += dy * 0.15;

      if (cursorDot) {
        cursorDot.style.left = `${state.mouseX}px`;
        cursorDot.style.top = `${state.mouseY}px`;
      }
      if (cursorRing) {
        cursorRing.style.left = `${state.cursorX}px`;
        cursorRing.style.top = `${state.cursorY}px`;
      }

      requestAnimationFrame(updateCursorPosition);
    }
    updateCursorPosition();

    // Spawn tiny trailing petals on desktop cursor movement
    let lastPetalTime = 0;
    window.addEventListener('mousemove', (e) => {
      const now = Date.now();
      if (now - lastPetalTime > 150) { 
        petals.push(new Petal(
          e.clientX + (Math.random() * 10 - 5),
          e.clientY + (Math.random() * 10 - 5),
          0.3 + Math.random() * 0.4,
          0.8 + Math.random() * 1,
          Math.random() * 1 - 0.5,
          true
        ));
        lastPetalTime = now;
      }
    });
  }


  // ==========================================================================
  // 4. MUSIC CONTROLS (MOBILE-COMPATIBLE AUTOPLAY TRIGGERS)
  // ==========================================================================
  function playMusic() {
    bgMusic.play().then(() => {
      state.isMusicPlaying = true;
      audioBtn.classList.add('playing');
      audioStatus.textContent = 'Pause Music';
    }).catch(err => {
      console.log("Audio play delayed: user interaction required", err);
    });
  }

  function pauseMusic() {
    bgMusic.pause();
    state.isMusicPlaying = false;
    audioBtn.classList.remove('playing');
    audioStatus.textContent = 'Play Music';
  }

  // Handle standard click/touch triggers for audio
  audioBtn.addEventListener('click', () => {
    if (state.isMusicPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  });

  startBtn.addEventListener('click', () => {
    // Scroll smoothly to garden
    const gardenSec = document.getElementById('garden');
    gardenSec.scrollIntoView({ behavior: 'smooth' });

    // Trigger flower bloom burst
    triggerBlossomBurst(80);

    // Audio Autoplay bypass
    if (!state.isMusicPlaying) {
      playMusic();
    }
  });


  // ==========================================================================
  // 5. INTERACTIVE FLOWERS (AMBIENT BREEZE & PROXIMITY TILT)
  // ==========================================================================
  const flowerCards = document.querySelectorAll('.flower-card');

  // Unified loop for flower swaying: Auto ambient sway + Proximity modifier
  function runFlowerSwayLoop() {
    const time = Date.now() * 0.0015; // smooth wave rate
    
    flowerCards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const cardCenterX = rect.left + rect.width / 2;
      const cardCenterY = rect.top + rect.height / 2;
      
      const distanceX = state.mouseX - cardCenterX;
      const distanceY = state.mouseY - cardCenterY;
      const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

      const flowerHead = card.querySelector('.flower-head');
      const flowerLeafL = card.querySelector('.leaf-left');
      const flowerLeafR = card.querySelector('.leaf-right');
      const flowerSvg = card.querySelector('.svg-flower');

      // 1. Ambient wind sway (constant gentle sway for mobile and idle states)
      let swayAngle = Math.sin(time + index * 1.5) * 3; // base 3 deg sway
      let scaleVal = 1;
      let skewVal = swayAngle * 0.15;

      // 2. Add cursor/finger proximity sway if close (under 250px)
      if (distance < 250 && state.mouseX > -1000) {
        const factor = (250 - distance) / 250;
        const proximitySway = (distanceX / 250) * 15 * factor; // up to 15 deg tilt
        
        swayAngle += proximitySway;
        scaleVal += 0.04 * factor;
        skewVal += proximitySway * 0.25;
      }

      // Apply transforms
      if (flowerHead) {
        flowerHead.style.transform = `rotate(${swayAngle}deg) scale(${scaleVal})`;
      }
      if (flowerLeafL) {
        flowerLeafL.style.transform = `rotate(${swayAngle * -0.4}deg)`;
      }
      if (flowerLeafR) {
        flowerLeafR.style.transform = `rotate(${swayAngle * -0.2}deg)`;
      }
      if (flowerSvg) {
        flowerSvg.style.transform = `skewX(${skewVal}deg)`;
      }
    });

    requestAnimationFrame(runFlowerSwayLoop);
  }
  runFlowerSwayLoop(); // start the ambient wind rendering loop

  // Flower Click Action
  flowerCards.forEach((card, index) => {
    card.addEventListener('click', () => {
      const noteText = card.getAttribute('data-note');
      noteTextContent.textContent = noteText;
      noteModal.classList.add('active');

      // Track clicked index
      state.clickedFlowers.add(index);

      // Check if Secret Garden is unlocked (all 4 flowers clicked)
      if (state.clickedFlowers.size === 4) {
        setTimeout(() => {
          noteModal.classList.remove('active');
          openSecretGarden();
        }, 2200);
      }
    });
  });

  // Modal Closures
  closeModalBtn.addEventListener('click', () => {
    noteModal.classList.remove('active');
  });

  noteModal.addEventListener('click', (e) => {
    if (e.target === noteModal) {
      noteModal.classList.remove('active');
    }
  });


  // ==========================================================================
  // 6. LOVE LETTERS (ENVELOPES ACTIONS)
  // ==========================================================================
  const envelopes = document.querySelectorAll('.envelope-wrapper');

  envelopes.forEach(wrapper => {
    wrapper.addEventListener('click', (e) => {
      e.stopPropagation();
      const paperText = wrapper.querySelector('.envelope-paper p').textContent;
      const letterTitle = wrapper.querySelector('.envelope-title').textContent;
      
      // Populate modal content
      letterModalContent.textContent = paperText;
      const modalHeader = letterModal.querySelector('.letter-header');
      if (modalHeader) {
        modalHeader.textContent = letterTitle;
      }
      
      // Delay modal opening slightly to align with envelope transition
      setTimeout(() => {
        letterModal.classList.add('active');
      }, 200);
    });
  });

  closeLetterModalBtn.addEventListener('click', () => {
    letterModal.classList.remove('active');
  });

  letterModal.addEventListener('click', (e) => {
    if (e.target === letterModal) {
      letterModal.classList.remove('active');
    }
  });


  // ==========================================================================
  // 7. JOURNEY TIMELINE (SCROLL INTERSECTION OBSERVER)
  // ==========================================================================
  const timelineItems = document.querySelectorAll('.timeline-item');

  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.15 // lower threshold for robust mobile scrolling
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
      }
    });
  }, observerOptions);

  timelineItems.forEach(item => {
    observer.observe(item);
  });


  // ==========================================================================
  // 8. SECRET GARDEN MECHANICS & CANVAS SHOWER
  // ==========================================================================
  let gardenCanvas = null;
  let gardenAnimFrame = null;
  let gardenShowerPetals = [];

  function openSecretGarden() {
    secretGarden.classList.add('active');
    triggerBlossomBurst(100); // Trigger canvas blossom cascade

    // Set up local canvas inside the Secret Garden container
    const canvasContainer = document.getElementById('garden-shower-canvas-container');
    if (!canvasContainer) return;

    canvasContainer.innerHTML = '';
    gardenCanvas = document.createElement('canvas');
    gardenCanvas.style.position = 'absolute';
    gardenCanvas.style.top = '0';
    gardenCanvas.style.left = '0';
    gardenCanvas.style.width = '100%';
    gardenCanvas.style.height = '100%';
    
    canvasContainer.appendChild(gardenCanvas);

    const gCtx = gardenCanvas.getContext('2d');
    let gW = gardenCanvas.width = canvasContainer.clientWidth;
    let gH = gardenCanvas.height = canvasContainer.clientHeight;

    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        gW = gardenCanvas.width = entry.contentRect.width;
        gH = gardenCanvas.height = entry.contentRect.height;
      }
    });
    resizeObserver.observe(canvasContainer);

    // Populate mini falling petals & flower buds
    gardenShowerPetals = [];
    const particlesCount = state.isTouchDevice ? 20 : 35; // Optimize count for mobile performance
    for (let i = 0; i < particlesCount; i++) {
      gardenShowerPetals.push({
        x: Math.random() * gW,
        y: Math.random() * -gH,
        r: 3 + Math.random() * 4,
        speedY: 0.5 + Math.random() * 1.2,
        speedX: Math.random() * 0.8 - 0.4,
        angle: Math.random() * Math.PI,
        angleSpeed: 0.01 + Math.random() * 0.02,
        color: i % 2 === 0 ? 'rgba(247, 200, 216, 0.9)' : 'rgba(223, 165, 181, 0.9)',
        isBud: Math.random() > 0.75
      });
    }

    // Mini animation loop
    function runGardenShower() {
      gCtx.clearRect(0, 0, gW, gH);

      gardenShowerPetals.forEach(p => {
        p.y += p.speedY;
        p.angle += p.angleSpeed;
        p.x += p.speedX + Math.sin(p.angle) * 0.25;

        gCtx.save();
        gCtx.translate(p.x, p.y);
        gCtx.rotate(p.angle);
        gCtx.beginPath();

        if (p.isBud) {
          // Draw small flower bud
          gCtx.fillStyle = p.color;
          gCtx.arc(0, 0, p.r, 0, Math.PI * 2);
          gCtx.fill();
          gCtx.beginPath();
          gCtx.fillStyle = '#F8F8F6';
          gCtx.arc(0, 0, p.r * 0.4, 0, Math.PI * 2);
          gCtx.fill();
        } else {
          // Draw petal
          gCtx.fillStyle = p.color;
          gCtx.moveTo(0, 0);
          gCtx.quadraticCurveTo(-p.r, -p.r * 1.5, -p.r * 0.5, -p.r * 3);
          gCtx.quadraticCurveTo(0, -p.r * 4, p.r * 0.5, -p.r * 3);
          gCtx.quadraticCurveTo(p.r, -p.r * 1.5, 0, 0);
          gCtx.fill();
        }

        gCtx.restore();

        // boundary reset
        if (p.y > gH + 10) {
          p.y = -20;
          p.x = Math.random() * gW;
        }
      });

      gardenAnimFrame = requestAnimationFrame(runGardenShower);
    }

    runGardenShower();
  }

  function closeSecretGarden() {
    secretGarden.classList.remove('active');
    if (gardenAnimFrame) {
      cancelAnimationFrame(gardenAnimFrame);
      gardenAnimFrame = null;
    }
  }

  closeGardenBtn.addEventListener('click', closeSecretGarden);

  secretGarden.addEventListener('click', (e) => {
    if (e.target === secretGarden) {
      closeSecretGarden();
    }
  });

});
