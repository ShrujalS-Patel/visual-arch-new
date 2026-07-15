/* ==========================================================================
   GSAP & SCROLLTRIGGER ANIMATION ENGINE — VISUALARCH
   ========================================================================== */

// Make animations available globally
window.initLoader = initLoader;
window.initSmoothScroll = initSmoothScroll;
window.initCursor = initCursor;
window.initHeroAnimation = initHeroAnimation;
window.initParallax = initParallax;
window.initScrollAnimations = initScrollAnimations;
window.initCounters = initCounters;
window.initGallery = initGallery;
window.initTestimonials = initTestimonials;
window.initMagneticButtons = initMagneticButtons;
window.initPageTransitions = initPageTransitions;

// Global instance references
let lenisInstance;

// --------------------------------------------------------------------------
// 1. Loader Screen Animation
// --------------------------------------------------------------------------
function initLoader() {
    // Lock scroll immediately on start
    $('body').addClass('loading');

    // Words reveal sequence
    const $words = $('.preloader-word');
    const wordTimeline = gsap.timeline();
    
    $words.each(function (index) {
        wordTimeline.to(this, {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power4.out"
        }).to(this, {
            opacity: 0,
            y: -40,
            duration: 0.4,
            ease: "power4.in"
        }, "+=0.3"); // Stays visible briefly
    });

    // Run percentage counter
    const counterObj = { val: 0 };
    gsap.to(counterObj, {
        val: 100,
        duration: 3.2,
        ease: "power2.out",
        onUpdate: function () {
            const currentVal = Math.floor(counterObj.val);
            $('.counter-num').text(currentVal);
            $('.progress-bar').css('width', currentVal + '%');
        }
    });

    // Complete loader screen reveal
    const masterLoaderTimeline = gsap.timeline({
        onComplete: function () {
            $('#preloader').css('display', 'none');
            $('body').removeClass('loading');
            
            // Invoke the Hero entrance animations
            if (typeof window.triggerHeroEntrance === 'function') {
                window.triggerHeroEntrance();
            }
        }
    });

    masterLoaderTimeline
        .to('.preloader-wrap', {
            opacity: 0,
            y: -50,
            duration: 0.6,
            delay: 3.4,
            ease: "power3.in"
        })
        .to('.preloader-bg', {
            scaleY: 0,
            duration: 1.2,
            ease: "power4.inOut"
        }, "-=0.3");
}

// --------------------------------------------------------------------------
// 2. Lenis Smooth Scrolling Setup
// --------------------------------------------------------------------------
function initSmoothScroll() {
    // Disable smooth scroll on mobile if performance is constrained
    const isMobile = window.innerWidth <= 1024;

    lenisInstance = new Lenis({
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Power4 out feel
        direction: 'vertical',
        gestureDirection: 'vertical',
        smooth: !isMobile,
        mouseMultiplier: 1.0,
        smoothTouch: false
    });

    window.lenis = lenisInstance;

    // Connect Lenis updates to GSAP ScrollTrigger
    lenisInstance.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
        lenisInstance.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    // Sync header visual bar with scroll state
    lenisInstance.on('scroll', (e) => {
        if (e.scroll > 50) {
            $('.site-header').addClass('scrolled');
        } else {
            $('.site-header').removeClass('scrolled');
        }
    });

    // Custom smooth scroll navigation binding
    $('.scroll-to').on('click', function (e) {
        e.preventDefault();
        const targetId = $(this).attr('href');
        if (targetId && $(targetId).length) {
            lenisInstance.scrollTo(targetId, {
                offset: 0,
                duration: 1.8,
                easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))
            });
        }
    });
}

// --------------------------------------------------------------------------
// 3. Custom Cursor Follower & Hover scale states
// --------------------------------------------------------------------------
function initCursor() {
    const $cursor = $('#custom-cursor');
    const $follower = $('#custom-cursor-follower');

    if (!$cursor.length || !$follower.length) return;

    // quickTo setters for 60fps movement
    const xToCursor = gsap.quickTo($cursor[0], "x", { duration: 0.05, ease: "power3" });
    const yToCursor = gsap.quickTo($cursor[0], "y", { duration: 0.05, ease: "power3" });
    const xToFollower = gsap.quickTo($follower[0], "x", { duration: 0.35, ease: "power3" });
    const yToFollower = gsap.quickTo($follower[0], "y", { duration: 0.35, ease: "power3" });

    // Set initial positions
    gsap.set($cursor, { xPercent: -50, yPercent: -50 });
    gsap.set($follower, { xPercent: -50, yPercent: -50 });

    window.addEventListener('mousemove', function (e) {
        xToCursor(e.clientX);
        yToCursor(e.clientY);
        xToFollower(e.clientX);
        yToFollower(e.clientY);
    });

    // Cursor Follower scales and tags on hovering active items
    $(document).on('mouseenter', '.hover-target', function () {
        $('body').addClass('hover-active');
        
        // Add dynamic tags inside cards/visual items
        if ($(this).hasClass('project-card') || $(this).hasClass('gallery-item')) {
            $('.cursor-label').text("VIEW");
        } else {
            $('.cursor-label').text("EXPLORE");
        }
    });

    $(document).on('mouseleave', '.hover-target', function () {
        $('body').removeClass('hover-active');
    });

    // Hide custom follower on mouse leaving viewport window bounds
    document.addEventListener('mouseleave', function () {
        gsap.to([$cursor, $follower], { opacity: 0 });
    });

    document.addEventListener('mouseenter', function () {
        gsap.to([$cursor, $follower], { opacity: 1 });
    });
}

