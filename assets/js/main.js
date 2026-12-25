/* ==========================================================================
   Board Games Art - Main Site Script
   Navigation, Tabs, FAQ Accordion, Lightbox, Web3Forms Submission, Scroll
   Reveal, and Markdown Blog Loader / Post Reader.
   ========================================================================== */

(() => {
  'use strict';

  /* Sticky header elevation on scroll */
  const header = document.querySelector('.site-header');
  if (header) {
    const syncHeader = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
  }

  /* Mobile navigation drawer */
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  if (menuToggle && mobileDrawer) {
    const setMenu = (open) => {
      menuToggle.setAttribute('aria-expanded', String(open));
      mobileDrawer.classList.toggle('is-open', open);
      mobileDrawer.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenu(!isOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenu(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 900) setMenu(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuToggle.focus();
      }
    });
  }

  /* Category Tabs (Homepage) */
  const tabButtons = Array.from(document.querySelectorAll('[data-tab-target]'));
  const tabPanels = Array.from(document.querySelectorAll('.tab-panel'));

  if (tabButtons.length && tabPanels.length) {
    const activateTab = (targetId) => {
      tabButtons.forEach((btn) => {
        const active = btn.getAttribute('data-tab-target') === targetId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
        btn.setAttribute('tabindex', active ? '0' : '-1');
      });

      tabPanels.forEach((panel) => {
        const active = panel.id === targetId;
        panel.classList.toggle('is-active', active);
        panel.hidden = !active;
      });
    };

    tabButtons.forEach((btn, idx) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const target = btn.getAttribute('data-tab-target');
        if (target) activateTab(target);
      });

      btn.addEventListener('keydown', (e) => {
        let nextIdx = -1;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabButtons.length;
        if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
        if (nextIdx >= 0) {
          e.preventDefault();
          const nextBtn = tabButtons[nextIdx];
          nextBtn.focus();
          activateTab(nextBtn.getAttribute('data-tab-target'));
        }
      });
    });

    if (window.location.hash && document.getElementById(window.location.hash.slice(1))) {
      const hashId = window.location.hash.slice(1);
      if (tabPanels.some((p) => p.id === hashId)) {
        activateTab(hashId);
      }
    }
  }

  /* FAQ Accordion */
  document.querySelectorAll('.faq-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const item = trigger.closest('.faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('is-open');
      item.classList.toggle('is-open', !isOpen);
      trigger.setAttribute('aria-expanded', String(!isOpen));
    });
  });

  /* Lightbox for artwork images */
  const lightboxTriggers = Array.from(document.querySelectorAll('[data-lightbox]'));
  const lightbox = document.getElementById('artwork-lightbox');
  if (lightbox && lightboxTriggers.length) {
    const lbImg = lightbox.querySelector('.lightbox-img');
    const lbCaption = lightbox.querySelector('.lightbox-caption');
    const lbClose = lightbox.querySelector('.lightbox-close');
    const lbPrev = lightbox.querySelector('.lightbox-nav--prev');
    const lbNext = lightbox.querySelector('.lightbox-nav--next');
    let currentIndex = 0;

    const showAt = (idx) => {
      currentIndex = (idx + lightboxTriggers.length) % lightboxTriggers.length;
      const el = lightboxTriggers[currentIndex];
      const img = el.tagName === 'IMG' ? el : el.querySelector('img');
      if (!img) return;
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt || '';
      lbCaption.textContent = (img.alt || '').trim();
    };

    const openLightbox = (idx) => {
      showAt(idx);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    };

    const closeLightbox = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    lightboxTriggers.forEach((el, idx) => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openLightbox(idx);
      });
    });

    lbClose.addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => showAt(currentIndex - 1));
    lbNext.addEventListener('click', () => showAt(currentIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showAt(currentIndex - 1);
      if (e.key === 'ArrowRight') showAt(currentIndex + 1);
    });
  }

  /* Smoothly scroll to the on-page inquiry form (or open live chat if loaded) */
  window.openStudioChat = () => {
    if (window.Tawk_API && typeof window.Tawk_API.maximize === 'function') {
      window.Tawk_API.maximize();
      return;
    }
    const target = document.getElementById('contact-form') || document.getElementById('contact');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  /* Smooth scroll & auto-focus inquiry form when quote CTAs are clicked */
  document.querySelectorAll('a[href="#contact-form"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const target = document.getElementById('contact-form');
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const firstInput = target.querySelector('input[type="text"]');
      if (firstInput) {
        setTimeout(() => firstInput.focus({ preventScroll: true }), 450);
      }
    });
  });

  /* Web3Forms async fetch submission (no page reload) */
  document.querySelectorAll('.js-inquiry-form').forEach((form) => {
    const statusBox = form.querySelector('.form-status');
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnHTML = submitBtn ? submitBtn.innerHTML : '';

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      if (statusBox) {
        statusBox.hidden = true;
        statusBox.style.backgroundColor = '';
        statusBox.style.borderColor = '';
        statusBox.textContent = '';
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      try {
        const formData = new FormData(form);
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { Accept: 'application/json' },
          body: formData,
        });
        const result = await response.json();

        if (response.ok && result.success) {
          form.reset();
          if (statusBox) {
            statusBox.hidden = false;
            statusBox.textContent = 'Inquiry sent! We will get back to you shortly.';
            statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        } else {
          if (statusBox) {
            statusBox.hidden = false;
            statusBox.style.backgroundColor = '#fdf2f2';
            statusBox.style.borderColor = 'rgba(185, 28, 28, 0.25)';
            statusBox.textContent =
              result.message || 'Something went wrong. Please try again or email samueltemma@gmail.com directly.';
            statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        }
      } catch (err) {
        if (statusBox) {
          statusBox.hidden = false;
          statusBox.style.backgroundColor = '#fdf2f2';
          statusBox.style.borderColor = 'rgba(185, 28, 28, 0.25)';
          statusBox.textContent =
            'Unable to send inquiry right now. Please check your connection or email samueltemma@gmail.com directly.';
          statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHTML;
        }
      }
    });
  });

  /* Progressive Scroll Reveal (content is visible by default if JS fails) */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('has-reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 80px 0px' }
    );
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 80) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    });
    /* Safety fallback so nothing can stay hidden during rapid scrolls or print */
    window.addEventListener('beforeprint', () => {
      revealEls.forEach((el) => el.classList.add('is-visible'));
    });
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }
})();

