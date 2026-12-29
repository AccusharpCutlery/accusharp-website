/* ==========================================================
   ACCUSHARP CUTLERY — SHARED JAVASCRIPT
   Used by: index.html, booking.html, pricing.html, about.html, los-angeles.html

   Handles:
   - Mobile nav toggle
   - FAQ accordion open/close
   - Booking form: tier selector, price estimator, checkboxes, submit
   - Pricing calculator slider
   ========================================================== */

// Wait for the DOM to be fully loaded before running anything
document.addEventListener('DOMContentLoaded', function () {

  // ------------------------------------------------------------------
  // MOBILE NAVIGATION TOGGLE
  // ------------------------------------------------------------------
  // Shows/hides the nav menu on mobile screens when hamburger is tapped
  const navToggle = document.querySelector('.mobile-nav-toggle');
  const nav = document.querySelector('.nav');

  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });

    // Close the menu after a link is tapped
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // ------------------------------------------------------------------
  // FAQ ACCORDION
  // ------------------------------------------------------------------
  // Click a question to expand/collapse its answer
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(function (item) {
    item.addEventListener('click', function () {
      item.classList.toggle('open');
    });
  });

  // ------------------------------------------------------------------
  // BOOKING FORM — TIER SELECTOR & PRICE ESTIMATOR
  // ------------------------------------------------------------------
  // Home prices, used by the booking estimate and the pricing calculator
  const PRICE_PER_KNIFE = 10;
  const MINIMUM_VISIT = 100;

  const tierOptions = document.querySelectorAll('.tier-option');
  const exactCountGroup = document.getElementById('exactCountGroup');
  const exactCountInput = document.getElementById('exactCount');
  const estimateContent = document.getElementById('estimateContent');
  let selectedTier = null;

  // Handle tier selection (the 3 clickable buttons: 1-10, 11-19, 20+)
  tierOptions.forEach(function (opt) {
    opt.addEventListener('click', function () {
      // Remove 'selected' from all tiers first
      tierOptions.forEach(function (o) { o.classList.remove('selected'); });
      // Mark the clicked one as selected
      opt.classList.add('selected');
      selectedTier = opt.dataset.tier;

      // Show the exact count input now that a tier is picked
      if (exactCountGroup) {
        exactCountGroup.style.display = 'block';

        // Set a sensible default count based on tier
        if (exactCountInput && !exactCountInput.value) {
          if (selectedTier === '1-10') exactCountInput.value = 5;
          else if (selectedTier === '11-19') exactCountInput.value = 12;
          else exactCountInput.value = 25;
        }
      }

      updateEstimate();
    });
  });

  // Update estimate whenever the count changes
  if (exactCountInput) {
    exactCountInput.addEventListener('input', updateEstimate);
  }

  // Calculates and displays the estimate based on the knife count
  function updateEstimate() {
    if (!estimateContent) return;

    if (!selectedTier) {
      estimateContent.innerHTML = '<div class="est-placeholder">Select how many knives to see your estimate</div>';
      return;
    }

    const count = parseInt(exactCountInput.value) || 0;
    const raw = count * PRICE_PER_KNIFE;
    const total = Math.max(raw, MINIMUM_VISIT);
    const breakdown =
      '<div class="est-row"><span>' + (count || 'Knives') + ' × $' + PRICE_PER_KNIFE + '</span><strong>$' + raw + '</strong></div>' +
      (raw < MINIMUM_VISIT ? '<div class="est-row"><span>Minimum visit</span><strong>$' + MINIMUM_VISIT + '</strong></div>' : '');

    estimateContent.innerHTML =
      breakdown +
      '<div class="est-row est-total"><span>Your estimate</span><strong>$' + total + '</strong></div>' +
      '<div class="est-note">Price confirmed on-site. No charge until work is done. A $15 travel fee may apply to outer areas. Same-day visits are booked by phone and add a flat $50 travel fee instead.</div>';
  }

  // ------------------------------------------------------------------
  // BOOKING FORM — CHECKBOX STYLING
  // ------------------------------------------------------------------
  // Adds a .checked class to the <label> wrapping a checked checkbox
  // so we can style it differently
  const checkboxes = document.querySelectorAll('.checkbox-option input[type="checkbox"]');
  checkboxes.forEach(function (input) {
    input.addEventListener('change', function () {
      input.parentElement.classList.toggle('checked', input.checked);
    });
  });

  // ------------------------------------------------------------------
  // BOOKING FORM — NO SAME-DAY BOOKINGS ONLINE
  // ------------------------------------------------------------------
  // Same-day visits have to be checked by phone first, so the form only
  // takes tomorrow or later. "Today" is always today in Los Angeles,
  // whatever the visitor's own clock or time zone says.
  const preferredDate = document.getElementById('preferredDate');
  const dateError = document.getElementById('dateError');
  const SAME_DAY_MESSAGE = "Same-day visits can't be booked online. Please call (310) 420-1147 first, or pick tomorrow or later.";

  function losAngelesToday() {
    const parts = {};
    new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit'
    }).formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    return parts.year + '-' + parts.month + '-' + parts.day;
  }

  function dayAfter(isoDate) {
    const d = new Date(isoDate + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
  }

  // Returns true when the date is empty or tomorrow or later
  function checkPreferredDate() {
    if (!preferredDate) return true;
    const today = losAngelesToday();
    preferredDate.min = dayAfter(today);
    const ok = !preferredDate.value || preferredDate.value > today;
    preferredDate.setCustomValidity(ok ? '' : SAME_DAY_MESSAGE);
    if (dateError) dateError.hidden = ok;
    return ok;
  }

  if (preferredDate) {
    checkPreferredDate();
    preferredDate.addEventListener('input', checkPreferredDate);
    preferredDate.addEventListener('change', checkPreferredDate);
  }

  // ------------------------------------------------------------------
  // BOOKING FORM — SUBMIT HANDLING
  // ------------------------------------------------------------------
  // Note: the actual form submission is handled by Netlify Forms
  // (set via data-netlify="true" attribute on the <form> tag).
  // This script just ensures required validation and a friendly
  // confirmation experience before the form actually submits.
  const bookingForm = document.getElementById('bookingForm');

  if (bookingForm) {
    bookingForm.addEventListener('submit', function (e) {
      // Check the date again, in case the page was left open past midnight
      if (!checkPreferredDate()) {
        e.preventDefault();
        alert(SAME_DAY_MESSAGE);
        preferredDate.focus();
        return;
      }

      // Basic validation
      const firstName = document.getElementById('firstName');
      const lastName = document.getElementById('lastName');
      const email = document.getElementById('email');
      const phone = document.getElementById('phone');
      const street = document.getElementById('street');
      const city = document.getElementById('city');
      const zip = document.getElementById('zip');

      // Check required fields
      const required = [firstName, lastName, email, phone, street, city, zip];
      const missing = required.filter(function (field) {
        return field && !field.value.trim();
      });

      if (missing.length > 0) {
        e.preventDefault();
        alert('Please fill out all required fields (marked with *).');
        if (missing[0]) missing[0].focus();
        return;
      }

      if (!selectedTier) {
        e.preventDefault();
        alert('Please select how many knives you need sharpened.');
        if (tierOptions[0]) tierOptions[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      // Attach the tier as a hidden field so Netlify captures it
      const hiddenTier = document.createElement('input');
      hiddenTier.type = 'hidden';
      hiddenTier.name = 'knife_count_tier';
      hiddenTier.value = selectedTier;
      bookingForm.appendChild(hiddenTier);

      // Attach the calculated estimate
      const count = parseInt(exactCountInput && exactCountInput.value) || 0;
      const estimate = Math.max(count * PRICE_PER_KNIFE, MINIMUM_VISIT);
      const hiddenEstimate = document.createElement('input');
      hiddenEstimate.type = 'hidden';
      hiddenEstimate.name = 'estimated_total';
      hiddenEstimate.value = '$' + estimate;
      bookingForm.appendChild(hiddenEstimate);

      // Form will now submit to Netlify, which handles email delivery
      // and redirects to the thank-you behavior configured in booking.html
    });
  }

  // ------------------------------------------------------------------
  // PRICING PAGE — CALCULATOR SLIDER
  // ------------------------------------------------------------------
  const slider = document.getElementById('knifeSlider');
  const sliderVal = document.getElementById('sliderVal');
  const calcBreakdown = document.getElementById('calcBreakdown');

  function updateCalc() {
    if (!slider || !calcBreakdown) return;

    const count = parseInt(slider.value);
    if (sliderVal) sliderVal.textContent = count;

    const raw = count * PRICE_PER_KNIFE;
    const total = Math.max(raw, MINIMUM_VISIT);
    const html =
      '<div class="calc-line"><span>' + count + ' × $' + PRICE_PER_KNIFE + '</span><strong>$' + raw + '</strong></div>' +
      (raw < MINIMUM_VISIT ? '<div class="calc-line"><span>Minimum visit</span><strong>$' + MINIMUM_VISIT + '</strong></div>' : '') +
      '<div class="calc-line calc-total"><span>Your estimate</span><strong>$' + total + '</strong></div>' +
      '<div class="calc-note">$' + PRICE_PER_KNIFE + ' per knife, $' + MINIMUM_VISIT + ' minimum. A $15 travel fee may apply outside the core area. Same-day visits: call first, flat $50 travel fee instead.</div>';

    calcBreakdown.innerHTML = html;
  }

  if (slider) {
    slider.addEventListener('input', updateCalc);
    updateCalc(); // run once on page load
  }

  // ------------------------------------------------------------------
  // CURRENT YEAR IN FOOTER
  // ------------------------------------------------------------------
  // Automatically updates © year so you never have to edit it
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // ------------------------------------------------------------------
  // SMOOTH SCROLL FOR ANCHOR LINKS
  // ------------------------------------------------------------------
  // When someone clicks a link like href="#form", smoothly scroll to it
  const anchorLinks = document.querySelectorAll('a[href^="#"]:not([href="#"])');
  anchorLinks.forEach(function (link) {
    link.addEventListener('click', function (e) {
      const targetId = link.getAttribute('href');
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

});