// --------------------------------------------------------------------------
// 4. Hero Visual entrance
// --------------------------------------------------------------------------
function initHeroAnimation() {
    // Prep word spacing elements
    $('.hero-line').each(function () {
        const words = $(this).text().split(' ');
        let newContent = '';
        words.forEach(word => {
            newContent += `<span class="hero-word">${word}</span> `;
        });
        $(this).html(newContent);
    });

    // Set initial layout bounds for components prior to trigger
    gsap.set('.hero-bg-img', { scale: 1.15 });
    gsap.set('.meta-item', { opacity: 0, y: -20 });
    gsap.set('.hero-subtext', { opacity: 0, y: 30 });
    gsap.set('.hero-scroll-indicator', { opacity: 0, y: 30 });

    // Entrance timeline triggerable post preloader completion
    window.triggerHeroEntrance = function () {
        const tl = gsap.timeline();

        tl.to('.hero-bg-img', {
            scale: 1.0,
            duration: 2.8,
            ease: "power3.out"
        })
        .to('.hero-word', {
            y: 0,
            opacity: 1,
            stagger: 0.08,
            duration: 1.6,
            ease: "power4.out"
        }, "-=2.2")
        .to('.meta-item', {
            opacity: 1,
            y: 0,
            stagger: 0.15,
            duration: 1.2,
            ease: "power3.out"
        }, "-=1.4")
        .to('.hero-subtext, .hero-scroll-indicator', {
            opacity: 1,
            y: 0,
            stagger: 0.2,
            duration: 1.2,
            ease: "power3.out"
        }, "-=1.0");
    };
}

// --------------------------------------------------------------------------
// 5. Parallax Effects (Mouse / Scroll coordinates)
// --------------------------------------------------------------------------
function initParallax() {
    // A. Hero Background image moves slower on scroll
    gsap.to('.hero-bg-img', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
            trigger: '#hero',
            start: 'top top',
            end: 'bottom top',
            scrub: true
        }
    });

    // B. Hero Mouse Movement Depth Parallax
    $('#hero').on('mousemove', function (e) {
        const cursorCoordX = e.clientX - (window.innerWidth / 2);
        const cursorCoordY = e.clientY - (window.innerHeight / 2);

        $('.float-elem').each(function () {
            const parallaxMultiplier = $(this).data('speed') || 1;
            gsap.to(this, {
                x: cursorCoordX * parallaxMultiplier * 0.03,
                y: cursorCoordY * parallaxMultiplier * 0.03,
                duration: 0.8,
                ease: "power2.out"
            });
        });
    });

    // Reset mouse coordinates when cursor leaves Hero
    $('#hero').on('mouseleave', function () {
        gsap.to('.float-elem', {
            x: 0,
            y: 0,
            duration: 1.2,
            ease: "power3.out"
        });
    });

    // C. About Section Parallax Image
    gsap.to('.about-parallax-img', {
        y: 40,
        ease: 'none',
        scrollTrigger: {
            trigger: '.about-section',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
        }
    });

    // D. Statistics Background image parallax
    gsap.to('.stats-bg-img', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
            trigger: '.stats-section',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
        }
    });

    // E. Gallery Masonry scroll shifts
    $('.gallery-item').each(function () {
        const itemSpeed = $(this).data('parallax-speed') || 0.3;
        
        gsap.to($(this).find('.gallery-img'), {
            yPercent: itemSpeed * 12,
            ease: 'none',
            scrollTrigger: {
                trigger: this,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true
            }
        });
    });

    // F. Contact Background Parallax
    gsap.to('.contact-bg-img', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
            trigger: '.contact-section',
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
        }
    });
}