/* ==========================================================================
   Blog Index & Markdown Post Reader
   ========================================================================== */

(() => {
  'use strict';

  const ARROW_SVG =
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeUrl(url) {
    const trimmed = String(url || '').trim();
    if (!trimmed) return '#';
    if (
      trimmed.startsWith('https://') ||
      trimmed.startsWith('http://') ||
      trimmed.startsWith('mailto:') ||
      trimmed.startsWith('/') ||
      trimmed.startsWith('./') ||
      trimmed.startsWith('../') ||
      trimmed.startsWith('#') ||
      /^[a-zA-Z0-9_-]+\.html/.test(trimmed)
    ) {
      return trimmed;
    }
    return '#';
  }

  /**
   * Resolve root-relative paths cleanly on both Cloudflare Pages root (/)
   * and nested local preview paths.
   */
  function resolveAssetUrl(src) {
    if (!src) return '';
    const trimmed = String(src).trim();
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('data:')) {
      return trimmed;
    }
    // If served via http/https on Cloudflare Pages or local server, keep clean root-relative path
    if (trimmed.startsWith('/') && window.location.protocol !== 'file:') {
      return trimmed;
    }
    return trimmed.replace(/^\/+/, '');
  }

  function formatDate(isoDate) {
    if (!isoDate) return '';
    const parts = String(isoDate).match(/^(\d{4})-(\d{2})-(\d{2})/);
    const date = parts
      ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]))
      : new Date(isoDate);
    if (Number.isNaN(date.getTime())) return escapeHtml(isoDate);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  function stripFrontmatter(raw) {
    const normalized = String(raw || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    const match = normalized.match(/^---\n[\s\S]*?\n---\n?([\s\S]*)$/);
    return match ? match[1].trim() : normalized.trim();
  }

  /**
   * Lightweight, XSS-safe Markdown renderer (zero external CDN dependencies).
   */
  function renderInline(text) {
    let out = escapeHtml(text);

    // Inline code first (protect contents from bold/italic parsing)
    const codeSpans = [];
    out = out.replace(/`([^`]+)`/g, (_, code) => {
      codeSpans.push(`<code>${code}</code>`);
      return `\u0000CODE${codeSpans.length - 1}\u0000`;
    });

    // Images ![alt](url)
    out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;([^"]*)&quot;)?\)/g, (_, alt, src) => {
      const safeSrc = escapeHtml(resolveAssetUrl(sanitizeUrl(src)));
      return `<img src="${safeSrc}" alt="${alt}" loading="lazy">`;
    });

    // Links [label](url)
    out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
      const safeHref = escapeHtml(sanitizeUrl(href));
      const isExternal = /^https?:\/\//i.test(safeHref);
      const rel = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
      return `<a href="${safeHref}"${rel}>${label}</a>`;
    });

    // Bold + italic, bold, italic
    out = out.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    out = out.replace(/(^|[^\*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    out = out.replace(/(^|[^_])_([^_\n]+)_/g, '$1<em>$2</em>');

    // Restore inline code spans
    out = out.replace(/\u0000CODE(\d+)\u0000/g, (_, idx) => codeSpans[Number(idx)]);
    return out;
  }

  function renderMarkdown(markdown) {
    const lines = stripFrontmatter(markdown).split('\n');
    const html = [];
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // Skip blank lines
      if (!line.trim()) {
        i += 1;
        continue;
      }

      // Fenced code blocks
      const fenceMatch = line.match(/^```([A-Za-z0-9_-]*)\s*$/);
      if (fenceMatch) {
        const codeLines = [];
        i += 1;
        while (i < lines.length && !lines[i].match(/^```\s*$/)) {
          codeLines.push(escapeHtml(lines[i]));
          i += 1;
        }
        i += 1;
        html.push(`<pre><code>${codeLines.join('\n')}</code></pre>`);
        continue;
      }

      // Horizontal rule
      if (/^(?:---|\*\*\*|___)\s*$/.test(line.trim())) {
        html.push('<hr>');
        i += 1;
        continue;
      }

      // Headings
      const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
      if (headingMatch) {
        const level = Math.min(6, Math.max(2, headingMatch[1].length));
        html.push(`<h${level}>${renderInline(headingMatch[2].trim())}</h${level}>`);
        i += 1;
        continue;
      }

      // Standalone image paragraph ![alt](url)
      const imgMatch = line.trim().match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/);
      if (imgMatch) {
        const alt = escapeHtml(imgMatch[1]);
        const src = escapeHtml(resolveAssetUrl(sanitizeUrl(imgMatch[2])));
        const caption = imgMatch[1] ? `<figcaption>${alt}</figcaption>` : '';
        html.push(`<figure class="post-figure"><img src="${src}" alt="${alt}" loading="lazy">${caption}</figure>`);
        i += 1;
        continue;
      }

      // Blockquotes
      if (/^>\s?/.test(line)) {
        const quoteLines = [];
        while (i < lines.length && /^>\s?/.test(lines[i])) {
          quoteLines.push(lines[i].replace(/^>\s?/, ''));
          i += 1;
        }
        html.push(`<blockquote><p>${renderInline(quoteLines.join(' ').trim())}</p></blockquote>`);
        continue;
      }

      // Unordered list
      if (/^[-*+]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^[-*+]\s+/.test(lines[i])) {
          items.push(`<li>${renderInline(lines[i].replace(/^[-*+]\s+/, '').trim())}</li>`);
          i += 1;
        }
        html.push(`<ul>${items.join('')}</ul>`);
        continue;
      }

      // Ordered list
      if (/^\d+\.\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
          items.push(`<li>${renderInline(lines[i].replace(/^\d+\.\s+/, '').trim())}</li>`);
          i += 1;
        }
        html.push(`<ol>${items.join('')}</ol>`);
        continue;
      }

      // Paragraph
      const paraLines = [];
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,6}\s+|>\s?|[-*+]\s+|\d+\.\s+|```|---\s*$|\*\*\*\s*$|___\s*$|!\[[^\]]*\]\([^)]+\)\s*$)/.test(lines[i].trim())
      ) {
        paraLines.push(lines[i].trim());
        i += 1;
      }
      if (paraLines.length) {
        html.push(`<p>${renderInline(paraLines.join(' '))}</p>`);
      }
    }

    return html.join('\n');
  }

  function renderBlogCard(post) {
    const slug = encodeURIComponent(post.slug);
    const postUrl = `post.html?slug=${slug}`;
    const coverSrc = escapeHtml(resolveAssetUrl(post.cover_image || 'assets/images/blog/board-game-art-guide.jpg'));
    const title = escapeHtml(post.title);
    const category = escapeHtml(post.category || 'Guides');
    const date = formatDate(post.date);
    const excerpt = escapeHtml(post.excerpt || '');

    return `
      <article class="blog-card">
        <a class="blog-card-media" href="${postUrl}">
          <img src="${coverSrc}" alt="${title}" loading="lazy" decoding="async">
        </a>
        <div class="blog-card-body">
          <div class="blog-card-meta">
            <span class="blog-tag">${category}</span>
            ${date ? `<time class="blog-date" datetime="${escapeHtml(post.date)}">${escapeHtml(date)}</time>` : ''}
          </div>
          <a class="blog-card-title" href="${postUrl}">${title}</a>
          ${excerpt ? `<p class="blog-card-excerpt">${excerpt}</p>` : ''}
          <a class="blog-read-more" href="${postUrl}">Read More ${ARROW_SVG}</a>
        </div>
      </article>
    `;
  }

  async function initBlogIndex() {
    const container = document.getElementById('blog-posts-grid');
    const status = document.getElementById('blog-status');
    if (!container) return;

    try {
      const res = await fetch('posts.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const posts = await res.json();

      if (!Array.isArray(posts) || posts.length === 0) {
        container.hidden = true;
        if (status) {
          status.hidden = false;
          status.innerHTML =
            '<h2>No posts yet</h2><p>Add Markdown files inside <code>content/posts/</code> and run <code>npm run build</code> to publish your first article.</p>';
        }
        return;
      }

      if (status) status.hidden = true;
      container.hidden = false;
      container.innerHTML = posts.map(renderBlogCard).join('');
    } catch (err) {
      container.hidden = true;
      if (status) {
        status.hidden = false;
        status.innerHTML =
          '<h2>Unable to load blog posts</h2><p>Please refresh the page or check that <code>posts.json</code> was generated by running <code>npm run build</code>.</p>';
      }
    }
  }

  async function initPostReader() {
    const articleRoot = document.getElementById('post-article');
    const notFound = document.getElementById('post-not-found');
    if (!articleRoot) return;

    const params = new URLSearchParams(window.location.search);
    const requestedSlug = params.get('slug');

    try {
      const indexRes = await fetch('posts.json', { cache: 'no-cache' });
      if (!indexRes.ok) throw new Error(`HTTP ${indexRes.status}`);
      const posts = await indexRes.json();

      const post = requestedSlug
        ? posts.find((p) => p.slug === requestedSlug)
        : posts[0];

      if (!post) {
        articleRoot.hidden = true;
        if (notFound) notFound.hidden = false;
        document.title = 'Post Not Found | Board Games Art';
        return;
      }

      const mdRes = await fetch(post.file || `content/posts/${encodeURIComponent(post.slug)}.md`, {
        cache: 'no-cache',
      });
      if (!mdRes.ok) throw new Error(`HTTP ${mdRes.status}`);
      const rawMarkdown = await mdRes.text();

      // Update SEO metadata dynamically
      const fullTitle = `${post.title} | Board Games Art`;
      const postCanonical = `https://boardgamesart.com/post.html?slug=${encodeURIComponent(post.slug)}`;
      const absCover = post.cover_image
        ? /^https?:\/\//i.test(post.cover_image)
          ? post.cover_image
          : `https://boardgamesart.com/${post.cover_image.replace(/^\/+/, '')}`
        : 'https://boardgamesart.com/assets/images/og-cover.jpg';
      const setMeta = (selector, attr, value) => {
        const el = document.querySelector(selector);
        if (el && value) el.setAttribute(attr, value);
      };

      document.title = fullTitle;
      setMeta('meta[name="description"]', 'content', post.excerpt);
      setMeta('link[rel="canonical"]', 'href', postCanonical);
      setMeta('meta[property="og:title"]', 'content', fullTitle);
      setMeta('meta[property="og:description"]', 'content', post.excerpt);
      setMeta('meta[property="og:url"]', 'content', postCanonical);
      setMeta('meta[property="og:image"]', 'content', absCover);
      setMeta('meta[name="twitter:title"]', 'content', fullTitle);
      setMeta('meta[name="twitter:description"]', 'content', post.excerpt);
      setMeta('meta[name="twitter:image"]', 'content', absCover);

      let ldScript = document.getElementById('post-jsonld');
      if (!ldScript) {
        ldScript = document.createElement('script');
        ldScript.type = 'application/ld+json';
        ldScript.id = 'post-jsonld';
        document.head.appendChild(ldScript);
      }
      ldScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt || '',
        image: absCover,
        datePublished: post.date || '',
        dateModified: post.date || '',
        url: postCanonical,
        author: { '@type': 'Organization', name: 'Board Games Art' },
        publisher: {
          '@type': 'Organization',
          name: 'Board Games Art',
          logo: { '@type': 'ImageObject', url: 'https://boardgamesart.com/assets/images/logox.png' },
        },
      });

      // Populate header
      const tagEl = document.getElementById('post-category');
      const dateEl = document.getElementById('post-date');
      const readTimeEl = document.getElementById('post-reading-time');
      const titleEl = document.getElementById('post-title');
      const leadEl = document.getElementById('post-excerpt');
      const coverEl = document.getElementById('post-cover');
      const bodyEl = document.getElementById('post-body');

      if (tagEl) tagEl.textContent = post.category || 'Guides';
      if (dateEl) {
        dateEl.textContent = formatDate(post.date);
        dateEl.setAttribute('datetime', post.date || '');
      }
      if (readTimeEl) readTimeEl.textContent = post.reading_time || '';
      if (titleEl) titleEl.textContent = post.title;
      if (leadEl) {
        leadEl.textContent = post.excerpt || '';
        leadEl.hidden = !post.excerpt;
      }
      if (coverEl) {
        if (post.cover_image) {
          coverEl.src = resolveAssetUrl(post.cover_image);
          coverEl.alt = post.title;
          coverEl.hidden = false;
        } else {
          coverEl.hidden = true;
        }
      }
      if (bodyEl) {
        bodyEl.innerHTML = renderMarkdown(rawMarkdown);
      }

      articleRoot.hidden = false;
      if (notFound) notFound.hidden = true;

      // Render up to 3 other articles if available
      const moreWrap = document.getElementById('more-posts-section');
      const moreGrid = document.getElementById('more-posts-grid');
      const others = posts.filter((p) => p.slug !== post.slug).slice(0, 3);
      if (moreWrap && moreGrid && others.length > 0) {
        moreGrid.innerHTML = others.map(renderBlogCard).join('');
        moreWrap.hidden = false;
      }
    } catch (err) {
      articleRoot.hidden = true;
      if (notFound) notFound.hidden = false;
    }
  }

  initBlogIndex();
  initPostReader();
})();
