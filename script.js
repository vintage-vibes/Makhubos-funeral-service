
(function () {
    const $ = s => document.querySelector(s),
        $$ = s => [...document.querySelectorAll(s)];

    const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const WA = "27737507601"; /* EDIT: WhatsApp number, country code first, no + or spaces */

    $("#year").textContent = new Date().getFullYear();

    /* menu */
    const header = $("#header");

    $("#burger").onclick = () => header.classList.toggle("open");

    $$("#nav a").forEach(a => a.onclick = () => header.classList.remove("open"));

    /* statement words */
    const st = $("#stText");

    st.innerHTML = st.textContent.trim().split(/\s+/).map(w => '<span class="w">' + w + '</span>').join(" ");

    const words = $$(".w");

    /* reveal + rings */
    const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return;

        e.target.classList.add("in");

        io.unobserve(e.target);

        const n = e.target.querySelector && e.target.querySelector("[data-n]");

        if (n) count(n);
    }), { threshold: .2 });

    $$(".rv,.ring").forEach(el => io.observe(el));

    function count(el) {
        const to = +el.dataset.n,
            t0 = performance.now();

        (function f(t) {
            const p = clamp((t - t0) / 1600);

            el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));

            if (p < 1) requestAnimationFrame(f);
        })(t0);
    }

    /* hover list preview */
    const peek = $("#peek"),
        pimg = peek.querySelector("img");

    let px = 0,
        py = 0,
        cx = 0,
        cy = 0,
        over = false;

    $$(".row").forEach(r => {
        r.addEventListener("mouseenter", () => {
            const src = r.querySelector("img").getAttribute("src");

            pimg.style.opacity = 0;

            pimg.onload = () => pimg.style.opacity = 1;

            pimg.src = src;

            peek.classList.add("on");

            over = true;
        });

        r.addEventListener("mouseleave", () => {
            peek.classList.remove("on");

            over = false;
        });
    });

    addEventListener("mousemove", e => {
        px = e.clientX + 30;
        py = e.clientY - 190;
    });

    (function loop() {
        cx += (px - cx) * .14;
        cy += (py - cy) * .14;

        peek.style.left = cx + "px";
        peek.style.top = cy + "px";

        requestAnimationFrame(loop);
    })();

    /* enquiry builder */
    const picked = new Set(),
        list = $("#briefList"),
        send = $("#briefSend");

    function renderBrief() {
        list.innerHTML = picked.size
            ? [...picked].map(s => "<li>" + s + "</li>").join("")
            : '<li class="empty">Choose a service to add it here</li>';

        const msg = "Hello Makhubo's Funeral Services, I would like to enquire about: " + ([...picked].join(", ") || "your services") + ".";

        send.href = "https://wa.me/" + WA + "?text=" + encodeURIComponent(msg);

        send.target = "_blank";

        send.rel = "noopener";
    }

    $$(".chip").forEach(c => c.onclick = () => {
        c.classList.toggle("on");

        const t = c.textContent;

        picked.has(t) ? picked.delete(t) : picked.add(t);

        renderBrief();
    });

    renderBrief();

    /* contact form */
    $("#form").onsubmit = e => {
        e.preventDefault();

        const m = "Hello Makhubo's Funeral Services. My name is " + $("#fName").value + " (phone: " + $("#fPhone").value + ")" + ($("#fBranch").value ? ", nearest branch: " + $("#fBranch").value : "") + ". " + $("#fMsg").value;

        window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(m), "_blank");
    };

    /* testimonial arrows */
    const tm = $("#tm");

    $("#tmPrev").onclick = () => tm.scrollBy({ left: -440, behavior: "smooth" });

    $("#tmNext").onclick = () => tm.scrollBy({ left: 440, behavior: "smooth" });

    /* scroll-driven */
   const prog = $("#progress"),
    stmt = $("#statement");

    const method = $("#method"),
        mItems = $$(".m-item"),
        mSlots = $$("#mImg .slot");

    const gal = $("#gallery"),
        gT = $("#gT"),
        gBar = $("#gBar"),
        gImgs = $$(".g-item img");

    let maxShift = 0,
        ticking = false;

    function measure() {
        if (!reduce) {
            maxShift = Math.max(0, gT.scrollWidth - innerWidth);

            gal.style.height = (maxShift + innerHeight) + "px";
        }

        update();
    }

    function update() {
        ticking = false;

        const y = scrollY,
            vh = innerHeight,
            vw = innerWidth;

        prog.style.transform = "scaleX(" + clamp(y / (document.documentElement.scrollHeight - vh)) + ")";

        header.classList.toggle("solid",window.scrollY > 80);

        if (reduce) return;

        // if (y < vh * 1.2) {
        //     heroImg.style.transform = "translate3d(0," + y * .25 + "px,0)";

        //     heroCopy.style.transform = "translate3d(0," + y * .18 + "px,0)";

        //     heroCopy.style.opacity = 1 - clamp(y / (vh * .75));
        // }

        const sr = stmt.getBoundingClientRect(),
            sp = clamp(-sr.top / (sr.height - vh)),
            lit = Math.round(sp * 1.15 * words.length);

        words.forEach((w, i) => w.classList.toggle("on", i < lit));

        const mr = method.getBoundingClientRect(),
            mp = clamp(-mr.top / (mr.height - vh)),
            idx = Math.min(2, Math.floor(mp * 3));

        mItems.forEach((m, i) => m.classList.toggle("on", i === idx));

        mSlots.forEach((s, i) => s.classList.toggle("on", i === idx));

        const gr = gal.getBoundingClientRect();

        if (gr.bottom > 0 && gr.top < vh) {
            const gp = clamp(-gr.top / (gal.offsetHeight - vh));

            gT.style.transform = "translate3d(" + (-gp * maxShift) + "px,0,0)";

            gBar.style.transform = "scaleX(" + gp + ")";

            gImgs.forEach(im => {
                const r = im.parentElement.getBoundingClientRect();

                im.style.transform = "translate3d(" + (((r.left + r.width / 2 - vw / 2) / vw) * -8) + "%,0,0)";
            });
        }
    }

    addEventListener("scroll", () => {
        if (!ticking) {
            ticking = true;

            requestAnimationFrame(update);
        }
    }, { passive: true });

    addEventListener("resize", measure);

    addEventListener("load", measure);

    measure();
})();


