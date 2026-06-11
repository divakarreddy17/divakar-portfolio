// ================================================================
// MAIN.JS — Nav, Scroll-Reveal, PDF Modal, Download
// Edit this file to customize interactions
// ================================================================

// ────────────────────────────────────────────
// PDF RESUME PATH
// Change this if you rename or move the PDF
// ────────────────────────────────────────────
var RESUME_PATH = './Divakar_Resume.pdf';

// ── MOBILE NAV ─────────────────────────────
(function(){
    var hamburger = document.getElementById('hamburger');
    var navLinks  = document.getElementById('navLinks');
    if(hamburger && navLinks){
        hamburger.addEventListener('click', function(){
            navLinks.classList.toggle('open');
        });
        var links = navLinks.querySelectorAll('a');
        for(var i=0; i<links.length; i++){
            links[i].addEventListener('click', function(){
                navLinks.classList.remove('open');
            });
        }
    }
})();

// ── SCROLL-REVEAL ANIMATION ────────────────
(function(){
    var revealObserver = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
            if(entry.isIntersecting){
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, {threshold: 0.15});

    var elements = document.querySelectorAll(
        'section > .container, #hero .hero-content, .project-card, .timeline-item, .skill-category, .edu-card, .cert-item, .stat-card'
    );
    elements.forEach(function(el){
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        revealObserver.observe(el);
    });

    // Hero appears immediately
    setTimeout(function(){
        var hero = document.querySelector('#hero .hero-content');
        if(hero){ hero.style.opacity = '1'; hero.style.transform = 'translateY(0)'; }
    }, 200);
})();

// ── PDF MODAL ──────────────────────────────
(function(){
    var modal    = document.getElementById('pdfModal');
    var embed    = document.getElementById('pdfEmbed');
    var fallback = document.getElementById('pdfFallback');
    var modalTimeout = null;

    // --- OPEN MODAL ---
    window.openPdfModal = function(){
        if(!modal || !embed){ return; }
        embed.src = RESUME_PATH;
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';

        // Fallback: if embed doesn't trigger onload within 3s, show fallback link
        if(fallback){ fallback.classList.remove('show'); }
        embed.removeAttribute('data-loaded');

        if(modalTimeout){ clearTimeout(modalTimeout); }
        modalTimeout = setTimeout(function(){
            if(!embed.getAttribute('data-loaded') && fallback){
                fallback.classList.add('show');
            }
        }, 3000);

        embed.onload = function(){
            embed.setAttribute('data-loaded', '1');
            if(modalTimeout){ clearTimeout(modalTimeout); }
            if(fallback){ fallback.classList.remove('show'); }
        };
    };

    // --- CLOSE MODAL ---
    window.closePdfModal = function(){
        if(!modal){ return; }
        if(modalTimeout){ clearTimeout(modalTimeout); modalTimeout = null; }
        modal.classList.remove('open');
        document.body.style.overflow = '';
        if(fallback){ fallback.classList.remove('show'); }
        // Clear embed after transition
        setTimeout(function(){
            if(embed){ embed.src = ''; embed.removeAttribute('data-loaded'); }
        }, 350);
    };

    // --- CLOSE ON OVERLAY CLICK ---
    if(modal){
        modal.addEventListener('click', function(e){
            if(e.target === modal){ window.closePdfModal(); }
        });
    }

    // --- CLOSE ON ESCAPE ---
    document.addEventListener('keydown', function(e){
        if(e.key === 'Escape' && modal && modal.classList.contains('open')){
            window.closePdfModal();
        }
    });

    // --- WIRE UP CLOSE BUTTON ---
    var closeBtn = document.querySelector(".pdf-modal-close");
    if(closeBtn){
        closeBtn.addEventListener("click", function(e){
            e.preventDefault();
            window.closePdfModal();
        });
    }
    // --- WIRE UP VIEW BUTTON ---
    var viewBtn = document.getElementById('viewResumeBtn');
    if(viewBtn){
        viewBtn.addEventListener('click', function(e){
            e.preventDefault();
            window.openPdfModal();
        });
    }
})();

// ── CONSOLE WELCOME ────────────────────────
console.log('%c👋 Welcome to Divakara K N Portfolio %c| %cStatistical Programmer',
    'color:#00d4ff;font-size:18px;',
    '',
    'color:#7b5cff;');
console.log('%cAll resume actions are working. Edit js/main.js to customize.',
    'color:#9898b0;');
