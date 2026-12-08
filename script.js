/* =========================================
   DIKSHA'S BIRTHDAY SURPRISE
   FIXED JAVASCRIPT
   Navigation + Fireworks + Pixel Reveal
   + Birthday Heading + Balloon Animation
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    // =====================================
    // 1. ELEMENTS
    // =====================================

    const welcomeScene = document.getElementById("welcomeScene");
    const giftScene = document.getElementById("giftScene");
    const memoryScene = document.getElementById("memoryScene");
    const cakeScene = document.getElementById("cakeScene");
    const balloonScene = document.getElementById("balloonScene");

    const startButton = document.getElementById("startButton");
    const giftBoxButton = document.getElementById("giftBoxButton");
    const continueButton = document.getElementById("continueButton");
    const memoryContinue = document.getElementById("memoryContinue");
    const cakeContinue = document.getElementById("cakeContinue");
    const balloonContinue = document.getElementById("balloonContinue");

    const giftReveal = document.getElementById("giftReveal");
    const giftDescription = document.getElementById("giftDescription");
    const tapInstruction = document.getElementById("tapInstruction");

    const balloonHint = document.getElementById("balloonHint");
    const revealedMessage = document.getElementById("revealedMessage");

    const balloons = document.querySelectorAll(".balloon");

    // =====================================
    // 2. SCENE NAVIGATION
    // =====================================

    function showScene(scene) {
        if (!scene) return;

        document.querySelectorAll(".scene").forEach(item => {
            item.classList.remove("active");
        });

        scene.classList.add("active");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    startButton?.addEventListener("click", () => {
        showScene(giftScene);
    });

    continueButton?.addEventListener("click", () => {
        showScene(memoryScene);
    });

    memoryContinue?.addEventListener("click", () => {
        showScene(cakeScene);
    });

    cakeContinue?.addEventListener("click", () => {
        showScene(balloonScene);
    });

    // =====================================
    // 3. FIREWORKS
    // =====================================

    function createFireworksLayer(scene, id) {
        if (!scene) return null;

        let layer = document.getElementById(id);

        if (!layer) {
            layer = document.createElement("div");
            layer.className = "fireworks-layer";
            layer.id = id;
            scene.appendChild(layer);
        }

        return layer;
    }

    const giftFireworks = createFireworksLayer(
        giftScene, "giftFireworks"
    );

    const cakeFireworks = createFireworksLayer(
        cakeScene, "cakeFireworks"
    );

    function launchFireworks(container, bursts = 7) {
        if (!container) return;

        const colors = [
            "#d6a8ff",
            "#f4b8d8",
            "#f3d58a",
            "#c6a7ff",
            "#ffffff"
        ];

        for (let b = 0; b < bursts; b++) {

            setTimeout(() => {

                const burst = document.createElement("div");
                burst.className = "firework-burst";

                burst.style.left = (10 + Math.random() * 80) + "%";
                burst.style.top = (10 + Math.random() * 65) + "%";

                container.appendChild(burst);

                for (let i = 0; i < 28; i++) {

                    const particle = document.createElement("span");
                    particle.className = "firework-particle";

                    const angle = (Math.PI * 2 * i) / 28;
                    const distance = 45 + Math.random() * 75;

                    particle.style.setProperty(
                        "--dx",
                        Math.cos(angle) * distance + "px"
                    );

                    particle.style.setProperty(
                        "--dy",
                        Math.sin(angle) * distance + "px"
                    );

                    const color =
                        colors[Math.floor(Math.random() * colors.length)];

                    particle.style.background = color;
                    particle.style.color = color;

                    burst.appendChild(particle);
                }

                setTimeout(() => burst.remove(), 1500);

            }, b * 450);
        }
    }

    // =====================================
    // 4. GIFT BOX OPENING
    // =====================================

    let giftOpened = false;

    giftBoxButton?.addEventListener("click", () => {

        if (giftOpened) return;

        giftOpened = true;

        giftBoxButton.classList.add("opened");

        if (giftDescription) {
            giftDescription.textContent =
                "A little happiness, specially wrapped for you.";
        }

        if (tapInstruction) {
            tapInstruction.style.display = "none";
        }

        setTimeout(() => {

            giftReveal?.classList.add("show");

            launchFireworks(giftFireworks, 8);

        }, 650);

    });

    // =====================================
    // 5. BIRTHDAY HEADING ANIMATION
    // =====================================

  function animateBirthdayHeading() {
    const heading = document.querySelector("#cakeScene h2");

    if (!heading || heading.dataset.animated === "true") return;

    heading.dataset.animated = "true";

    // Text ko empty karne se PEHLE save karo
    const text = heading.textContent;
    heading.innerHTML = "";

    const nameStart = text.indexOf("Diksha");

    const directions = [
        [-350, -200], [350, -180],
        [-300, 150], [300, 200],
        [0, -300], [0, 300],
        [-400, 0], [400, 0]
    ];

    [...text].forEach((char, index) => {
        const span = document.createElement("span");

        span.className = "birthday-word";

        if (index >= nameStart) {
            span.classList.add("name-letter");
        }

        span.textContent = char === " " ? "\u00A0" : char;

        const direction = directions[index % directions.length];

        span.style.setProperty("--from-x", `${direction[0]}px`);
        span.style.setProperty("--from-y", `${direction[1]}px`);
        span.style.animationDelay = `${index * 0.06}s`;

        heading.appendChild(span);
    });
}
    

    // =====================================
    // 6. CAKE IMAGE PIXEL REVEAL
    // =====================================

    const cakeImage = cakeScene?.querySelector(".cake-art");

    let pixelAnimationStarted = false;

    function pixelReveal() {

        if (!cakeImage || pixelAnimationStarted) return;

        function startReveal() {

            if (
                !cakeImage.naturalWidth ||
                !cakeImage.naturalHeight ||
                pixelAnimationStarted
            ) return;

            pixelAnimationStarted = true;

            const wrap = cakeImage.parentElement;
            const canvas = document.createElement("canvas");

            canvas.className = "cake-pixel-canvas";

            Object.assign(canvas.style, {
                position: "absolute",
                inset: "0",
                width: "100%",
                height: "100%",
                pointerEvents: "none",
                zIndex: "3"
            });

            wrap.appendChild(canvas);

            const ctx = canvas.getContext("2d");

            if (!ctx) {
                canvas.remove();
                cakeImage.style.visibility = "visible";
                return;
            }

            const rect = cakeImage.getBoundingClientRect();

            const width = Math.max(1, Math.round(rect.width));
            const height = Math.max(1, Math.round(rect.height));

            canvas.width = width;
            canvas.height = height;

            const smallCanvas = document.createElement("canvas");
            const smallCtx = smallCanvas.getContext("2d");

            if (!smallCtx) {
                canvas.remove();
                return;
            }

            cakeImage.style.visibility = "hidden";

            let step = 1;
            const totalSteps = 22;

            function drawStep() {

                const maxDimension = Math.max(width, height);

                const resolution = Math.max(
                    5,
                    Math.floor((step / totalSteps) * maxDimension)
                );

                const smallWidth = Math.max(
                    1,
                    Math.floor(width * resolution / maxDimension)
                );

                const smallHeight = Math.max(
                    1,
                    Math.floor(height * resolution / maxDimension)
                );

                smallCanvas.width = smallWidth;
                smallCanvas.height = smallHeight;

                smallCtx.imageSmoothingEnabled = true;

                smallCtx.clearRect(
                    0, 0, smallWidth, smallHeight
                );

                smallCtx.drawImage(
                    cakeImage,
                    0, 0,
                    smallWidth, smallHeight
                );

                ctx.clearRect(0, 0, width, height);
                ctx.imageSmoothingEnabled = false;

                ctx.drawImage(
                    smallCanvas,
                    0, 0,
                    smallWidth, smallHeight,
                    0, 0,
                    width, height
                );

                if (step < totalSteps) {

                    step++;
                    setTimeout(drawStep, 100);

                } else {

                    setTimeout(() => {

                        canvas.style.transition = "opacity 0.8s ease";
                        canvas.style.opacity = "0";

                        setTimeout(() => {
                            cakeImage.style.visibility = "visible";
                            canvas.remove();
                        }, 850);

                    }, 300);
                }
            }

            drawStep();
        }

        if (cakeImage.complete && cakeImage.naturalWidth > 0) {
            startReveal();
        } else {
            cakeImage.addEventListener("load", startReveal, {
                once: true
            });
        }
    }

    // =====================================
    // 7. CONFETTI
    // =====================================

    function createConfetti() {

        const container = document.getElementById("cakeConfetti");

        if (!container) return;

        const colors = [
            "#d6a8ff",
            "#f4b8d8",
            "#f3d58a",
            "#c6a7ff",
            "#ffffff"
        ];

        for (let i = 0; i < 55; i++) {

            const piece = document.createElement("span");

            piece.className = "confetti-piece";
            piece.style.left = Math.random() * 100 + "%";
            piece.style.top = "-15px";

            piece.style.background =
                colors[Math.floor(Math.random() * colors.length)];

            piece.style.animationDelay =
                Math.random() * 2 + "s";

            container.appendChild(piece);

            setTimeout(() => piece.remove(), 5500);
        }
    }

    // =====================================
    // 8. CAKE CELEBRATION
    // =====================================

    let cakeAnimationStarted = false;

    function startCakeCelebration() {

        if (cakeAnimationStarted) return;

        if (!cakeScene?.classList.contains("active")) return;

        cakeAnimationStarted = true;

        animateBirthdayHeading();
        pixelReveal();

        launchFireworks(cakeFireworks, 10);
        createConfetti();
    }

    if (cakeScene) {

        const observer = new MutationObserver(() => {
            startCakeCelebration();
        });

        observer.observe(cakeScene, {
            attributes: true,
            attributeFilter: ["class"]
        });
    }

    // =====================================
    // 9. BALLOON SPARKLES
    // =====================================

    function createSparkles(x, y) {

        const colors = [
            "#e9c98b",
            "#f4b8d8",
            "#c6a7ff",
            "#ffffff"
        ];

        for (let i = 0; i < 16; i++) {

            const sparkle = document.createElement("span");

            sparkle.className = "sparkle-particle";

            sparkle.style.position = "fixed";
            sparkle.style.left = x + "px";
            sparkle.style.top = y + "px";

            sparkle.style.background =
                colors[Math.floor(Math.random() * colors.length)];

            const angle = Math.random() * Math.PI * 2;
            const distance = 25 + Math.random() * 65;

            sparkle.style.setProperty(
                "--dx",
                Math.cos(angle) * distance + "px"
            );

            sparkle.style.setProperty(
                "--dy",
                Math.sin(angle) * distance + "px"
            );

            document.body.appendChild(sparkle);

            setTimeout(() => sparkle.remove(), 1100);
        }
    }

    // =====================================
    // 10. WORD FLOATING FROM BALLOON
    // =====================================

    function animateFloatingWord(word, x, y) {

        const flying = document.createElement("span");

        flying.className = "flying-word";
        flying.textContent = word;

        flying.style.left = x + "px";
        flying.style.top = y + "px";

        document.body.appendChild(flying);

        const moveX = (Math.random() - 0.5) * 150;
        const moveY = -100 - Math.random() * 70;

        flying.animate(
            [
                {
                    transform: "translate(0, 0) scale(0.5)",
                    opacity: 0
                },
                {
                    transform: "translate(0, -15px) scale(1.15)",
                    opacity: 1,
                    offset: 0.2
                },
                {
                    transform:
                        `translate(${moveX}px, ${moveY}px) scale(1)`,
                    opacity: 0
                }
            ],
            {
                duration: 2300,
                easing: "ease-out",
                fill: "forwards"
            }
        );

        // Sparkle trail
        for (let i = 1; i <= 4; i++) {

            setTimeout(() => {
                createSparkles(
                    x + moveX * (i / 5),
                    y + moveY * (i / 5)
                );
            }, i * 300);
        }

        setTimeout(() => flying.remove(), 2400);
    }

    // =====================================
    // 11. FINAL SENTENCE WORD ANIMATION
    // =====================================

    const words = [
    "You",
    "are",
    "very",
    "special",
    "to",
    "me."
];

    const poppedWords = new Set();

    function revealFinalSentence() {

        if (!revealedMessage) return;

        if (balloonHint) {
            balloonHint.textContent =
                "A little message, from the heart... ♡";
        }

        const slots =
            revealedMessage.querySelectorAll(".sentence-slot");

        words.forEach((word, index) => {

            setTimeout(() => {

                const slot = slots[index];

                if (!slot) return;

                const rect = slot.getBoundingClientRect();

                const startX = window.innerWidth / 2;
                const startY = window.innerHeight / 2;

                const flying = document.createElement("span");

                flying.className = "flying-word";
                flying.textContent = word;

                flying.style.left = startX + "px";
                flying.style.top = startY + "px";

                document.body.appendChild(flying);

                const endX =
                    rect.left + rect.width / 2 - startX;

                const endY =
                    rect.top + rect.height / 2 - startY;

                const animation = flying.animate(
                    [
                        {
                            transform: "translate(-50%, -50%) scale(0.3)",
                            opacity: 0
                        },
                        {
                            transform: "translate(-50%, -50%) scale(1.3)",
                            opacity: 1,
                            offset: 0.25
                        },
                        {
                            transform:
                                `translate(calc(-50% + ${endX}px), calc(-50% + ${endY}px)) scale(1)`,
                            opacity: 1
                        }
                    ],
                    {
                        duration: 850,
                        easing: "cubic-bezier(.2,.8,.2,1)",
                        fill: "forwards"
                    }
                );

                animation.onfinish = () => {

                    slot.textContent = word;
                    slot.style.opacity = "1";

                    flying.remove();

                    slot.animate(
                        [
                            { transform: "scale(1.3)" },
                            { transform: "scale(1)" }
                        ],
                        {
                            duration: 350,
                            easing: "ease-out"
                        }
                    );
                };

            }, index * 550);

        });

        setTimeout(() => {

            if (balloonContinue) {
                balloonContinue.disabled = false;
            }

            if (balloonHint) {
                balloonHint.textContent =
                    "You are very special to me. ♡";
            }

        }, words.length * 550 + 1000);
    }

    // =====================================
    // 12. BALLOON CLICK EVENTS
    // =====================================

    balloons.forEach(balloon => {

        balloon.addEventListener("click", () => {

            const index = Number(balloon.dataset.index);

            if (
                poppedWords.has(index) ||
                index < 0 ||
                index >= words.length
            ) return;

            poppedWords.add(index);

            const rect = balloon.getBoundingClientRect();

            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            // Pop sparkles
            createSparkles(centerX, centerY);

            // Balloon se word bahar aayega
            animateFloatingWord(
                words[index],
                centerX,
                centerY
            );

            balloon.classList.add("popped");

            if (balloonHint) {
                balloonHint.textContent =
                    `${poppedWords.size} of 6 little surprises discovered ✨`;
            }

            // All six balloons popped
            if (poppedWords.size === 6) {

                setTimeout(() => {
                    revealFinalSentence();
                }, 900);
            }

        });

    });
// =====================================
// 13. BALLOON CONTINUE BUTTON
// =====================================

const letterScene = document.getElementById("letterScene");
const handwrittenText = document.getElementById("handwrittenText");
const writingCursor = document.getElementById("writingCursor");

const myLetter = `Hey!

Sabse pehle toh wish you a very, very, very Happy Birthday♡♡♡♡

I hope jitni khush tu abhi ye letter padhte hue hai, Thakur Ji aur Shree Ji tujhe hamesha itna hi khush rakhein.

Mujhe samajh mein nahi aa raha ki main kya likhun tere baare mein. Jitna likhun, utna kam hai.

Par today is your birthday! Main tera birthday utna special toh nahi bana sakta, par haan, usmein thodi happiness aur thoda bahut khaas zaroor bana sakta hoon.

Is tarah ke surprises banane ke liye multiple apps available hain, but I decided ki main khud se banaunga. I know utna achha bhi nahi bana paaya, but itna bana diya ki tujhe itni baar ka Happy Birthday ek saath wish kar sakun.

Mujhe abhi tK do hi aise friend mile jinhone mere sath bina mtlb ke dosti ki or unme se ek tu hai.

Tere liye itna to banta hai.

Tere saath mera har moment specail hai. Tere saath ldai bhi ki jhgda bhi but still you are my bestfriend.

Thank you for encouraging me that day. Agar us din tune mujhe itna force nahi kiya hota, toh main kabhi nahi bata pata.

Abhi bhi tere liye ek gift aur ek baat pending hai.

Jitna samajh mein aaya, maine likh diya. Pata nahi tujhe achha laga bhi hoga ya nahi, but current phase mein mujhe jitna aata tha, maine use kiya. Bas itna hi...

Aur zyada main likh nahi paaunga.

Ek baar phir se Happy Birthday BESTIE ♡

— Sid `;

let letterStarted = false;

function startHandwriting() {
    if (letterStarted || !handwrittenText) return;

    letterStarted = true;
    let index = 0;
    handwrittenText.textContent = "";

    const timer = setInterval(() => {
        handwrittenText.textContent += myLetter[index];
        index++;

        if (index >= myLetter.length) {
            clearInterval(timer);
            if (writingCursor) writingCursor.style.display = "none";
        }
    }, 75);
}

balloonContinue?.addEventListener("click", () => {
    if (balloonContinue.disabled) return;

    if (letterScene) {
        showScene(letterScene);
        startHandwriting();
    }
});

});