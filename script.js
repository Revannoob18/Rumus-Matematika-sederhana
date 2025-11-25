// ===== DOM ELEMENTS =====
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const darkModeToggle = document.getElementById('darkModeToggle');
const menuToggle = document.getElementById('menuToggle');
const sidebar = document.getElementById('sidebar');
const menuLinks = document.querySelectorAll('.menu-link');
const categoryCards = document.querySelectorAll('.category-card');
const pageSections = document.querySelectorAll('.page-section');
const contentWrapper = document.getElementById('contentWrapper');
const noResults = document.getElementById('noResults');

// ===== DARK MODE =====
function initDarkMode() {
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode === 'enabled') {
        document.body.classList.add('dark-mode');
        updateDarkModeIcon(true);
    }
}

function updateDarkModeIcon(isDark) {
    const icon = darkModeToggle.querySelector('.mode-icon');
    icon.textContent = isDark ? '☀️' : '🌙';
}

darkModeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    
    localStorage.setItem('darkMode', isDark ? 'enabled' : 'disabled');
    updateDarkModeIcon(isDark);
    
    // Animate toggle
    darkModeToggle.style.transform = 'rotate(360deg)';
    setTimeout(() => {
        darkModeToggle.style.transform = '';
    }, 300);
});

// ===== NAVIGATION =====
function navigateToPage(pageId) {
    // Remove active class from all sections
    pageSections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Add active class to target section
    const targetSection = document.getElementById(pageId);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Update menu active state
        menuLinks.forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === pageId) {
                link.classList.add('active');
            }
        });
        
        // Scroll to top smoothly
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        
        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('active');
        }
        
        // Clear search
        searchInput.value = '';
        showAllCards();
    }
}

// Menu link click handlers
menuLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const pageId = link.dataset.page;
        navigateToPage(pageId);
    });
});

// Category card click handlers (from Beranda)
categoryCards.forEach(card => {
    card.addEventListener('click', () => {
        const category = card.dataset.category;
        navigateToPage(category);
    });
});

// Logo click - back to home
document.querySelector('.nav-logo').addEventListener('click', () => {
    navigateToPage('beranda');
});

// ===== MOBILE MENU TOGGLE =====
menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('active');
});

// Close sidebar when clicking outside (mobile)
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
        if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
            sidebar.classList.remove('active');
        }
    }
});

// ===== SEARCH FUNCTIONALITY =====
function performSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    if (searchTerm === '') {
        showAllCards();
        return;
    }
    
    let resultsFound = false;
    
    // Search through all formula cards
    pageSections.forEach(section => {
        if (section.id === 'beranda') return; // Skip beranda
        
        const cards = section.querySelectorAll('.formula-card');
        let sectionHasResults = false;
        
        cards.forEach(card => {
            const title = card.querySelector('.formula-title')?.textContent.toLowerCase() || '';
            const content = card.textContent.toLowerCase();
            const keywords = card.dataset.keywords || '';
            
            if (title.includes(searchTerm) || content.includes(searchTerm) || keywords.includes(searchTerm)) {
                card.style.display = 'block';
                sectionHasResults = true;
                resultsFound = true;
                
                // Highlight the card briefly
                card.style.animation = 'none';
                setTimeout(() => {
                    card.style.animation = 'fadeInUp 0.5s ease-out forwards';
                }, 10);
            } else {
                card.style.display = 'none';
            }
        });
        
        // Show section if it has results
        if (sectionHasResults) {
            section.classList.add('active');
        } else {
            section.classList.remove('active');
        }
    });
    
    // Show/hide no results message
    if (resultsFound) {
        contentWrapper.style.display = 'block';
        noResults.style.display = 'none';
    } else {
        contentWrapper.style.display = 'none';
        noResults.style.display = 'block';
    }
    
    // Update menu to show we're in search mode
    menuLinks.forEach(link => link.classList.remove('active'));
}

function showAllCards() {
    // Show all cards
    const allCards = document.querySelectorAll('.formula-card');
    allCards.forEach(card => {
        card.style.display = 'block';
    });
    
    // Reset to show only active section
    const activeSection = document.querySelector('.page-section.active');
    if (activeSection) {
        pageSections.forEach(section => {
            if (section !== activeSection) {
                section.classList.remove('active');
            }
        });
    } else {
        // If no section is active, show beranda
        navigateToPage('beranda');
    }
    
    contentWrapper.style.display = 'block';
    noResults.style.display = 'none';
}

// Search event listeners
searchBtn.addEventListener('click', performSearch);

searchInput.addEventListener('keyup', (e) => {
    if (e.key === 'Enter') {
        performSearch();
    }
});

// Real-time search (debounced)
let searchTimeout;
searchInput.addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        if (searchInput.value.length > 2 || searchInput.value.length === 0) {
            performSearch();
        }
    }, 300);
});

