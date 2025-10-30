// Performance optimizations and smooth animations for Pay-Track-Pro

// Debounce function to limit the rate at which a function can fire
function debounce(func, wait, immediate) {
    let timeout;
    return function() {
        const context = this, args = arguments;
        const later = function() {
            timeout = null;
            if (!immediate) func.apply(context, args);
        };
        const callNow = immediate && !timeout;
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
        if (callNow) func.apply(context, args);
    };
}

// Add smooth scrolling to all links
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Add loading state to buttons
function enhanceButtons() {
    document.querySelectorAll('button, .btn, .nav-btn').forEach(button => {
        // Skip if already enhanced
        if (button.classList.contains('btn-enhanced')) return;
        
        button.classList.add('btn-enhanced');
        
        // Add ripple effect
        button.addEventListener('click', function(e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const ripple = document.createElement('span');
            ripple.classList.add('ripple-effect');
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            
            this.appendChild(ripple);
            
            // Remove ripple after animation completes
            setTimeout(() => {
                ripple.remove();
            }, 600);
        });
        
        // Add loading state for buttons with data-loading attribute
        if (button.hasAttribute('data-loading')) {
            button.addEventListener('click', function() {
                this.classList.add('loading');
                this.setAttribute('disabled', 'true');
                this.innerHTML = `
                    <span class="spinner"></span>
                    <span>${this.textContent.trim()}</span>
                `;
                
                // Auto remove loading state after 3 seconds (safety)
                setTimeout(() => {
                    this.classList.remove('loading');
                    this.removeAttribute('disabled');
                    this.innerHTML = this.getAttribute('data-original-text') || this.textContent;
                }, 3000);
            });
            
            // Store original button text
            button.setAttribute('data-original-text', button.textContent.trim());
        }
    });
}

// Optimize images with lazy loading
function lazyLoadImages() {
    if ('loading' in HTMLImageElement.prototype) {
        // Native lazy loading is supported
        const images = document.querySelectorAll('img[loading="lazy"]');
        images.forEach(img => {
            img.src = img.dataset.src;
        });
    } else {
        // Fallback for browsers that don't support native lazy loading
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.classList.add('fade-in');
                    observer.unobserve(img);
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }
}

// Optimize animations for performance
function optimizeAnimations() {
    // Add will-change to elements that will be animated
    document.querySelectorAll('.card, .modal-content, .btn, .nav-btn, .ripple-effect').forEach(el => {
        el.style.willChange = 'transform, opacity';
    });
    
    // Add smooth transitions for theme changes
    document.documentElement.style.transition = 'background-color 0.3s ease, color 0.3s ease';
}

// Initialize all performance optimizations
function initPerformanceOptimizations() {
    // Initialize smooth scrolling
    initSmoothScrolling();
    
    // Enhance buttons with loading states and ripple effects
    enhanceButtons();
    
    // Lazy load images
    lazyLoadImages();
    
    // Optimize animations
    optimizeAnimations();
    
    // Debounce search inputs
    document.querySelectorAll('input[type="search"], input[type="text"][placeholder*="Search"]').forEach(input => {
        input.addEventListener('input', debounce(function() {
            // Trigger search with the current input value
            if (window.performSearch && typeof window.performSearch === 'function') {
                window.performSearch(this.value);
            }
        }, 300));
    });
    
    // Add loading state to forms
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', function(e) {
            const submitButton = this.querySelector('button[type="submit"], input[type="submit"]');
            if (submitButton) {
                submitButton.classList.add('loading');
                submitButton.setAttribute('disabled', 'true');
                
                // Store original content
                const originalContent = submitButton.innerHTML;
                submitButton.innerHTML = `
                    <span class="spinner"></span>
                    <span>${submitButton.textContent.trim()}</span>
                `;
                
                // Auto reset after 5 seconds (safety)
                setTimeout(() => {
                    submitButton.classList.remove('loading');
                    submitButton.removeAttribute('disabled');
                    submitButton.innerHTML = originalContent;
                }, 5000);
            }
        });
    });
}

// Run when DOM is fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize performance optimizations
    initPerformanceOptimizations();
    
    // Add a small delay to ensure all elements are loaded
    setTimeout(() => {
        document.body.classList.add('loaded');
    }, 100);
});

// Expose functions to global scope for easier debugging
window.PerfUtils = {
    debounce,
    initSmoothScrolling,
    enhanceButtons,
    lazyLoadImages,
    optimizeAnimations,
    initPerformanceOptimizations
};