document.getElementById("year").textContent =
    new Date().getFullYear();


/* 3D BRANCH CARD MOVEMENT */

const locationCards = document.querySelectorAll('.location-card');

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {

    locationCards.forEach(card => {

        card.addEventListener('mousemove', (e) => {

            const rect = card.getBoundingClientRect();

            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateY = ((x - centerX) / centerX) * 5;
            const rotateX = ((centerY - y) / centerY) * 5;

            card.style.setProperty('--rx', `${rotateX}deg`);
            card.style.setProperty('--ry', `${rotateY}deg`);

        });

        card.addEventListener('mouseleave', () => {

            card.style.setProperty('--rx', '0deg');
            card.style.setProperty('--ry', '0deg');

        });

    });

}



/* ==========================================
   3D HERO — GSAP SCROLLTRIGGER
========================================== */

gsap.registerPlugin(ScrollTrigger);

const hero = document.querySelector(".hero-3d");

if (hero) {

    const heroImage = hero.querySelector(".hero-image");
    const heroImg = hero.querySelector(".hero-image img");
    const heroCopy = hero.querySelector("#heroCopy");
    const heroHeading = hero.querySelector(".hero-heading");
    const heroLabel = hero.querySelector(".hero-label");
    const heroDescription = hero.querySelector(".hero-description");
    const heroActions = hero.querySelector(".hero-actions");
    const heroScroll = hero.querySelector("#heroScroll");
    const heroOverlay = hero.querySelector(".hero-overlay");

    const mm = gsap.matchMedia();

    // DESKTOP 3D EXPERIENCE

    mm.add("(min-width: 601px)", () => {

        const timeline = gsap.timeline({

            scrollTrigger: {
                trigger: hero,
                start: "top top",
                end: "+=100%",
                scrub: 1,
                pin: true,
                anticipatePin: 1,
                invalidateOnRefresh: true
            }

        });

        timeline

            // Background moves forward
            .to(heroImage, {
                scale: 1.2,
                rotationY: -9,
                rotationX: 3,
                z: 100,
                ease: "none"
            }, 0)

            // Image zoom
            .to(heroImg, {
                scale: 1.3,
                ease: "none"
            }, 0)

            // Headline moves forward and upwards
            .to(heroHeading, {
                y: -100,
                z: 100,
                rotationX: -12,
                opacity: 0,
                ease: "none"
            }, 0.15)

            // Copy moves away
            .to(heroCopy, {
                y: -180,
                opacity: 0,
                ease: "none"
            }, 0.2)

            // Overlay becomes darker
            .to(heroOverlay, {
                opacity: 1,
                ease: "none"
            }, 0.3)

            // Scroll indicator disappears
            .to(heroScroll, {
                opacity: 0,
                y: 30,
                ease: "none"
            }, 0);

        return () => {
            timeline.scrollTrigger?.kill();
            timeline.kill();
        };

    });

    // MOBILE EXPERIENCE

    mm.add("(max-width: 600px)", () => {

        const timeline = gsap.timeline({

            scrollTrigger: {
                trigger: hero,
                start: "top top",
                end: "+=65%",
                scrub: 1,
                pin: true,
                anticipatePin: 1
            }

        });

        timeline

            .to(heroImg, {
                scale: 1.22,
                ease: "none"
            }, 0)

            .to(heroHeading, {
                y: -55,
                opacity: 0,
                ease: "none"
            }, 0.25)

            .to(heroCopy, {
                y: -100,
                opacity: 0,
                ease: "none"
            }, 0.3)

            .to(heroScroll, {
                opacity: 0,
                ease: "none"
            }, 0);

        return () => {
            timeline.scrollTrigger?.kill();
            timeline.kill();
        };

    });

    // INITIAL ENTRANCE ANIMATION

    if (!window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches) {

        gsap.fromTo(
            ".hero-3d .hero-label",
            { y: 25, opacity: 0 },
            { y: 0, opacity: 1, duration: 1, delay: .2 }
        );

        gsap.fromTo(
            ".hero-3d .hero-heading",
            { y: 70, opacity: 0, rotationX: -10 },
            {
                y: 0,
                opacity: 1,
                rotationX: 0,
                duration: 1.3,
                delay: .35,
                ease: "power3.out"
            }
        );

        gsap.fromTo(
            ".hero-3d .hero-description, .hero-3d .hero-actions",
            { y: 30, opacity: 0 },
            {
                y: 0,
                opacity: 1,
                duration: 1,
                delay: .75,
                stagger: .15,
                ease: "power2.out"
            }
        );

    }
    window.addEventListener("load", () => {
    ScrollTrigger.refresh();
});

}
