const API_URL = 'https://watermark-remover.mokhalifa83.workers.dev/api';

document.addEventListener('DOMContentLoaded', () => {
    // Mobile navigation toggle (all pages)
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');
    if (navToggle && navLinks) {
        navToggle.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            navToggle.setAttribute('aria-expanded', String(isOpen));
        });
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
                navToggle.setAttribute('aria-expanded', 'false');
            });
        });
    }

    // Blog category filter (blog.html)
    const filterButtons = document.querySelectorAll('.filter-btn');
    const blogCards = document.querySelectorAll('.blog-card[data-category]');
    if (filterButtons.length && blogCards.length) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                const category = btn.getAttribute('data-filter');
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                blogCards.forEach(card => {
                    if (category === 'all' || card.getAttribute('data-category') === category) {
                        card.classList.remove('hidden');
                    } else {
                        card.classList.add('hidden');
                    }
                });
            });
        });
    }

    // FAQ accordion (index.html & article pages)
    const faqQuestions = document.querySelectorAll('.faq-question');
    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const item = question.parentElement;
            const isActive = item.classList.contains('active');
            document.querySelectorAll('.faq-item').forEach(otherItem => {
                otherItem.classList.remove('active');
                const otherAnswer = otherItem.querySelector('.faq-answer');
                if (otherAnswer) otherAnswer.style.maxHeight = null;
            });
            if (!isActive) {
                item.classList.add('active');
                const answer = item.querySelector('.faq-answer');
                if (answer) answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    // Contact form Formspree AJAX handler (contact.html)
    const contactForm = document.getElementById('contact-form');
    const contactStatus = document.getElementById('contact-status');
    const contactSubmitBtn = document.getElementById('contact-submit-btn');
    if (contactForm && contactStatus && contactSubmitBtn) {
        const submitBtnText = contactSubmitBtn.querySelector('.btn-text');
        contactForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            contactStatus.className = 'form-status hidden';
            contactStatus.textContent = '';
            contactSubmitBtn.disabled = true;
            if (submitBtnText) submitBtnText.textContent = 'Sending...';

            try {
                const formData = new FormData(contactForm);
                const response = await fetch(contactForm.action, {
                    method: contactForm.method || 'POST',
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    contactForm.reset();
                    contactStatus.textContent = 'Thank you! Your message has been sent and we will get back to you shortly.';
                    contactStatus.className = 'form-status success';
                } else {
                    const data = await response.json().catch(() => ({}));
                    const msg = data.errors && data.errors.length
                        ? data.errors.map(err => err.message).join(', ')
                        : 'Oops! There was a problem submitting your message. Please try again.';
                    contactStatus.textContent = msg;
                    contactStatus.className = 'form-status error';
                }
            } catch (err) {
                contactStatus.textContent = 'Network error while sending your message. Please check your connection and try again.';
                contactStatus.className = 'form-status error';
            } finally {
                contactSubmitBtn.disabled = false;
                if (submitBtnText) submitBtnText.textContent = 'Send Message';
            }
        });
    }

    // Video extraction tool (index.html)
    const urlInput = document.getElementById('url-input');
    const removeBtn = document.getElementById('remove-btn');
    const errorMessage = document.getElementById('error-message');
    const resultContainer = document.getElementById('result-container');
    const downloadBtn = document.getElementById('download-btn');
    const resetBtn = document.getElementById('reset-btn');

    if (!urlInput || !removeBtn || !errorMessage || !resultContainer || !downloadBtn || !resetBtn) {
        return;
    }

    const btnText = removeBtn.querySelector('.btn-text');
    const loader = removeBtn.querySelector('.loader');
    const defaultBtnLabel = btnText ? btnText.textContent.trim() : 'Export Clean Video';

    removeBtn.addEventListener('click', async () => {
        const url = urlInput.value.trim();
        if (!url) {
            showError('Please enter a valid Meta AI video URL');
            return;
        }
        showError('');
        resultContainer.classList.add('hidden');
        setLoading(true);

        if (typeof gtag === 'function') {
            gtag('event', 'click', {
                event_category: 'engagement',
                event_label: 'export_clean_video_button'
            });
        }

        try {
            const response = await fetch(API_URL + '/extract', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url }),
            });
            const data = await response.json();
            if (!response.ok || data.error) throw new Error(data.error || 'Failed to process video');
            showResult(data.video_url);
        } catch (error) {
            showError(error.message);
        } finally {
            setLoading(false);
        }
    });

    function setLoading(isLoading) {
        if (isLoading) {
            removeBtn.disabled = true;
            if (btnText) btnText.textContent = 'Processing...';
            if (loader) loader.classList.remove('hidden');
        } else {
            removeBtn.disabled = false;
            if (btnText) btnText.textContent = defaultBtnLabel;
            if (loader) loader.classList.add('hidden');
        }
    }

    function showError(message) {
        errorMessage.textContent = message;
        if (message) errorMessage.classList.remove('hidden');
        else errorMessage.classList.add('hidden');
    }

    function showResult(videoUrl) {
        resultContainer.classList.remove('hidden');
        urlInput.parentElement.classList.add('hidden');

        const proxyUrl = API_URL + '/proxy?url=' + encodeURIComponent(videoUrl) + '&filename=clearviewvideo_export.mp4';
        downloadBtn.href = proxyUrl;
        downloadBtn.setAttribute('download', 'clearviewvideo_export.mp4');

        const videoWrapper = resultContainer.querySelector('.video-wrapper');
        videoWrapper.innerHTML = `
            <video controls width="100%" style="border-radius: 8px; background: #000;" autoplay
                src="${proxyUrl}"
                onerror="this.parentElement.innerHTML += '<p style=\'color: #ff4d4d; margin-top: 10px;\'>Error loading video. The link may have expired. Please try again.</p>'">
                Your browser does not support the video tag.
            </video>
        `;
    }

    resetBtn.addEventListener('click', () => {
        resultContainer.classList.add('hidden');
        urlInput.value = '';
        urlInput.parentElement.classList.remove('hidden');
        const videoWrapper = resultContainer.querySelector('.video-wrapper');
        videoWrapper.innerHTML = '';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
});
