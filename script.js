(function () {
  'use strict';

  const CART_KEY = 'mashover_cart';

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  function setCart(items) {
    localStorage.setItem(CART_KEY, JSON.stringify(items));
    updateCartCount();
  }

  function updateCartCount() {
    const cart = getCart();
    const total = cart.reduce(function (sum, item) { return sum + (item.qty || 1); }, 0);
    document.querySelectorAll('.cart-count').forEach(function (el) {
      el.textContent = total;
    });
  }

  function addToCart(productId, productName, size, price) {
    const cart = getCart();
    const item = { id: String(productId), name: productName, size: size || 'M', price: price, qty: 1 };
    const existing = cart.find(function (i) { return i.id === item.id && i.size === item.size; });
    if (existing) {
      existing.qty = (existing.qty || 1) + 1;
    } else {
      cart.push(item);
    }
    setCart(cart);
    showToast('Added to cart');
  }

  function showToast(message) {
    const existing = document.getElementById('cart-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.id = 'cart-toast';
    toast.className = 'cart-toast';
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(function () { toast.classList.add('cart-toast--show'); });
    setTimeout(function () {
      toast.classList.remove('cart-toast--show');
      setTimeout(function () { toast.remove(); }, 300);
    }, 2000);
  }

  updateCartCount();

  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.btn-add-cart');
    if (!btn) return;
    const productId = btn.getAttribute('data-product-id');
    const productName = btn.getAttribute('data-product-name');
    const price = btn.getAttribute('data-product-price');
    const sizeGroup = btn.closest('.product-detail-info') && btn.closest('.product-detail-info').querySelector('.product-size-options');
    const selected = sizeGroup && sizeGroup.querySelector('input[name="size"]:checked');
    const size = selected ? selected.value : 'M';
    if (productId && productName) {
      addToCart(productId, productName, size, price);
    }
  });

  // Header scroll state
  const header = document.getElementById('header');
  if (header) {
    let lastScroll = 0;
    function onScroll() {
      const top = window.scrollY || document.documentElement.scrollTop;
      header.classList.toggle('scrolled', top > 50);
      lastScroll = top;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Mobile nav toggle
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  if (navToggle && nav) {
    navToggle.addEventListener('click', function () {
      const open = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', open);
      document.body.classList.toggle('body-nav-open', open);
    });

    // Close nav when clicking a link (mobile)
    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('body-nav-open');
      });
    });

    // Close on escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.classList.remove('body-nav-open');
      }
    });
  }

  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Contact form
  const form = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const formError = document.getElementById('form-error');

  function showMessage(el, show) {
    if (!el) return;
    if (show) {
      el.removeAttribute('hidden');
      el.setAttribute('aria-hidden', 'false');
    } else {
      el.setAttribute('hidden', '');
      el.setAttribute('aria-hidden', 'true');
    }
  }

  function hideAllMessages() {
    showMessage(formSuccess, false);
    showMessage(formError, false);
  }

  if (form && formSuccess && formError) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      hideAllMessages();

      const name = form.querySelector('#name');
      const email = form.querySelector('#email');
      const message = form.querySelector('#message');

      let valid = true;
      [name, email, message].forEach(function (field) {
        if (!field || !field.value.trim()) {
          valid = false;
          field.setAttribute('aria-invalid', 'true');
        } else {
          field.removeAttribute('aria-invalid');
        }
      });

      if (!valid) {
        showMessage(formError, true);
        return;
      }

      // Simulate submit (replace with real endpoint if you have one)
      // e.g. fetch('/api/contact', { method: 'POST', body: new FormData(form) })
      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      // Demo: show success. In production, use your backend or a service like Formspree.
      setTimeout(function () {
        showMessage(formSuccess, true);
        form.reset();
        [name, email, message].forEach(function (f) {
          if (f) f.removeAttribute('aria-invalid');
        });
      }, 400);

      // If you use Formspree or similar, uncomment and adapt:
      /*
      fetch('https://formspree.io/f/YOUR_ID', {
        method: 'POST',
        body: JSON.stringify(data),
        headers: { 'Content-Type': 'application/json' }
      })
        .then(function (res) {
          if (res.ok) {
            showMessage(formSuccess, true);
            form.reset();
          } else {
            showMessage(formError, true);
          }
        })
        .catch(function () {
          showMessage(formError, true);
        });
      */
    });

    // Clear error state on input
    form.querySelectorAll('input, textarea').forEach(function (field) {
      field.addEventListener('input', function () {
        field.removeAttribute('aria-invalid');
      });
    });
  }
})();
