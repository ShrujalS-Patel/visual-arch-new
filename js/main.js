/* ==========================================================================
   UI LOGIC & INTERACTION ENGINE — VISUALARCH
   ========================================================================== */

$(document).ready(function () {
    // ----------------------------------------------------------------------
    // 1. Core Animations Initializations (Declared in animation.js)
    // ----------------------------------------------------------------------
    if (typeof initLoader === 'function') initLoader();
    if (typeof initSmoothScroll === 'function') initSmoothScroll();
    if (typeof initCursor === 'function') initCursor();
    if (typeof initHeroAnimation === 'function') initHeroAnimation();
    if (typeof initParallax === 'function') initParallax();
    if (typeof initScrollAnimations === 'function') initScrollAnimations();
    if (typeof initCounters === 'function') initCounters();
    if (typeof initGallery === 'function') initGallery();
    if (typeof initTestimonials === 'function') initTestimonials();
    if (typeof initMagneticButtons === 'function') initMagneticButtons();
    if (typeof initPageTransitions === 'function') initPageTransitions();

    // ----------------------------------------------------------------------
    // 2. Mobile Menu Controller
    // ----------------------------------------------------------------------
    const $mobileMenuToggle = $('.mobile-menu-toggle');
    const $mobileMenu = $('.mobile-menu');
    const $body = $('body');

    $mobileMenuToggle.on('click', function () {
        const isActive = $(this).hasClass('active');
        
        if (isActive) {
            $(this).removeClass('active');
            $mobileMenu.removeClass('active');
            $body.removeClass('loading');
        } else {
            $(this).addClass('active');
            $mobileMenu.addClass('active');
            $body.addClass('loading');
        }
    });

    // Close menu when clicking navigation links
    $('.mobile-nav-link').on('click', function () {
        $mobileMenuToggle.removeClass('active');
        $mobileMenu.removeClass('active');
        $body.removeClass('loading');
    });

    // ----------------------------------------------------------------------
    // 3. Contact Form & Floating Labels
    // ----------------------------------------------------------------------
    const $formControls = $('.form-control');

    // Run check on page load to account for autofilled values
    $formControls.each(function () {
        checkInputState($(this));
    });

    // Run check on user actions
    $formControls.on('input change blur focus', function () {
        checkInputState($(this));
    });

    function checkInputState($input) {
        if ($input.val() && $input.val().toString().trim() !== '') {
            $input.addClass('has-value');
        } else {
            $input.removeClass('has-value');
        }
    }

    // Contact Form Submission handling
    const $contactForm = $('#portfolio-contact-form');
    const $submitBtn = $contactForm.find('button[type="submit"]');
    const $submitBtnText = $submitBtn.find('.btn-text');

    $contactForm.on('submit', function (e) {
        e.preventDefault();

        // Perform semantic basic validation
        let isValid = true;
        $formControls.each(function () {
            const $field = $(this);
            if ($field.prop('required') && !$field.val()) {
                isValid = false;
                $field.addClass('form-error');
                // Pulse line to draw attention
                $field.siblings('.form-line').css('background-color', '#ff3333');
            } else {
                $field.removeClass('form-error');
                $field.siblings('.form-line').css('background-color', '');
            }
        });

        if (!isValid) return;

        // Premium simulated button loading states
        const originalText = $submitBtnText.text();
        $submitBtn.attr('disabled', true).css('opacity', 0.6);
        $submitBtnText.text('SENDING...');

        setTimeout(function () {
            $submitBtnText.text('INQUIRY SENT');
            $submitBtn.css({
                'background-color': 'var(--accent)',
                'border-color': 'var(--accent)',
                'color': 'var(--primary)',
                'opacity': 1
            });
            
            // Clean out forms elegantly
            $contactForm[0].reset();
            $formControls.removeClass('has-value');

            // Reset button to initial appearance
            setTimeout(function () {
                $submitBtn.attr('disabled', false).css({
                    'background-color': '',
                    'border-color': '',
                    'color': '',
                    'opacity': ''
                });
                $submitBtnText.text(originalText);
            }, 3000);
        }, 1800);
    });

    // Reset error styling on click/focus
    $formControls.on('focus', function () {
        $(this).removeClass('form-error');
        $(this).siblings('.form-line').css('background-color', '');
    });
});