// ===== SMOOTH SCROLLING FOR ANCHOR LINKS =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#') {
            e.preventDefault();
            const targetId = href.substring(1);
            navigateToPage(targetId);
        }
    });
});

// ===== KEYBOARD SHORTCUTS =====
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + K for search focus
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInput.focus();
    }
    
    // Ctrl/Cmd + D for dark mode toggle
    if ((e.ctrlKey || e.metaKey) && e.key === 'd') {
        e.preventDefault();
        darkModeToggle.click();
    }
    
    // Escape to clear search
    if (e.key === 'Escape') {
        if (searchInput.value) {
            searchInput.value = '';
            showAllCards();
            searchInput.blur();
        }
    }
});

// ===== MATHJAX CONFIGURATION =====
window.MathJax = {
    tex: {
        inlineMath: [['\\(', '\\)']],
        displayMath: [['\\[', '\\]']],
        processEscapes: true,
        processEnvironments: true
    },
    options: {
        skipHtmlTags: ['script', 'noscript', 'style', 'textarea', 'pre']
    },
    startup: {
        pageReady: () => {
            return MathJax.startup.defaultPageReady().then(() => {
                console.log('MathJax initial typesetting complete');
            });
        }
    }
};

// Function to retypeset MathJax when content changes
function retypeset() {
    if (window.MathJax && window.MathJax.typesetPromise) {
        window.MathJax.typesetPromise().catch((err) => console.log('MathJax typeset error:', err));
    }
}

// Observer for dynamic content changes
const observer = new MutationObserver((mutations) => {
    let shouldRetypeset = false;
    mutations.forEach((mutation) => {
        if (mutation.type === 'childList' || mutation.type === 'attributes') {
            shouldRetypeset = true;
        }
    });
    if (shouldRetypeset) {
        setTimeout(retypeset, 100);
    }
});

// Observe the content wrapper for changes
observer.observe(contentWrapper, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style']
});

// ===== INTERSECTION OBSERVER FOR ANIMATIONS =====
const animateOnScroll = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
});

// Apply to all formula cards
document.querySelectorAll('.formula-card').forEach(card => {
    animateOnScroll.observe(card);
});

// ===== WINDOW RESIZE HANDLER =====
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Close sidebar on desktop when resizing from mobile
        if (window.innerWidth > 768) {
            sidebar.classList.remove('active');
        }
    }, 250);
});

// ===== BACK TO TOP FUNCTIONALITY =====
let scrollTimeout;
window.addEventListener('scroll', () => {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(() => {
        // Can add back-to-top button here if needed
    }, 100);
});

// ===== COPY FORMULA TO CLIPBOARD =====
document.querySelectorAll('.formula-math').forEach(formula => {
    formula.style.cursor = 'pointer';
    formula.title = 'Klik untuk menyalin';
    
    formula.addEventListener('click', function() {
        const text = this.textContent;
        navigator.clipboard.writeText(text).then(() => {
            // Visual feedback
            const originalBg = this.style.backgroundColor;
            this.style.backgroundColor = 'var(--primary-light)';
            this.style.color = 'white';
            
            setTimeout(() => {
                this.style.backgroundColor = originalBg;
                this.style.color = '';
            }, 300);
            
            // Show tooltip
            const tooltip = document.createElement('div');
            tooltip.textContent = 'Tersalin!';
            tooltip.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: var(--primary-color);
                color: white;
                padding: 1rem 2rem;
                border-radius: 8px;
                font-weight: 600;
                z-index: 10000;
                animation: fadeIn 0.3s ease;
            `;
            document.body.appendChild(tooltip);
            
            setTimeout(() => {
                tooltip.style.animation = 'fadeOut 0.3s ease';
                setTimeout(() => tooltip.remove(), 300);
            }, 1000);
        }).catch(err => {
            console.error('Failed to copy:', err);
        });
    });
});

// ===== PRINT FUNCTIONALITY =====
function printFormulas() {
    window.print();
}

// Can add print button if needed
// Add keyboard shortcut for print (Ctrl/Cmd + P is default)

// ===== INITIALIZE APP =====
function init() {
    console.log('🧮 Rumus Matematika Lengkap - Initialized');
    
    // Load dark mode preference
    initDarkMode();
    
    // Make sure MathJax renders on load
    if (window.MathJax) {
        retypeset();
    }
    
    // Show welcome message (optional)
    console.log('💡 Tips: Gunakan Ctrl+K untuk fokus pencarian, Ctrl+D untuk dark mode');
}

// Run initialization when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ===== EXPORT FOR DEBUGGING =====
window.rumusApp = {
    navigateToPage,
    performSearch,
    showAllCards,
    retypeset,
    version: '1.0.0'
};