// --------------------------------------------------------------------------
// 6. Section Entrance & Text Reveals
// --------------------------------------------------------------------------
function initScrollAnimations() {
    // A. Fade Up animations
    $('.anim-text-fade-up, .pillar-item').each(function () {
        gsap.from(this, {
            opacity: 0,
            y: 40,
            duration: 1.2,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: this,
                start: 'top 85%',
                toggleActions: 'play none none none'
            }
        });
    });

    // B. Word Heading reveals (Vertical slide from hidden container bounds)
    $('.anim-text-reveal').each(function () {
        const textStr = $(this).text();
        $(this).html(`<span class="line-reveal"><span class="line-reveal-child">${textStr}</span></span>`);
        const $child = $(this).find('.line-reveal-child');

        gsap.to($child, {
            y: 0,
            opacity: 1,
            duration: 1.4,
            ease: 'power4.out',
            scrollTrigger: {
                trigger: this,
                start: 'top 85%'
            }
        });
    });

    // C. Featured Project Cards reveals
    $('.scroll-reveal-card').each(function () {
        gsap.from(this, {
            opacity: 0,
            y: 60,
            duration: 1.4,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: this,
                start: 'top 82%',
                toggleActions: 'play none none none'
            }
        });
    });

    // D. Services Grid cards stagger fade-in
    gsap.from('.service-card', {
        opacity: 0,
        y: 50,
        stagger: 0.15,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.services-grid',
            start: 'top 80%'
        }
    });
}

// --------------------------------------------------------------------------
// 7. Stats Incremental Counters
// --------------------------------------------------------------------------
function initCounters() {
    $('.counter').each(function () {
        const $this = $(this);
        const finalVal = parseInt($this.attr('data-target'));
        const counterTracking = { val: 0 };

        gsap.to(counterTracking, {
            val: finalVal,
            duration: 2.5,
            ease: "power2.out",
            scrollTrigger: {
                trigger: this,
                start: "top 92%",
                toggleActions: "play none none none"
            },
            onUpdate: function () {
                $this.text(Math.floor(counterTracking.val));
            }
        });
    });
}

// --------------------------------------------------------------------------
// 8. Gallery Entrance Slide-in Masks (Clip-Path reveal)
// --------------------------------------------------------------------------
function initGallery() {
    $('.gallery-item').each(function () {
        gsap.fromTo(this, 
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
                clipPath: "inset(0% 0% 0% 0%)",
                duration: 1.6,
                ease: "power4.out",
                scrollTrigger: {
                    trigger: this,
                    start: "top 90%"
                }
            }
        );
    });
}

// --------------------------------------------------------------------------
// 9. Pinned Horizontal Testimonials Scrolling
// --------------------------------------------------------------------------
function initTestimonials() {
    const sliderElem = document.querySelector('.testimonials-slider');
    if (!sliderElem) return;

    // Use GSAP MatchMedia to disable pinning horizontal scroll on mobile
    const mm = gsap.matchMedia();

    mm.add("(min-width: 1025px)", () => {
        // Calculate slider scroll length
        const scrollOffsetVal = sliderElem.scrollWidth - window.innerWidth + (window.innerWidth * 0.1);

        gsap.to(sliderElem, {
            x: -scrollOffsetVal,
            ease: "none",
            scrollTrigger: {
                trigger: ".testimonials-pin-container",
                pin: true,
                scrub: 1.0,
                start: "top top",
                end: () => `+=${scrollOffsetVal}`,
                invalidateOnRefresh: true
            }
        });
    });

    mm.add("(max-width: 1024px)", () => {
        // Clear pins and offsets on mobile viewports for clean vertical structure
        gsap.set(sliderElem, { clearProps: "all" });
    });
}

// --------------------------------------------------------------------------
// 10. Interactive Magnetic Button calculation
// --------------------------------------------------------------------------
function initMagneticButtons() {
    $('.btn-magnetic').each(function () {
        const $element = $(this);
        const $nestedText = $element.find('.btn-text, .btn-icon, .arrow-down-wrap');

        $element.on('mousemove', function (e) {
            const boundingBox = this.getBoundingClientRect();
            // Get mouse position offset from button center coordinates
            const deltaX = e.clientX - boundingBox.left - boundingBox.width / 2;
            const deltaY = e.clientY - boundingBox.top - boundingBox.height / 2;

            // Translate overall boundary button
            gsap.to(this, {
                x: deltaX * 0.35,
                y: deltaY * 0.35,
                duration: 0.5,
                ease: "power2.out"
            });

            // Translate internal labels slightly less for parallax depth
            if ($nestedText.length) {
                gsap.to($nestedText, {
                    x: deltaX * 0.15,
                    y: deltaY * 0.15,
                    duration: 0.5,
                    ease: "power2.out"
                });
            }
        });

        // Elastic return bounce state
        $element.on('mouseleave', function () {
            gsap.to(this, {
                x: 0,
                y: 0,
                duration: 0.8,
                ease: "elastic.out(1.0, 0.3)"
            });

            if ($nestedText.length) {
                gsap.to($nestedText, {
                    x: 0,
                    y: 0,
                    duration: 0.8,
                    ease: "elastic.out(1.0, 0.3)"
                });
            }
        });
    });
}

// --------------------------------------------------------------------------
// 11. Page Headers Visual Entrance transitions
// --------------------------------------------------------------------------
function initPageTransitions() {
    gsap.from('.site-header', {
        yPercent: -100,
        opacity: 0,
        duration: 1.4,
        ease: "power4.out",
        delay: 3.6 // Overlap matching loader slide up
    });
}
