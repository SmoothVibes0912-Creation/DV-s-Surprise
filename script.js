// ==========================================
// AI SMART BLIND TURN SAFETY SYSTEM
// Master Controller Script
// ==========================================

let isDemoMode = true;
let isNightMode = false;
let ambulanceActive = false;
let obstacleActive = false;

let lastRedPos = 0;
let staticTimer = 0;

let lastAmbulanceState = false;
let speechUnlocked = false;


// ==========================================
// SPEECH
// ==========================================

function speak(text) {

    try {

        if (!("speechSynthesis" in window)) {
            return;
        }

        /*
           Browser user-activation restriction:
           speech will work after user interaction.
        */

        if (!speechUnlocked) {
            return;
        }

        window.speechSynthesis.cancel();

        const msg = new SpeechSynthesisUtterance(text);

        msg.lang = "en-US";
        msg.rate = 0.9;
        msg.pitch = 1;
        msg.volume = 1;

        window.speechSynthesis.speak(msg);

    } catch (e) {

        console.log("Speech synthesis unavailable.");

    }
}


// Unlock speech after first user interaction

document.addEventListener("click", function () {

    speechUnlocked = true;

}, { once: true });


// ==========================================
// SPLASH
// ==========================================

let progress = 0;

const bar = document.querySelector(".loader-fill");
const text = document.getElementById("loadingText");
const splash = document.getElementById("splash");
const welcome = document.getElementById("welcomeScreen");

const messages = [

    "🤖 Initializing AI...",
    "📡 Checking Sensors...",
    "📶 Connecting ESP32...",
    "🛰️ Activating Radar...",
    "🚗 Detecting Vehicles...",
    "🛣️ Building Smart Road...",
    "💻 Loading Dashboard...",
    "🧠 Starting AI Engine...",
    "✅ System Ready!"

];


const timer = setInterval(function () {

    progress++;

    if (bar) {
        bar.style.width = progress + "%";
    }


    if (text) {

        if (progress < 12) text.innerHTML = messages[0];
        else if (progress < 24) text.innerHTML = messages[1];
        else if (progress < 36) text.innerHTML = messages[2];
        else if (progress < 48) text.innerHTML = messages[3];
        else if (progress < 60) text.innerHTML = messages[4];
        else if (progress < 72) text.innerHTML = messages[5];
        else if (progress < 84) text.innerHTML = messages[6];
        else if (progress < 96) text.innerHTML = messages[7];
        else text.innerHTML = messages[8];

    }


    if (progress >= 100) {

        clearInterval(timer);

        setTimeout(function () {

            if (splash) {
                splash.style.display = "none";
            }

            if (welcome) {
                welcome.classList.add("show");
            }


            setTimeout(function () {

                if (welcome) {

                    welcome.classList.remove("show");
                    welcome.style.display = "none";

                }


                const dashboard = document.getElementById("dashboard");

                if (dashboard) {
                    dashboard.style.display = "block";
                }


                startClock();
                startVehicleEngine();
                startESP32DataPoller();

            }, 7000);

        }, 300);

    }

}, 70);


// ==========================================
// CLOCK
// ==========================================

function startClock() {

    setInterval(() => {

        const timeElem = document.getElementById("time");

        if (timeElem) {

            const now = new Date();

            timeElem.innerText =
                now.toLocaleTimeString();

        }

    }, 1000);

}


// ==========================================
// RESET ALERTS
// ==========================================

function resetDashboardAlerts() {

    const leftAlertElem =
        document.getElementById("leftAlert");

    const rightAlertElem =
        document.getElementById("rightAlert");

    const mainStatusElem =
        document.getElementById("systemStatus");


    if (leftAlertElem) {

        leftAlertElem.innerText =
            "STATUS: CLEAR / SAFE";

        leftAlertElem.className =
            "side-alert";

    }


    if (rightAlertElem) {

        rightAlertElem.innerText =
            "STATUS: CLEAR / SAFE";

        rightAlertElem.className =
            "side-alert";

    }


    if (mainStatusElem) {

        mainStatusElem.innerText =
            "SAFE";

        mainStatusElem.style.color =
            "lime";

    }

}


// ==========================================
// DEMO / LIVE TOGGLE
// ==========================================

function toggleDemoMode() {

    isDemoMode = !isDemoMode;

    const btn =
        document.getElementById("modeToggleBtn");

    const demoControls =
        document.querySelector(".demo-controls");

    const redCar =
        document.getElementById("redCar");

    const greenCar =
        document.getElementById("greenCar");


    if (btn) {

        btn.innerText =
            isDemoMode
                ? "🎮 Mode: DEMO"
                : "📡 Mode: LIVE (ESP32)";

    }


    resetDashboardAlerts();


    if (isDemoMode) {

        if (demoControls) {
            demoControls.style.display = "flex";
        }

        if (redCar) {
            redCar.style.opacity = "1";
        }

        if (greenCar) {
            greenCar.style.opacity = "1";
        }

        speak("Switched to Demo Simulation Mode");

    }

    else {

        if (demoControls) {
            demoControls.style.display = "none";
        }

        if (redCar) {
            redCar.style.opacity = "0";
        }

        if (greenCar) {
            greenCar.style.opacity = "0";
        }

        speak("Switched to Live ESP32 Hardware Mode");

    }

}


// ==========================================
// DEMO VEHICLE ENGINE
// ==========================================

function startVehicleEngine() {

    let redProgress = 0;
    let greenProgress = 1;

    const carSpeed = 0.002;


    function animateVehicles() {

        if (isDemoMode && !obstacleActive) {

            redProgress += carSpeed;

            if (redProgress > 0.85) {
                redProgress = 0;
            }


            greenProgress -= carSpeed;

            if (greenProgress < 0.15) {
                greenProgress = 1;
            }


            updateCarOnPath(
                "redCar",
                redProgress
            );

            updateCarOnPath(
                "greenCar",
                greenProgress
            );


            checkObstacleLogic(redProgress);

            updateDashboardData(
                redProgress,
                greenProgress
            );

        }


        requestAnimationFrame(
            animateVehicles
        );

    }


    requestAnimationFrame(
        animateVehicles
    );

}


// ==========================================
// RESPONSIVE SVG CAR POSITION
// ==========================================

function updateCarOnPath(carId, progressRatio) {

    const roadPath =
        document.getElementById("roadPath");

    const carElem =
        document.getElementById(carId);

    const roadSVG =
        document.getElementById("roadSVG");


    if (!roadPath || !carElem || !roadSVG) {
        return;
    }


    const pathLength =
        roadPath.getTotalLength();


    const safeProgress =
        Math.max(
            0,
            Math.min(
                1,
                progressRatio
            )
        );


    const offset =
        carId === "redCar"
            ? -12
            : 12;


    const point =
        roadPath.getPointAtLength(
            safeProgress * pathLength
        );


    const nextProgress =
        Math.min(
            1,
            safeProgress + 0.01
        );


    const nextPoint =
        roadPath.getPointAtLength(
            nextProgress * pathLength
        );


    const angle =
        Math.atan2(
            nextPoint.y - point.y,
            nextPoint.x - point.x
        ) * (180 / Math.PI);


    /*
       SVG coordinates are 900 x 420.
       Convert them to actual displayed pixels.
    */

    const viewBox =
        roadSVG.viewBox.baseVal;


    const rect =
        roadSVG.getBoundingClientRect();


    if (!viewBox.width || !viewBox.height) {
        return;
    }


    const scaleX =
        rect.width / viewBox.width;


    const scaleY =
        rect.height / viewBox.height;


    const x =
        point.x * scaleX;


    const y =
        point.y * scaleY;


    /*
       Offset is also scaled with map.
    */

    const scaledOffset =
        offset * scaleY;


    carElem.style.left =
        `${x}px`;

    carElem.style.top =
        `${y + scaledOffset}px`;


    carElem.style.transform =
        `translate(-50%, -50%) rotate(${angle}deg)`;

}


// ==========================================
// STATIC OBSTACLE LOGIC
// ==========================================

function checkObstacleLogic(currentRedPos) {

    if (
        Math.abs(
            currentRedPos - lastRedPos
        ) < 0.0001 &&

        currentRedPos > 0.35 &&
        currentRedPos < 0.65
    ) {

        staticTimer += 16;


        if (
            staticTimer >= 5000 &&
            !obstacleActive
        ) {

            triggerObstacleAlert(true);

        }

    }

    else {

        if (!obstacleActive) {
            staticTimer = 0;
        }

    }


    lastRedPos =
        currentRedPos;

}


// ==========================================
// DEMO DASHBOARD DATA
// ==========================================

function updateDashboardData(
    redPos,
    greenPos
) {

    if (
        ambulanceActive ||
        obstacleActive
    ) {
        return;
    }


    const redDistToCurve =
        Math.max(
            0,
            Math.round(
                Math.abs(
                    0.55 - redPos
                ) * 100
            )
        );


    const greenDistToCurve =
        Math.max(
            0,
            Math.round(
                Math.abs(
                    greenPos - 0.55
                ) * 100
            )
        );


    const leftDistance =
        document.getElementById(
            "leftDistance"
        );

    const rightDistance =
        document.getElementById(
            "rightDistance"
        );

    const leftSpeed =
        document.getElementById(
            "leftSpeed"
        );

    const rightSpeed =
        document.getElementById(
            "rightSpeed"
        );

    const leftCount =
        document.getElementById(
            "leftCount"
        );

    const rightCount =
        document.getElementById(
            "rightCount"
        );


    if (leftDistance) {

        leftDistance.innerText =
            `${redDistToCurve} cm`;

    }


    if (leftSpeed) {

        leftSpeed.innerText =
            redDistToCurve < 50
                ? `${Math.floor(Math.random() * 5 + 30)} km/h`
                : "--";

    }


    if (leftCount) {

        leftCount.innerText =
            redPos > 0.05 &&
            redPos < 0.70
                ? "1"
                : "0";

    }


    if (rightDistance) {

        rightDistance.innerText =
            `${greenDistToCurve} cm`;

    }


    if (rightSpeed) {

        rightSpeed.innerText =
            greenDistToCurve < 50
                ? `${Math.floor(Math.random() * 5 + 28)} km/h`
                : "--";

    }


    if (rightCount) {

        rightCount.innerText =
            greenPos < 0.95 &&
            greenPos > 0.30
                ? "1"
                : "0";

    }


    const leftAlertElem =
        document.getElementById(
            "leftAlert"
        );

    const rightAlertElem =
        document.getElementById(
            "rightAlert"
        );

    const mainStatusElem =
        document.getElementById(
            "systemStatus"
        );


    if (
        redPos >= 0.42 &&
        redPos <= 0.60
    ) {

        if (rightAlertElem) {

            rightAlertElem.innerText =
                "🚨 DANGER: CAR FROM LEFT!";

            rightAlertElem.className =
                "side-alert danger";

        }

    }

    else if (
        redPos >= 0.28 &&
        redPos < 0.42
    ) {

        if (rightAlertElem) {

            rightAlertElem.innerText =
                "⚠️ WARNING: CAR APPROACHING";

            rightAlertElem.className =
                "side-alert warning";

        }

    }

    else {

        if (rightAlertElem) {

            rightAlertElem.innerText =
                "STATUS: CLEAR / SAFE";

            rightAlertElem.className =
                "side-alert";

        }

    }


    if (
        greenPos <= 0.68 &&
        greenPos >= 0.50
    ) {

        if (leftAlertElem) {

            leftAlertElem.innerText =
                "🚨 DANGER: CAR FROM RIGHT!";

            leftAlertElem.className =
                "side-alert danger";

        }

    }

    else if (
        greenPos <= 0.82 &&
        greenPos > 0.68
    ) {

        if (leftAlertElem) {

            leftAlertElem.innerText =
                "⚠️ WARNING: CAR APPROACHING";

            leftAlertElem.className =
                "side-alert warning";

        }

    }

    else {

        if (leftAlertElem) {

            leftAlertElem.innerText =
                "STATUS: CLEAR / SAFE";

            leftAlertElem.className =
                "side-alert";

        }

    }


    if (
        redPos >= 0.42 &&
        greenPos <= 0.68
    ) {

        if (mainStatusElem) {

            mainStatusElem.innerText =
                "🚨 CRITICAL COLLISION RISK 🚨";

            mainStatusElem.style.color =
                "red";

        }

    }

    else if (
        redPos >= 0.28 ||
        greenPos <= 0.82
    ) {

        if (mainStatusElem) {

            mainStatusElem.innerText =
                "⚠️ CAUTION ⚠️";

            mainStatusElem.style.color =
                "yellow";

        }

    }

    else {

        if (mainStatusElem) {

            mainStatusElem.innerText =
                "SAFE";

            mainStatusElem.style.color =
                "lime";

        }

    }

}


// ==========================================
// AMBULANCE DEMO
// ==========================================

function triggerAmbulanceDemo() {

    ambulanceActive = true;


    const banner =
        document.getElementById(
            "emergencyBanner"
        );

    const bannerText =
        document.getElementById(
            "bannerText"
        );


    if (banner && bannerText) {

        banner.className = "";

        bannerText.innerText =
            "🚑 EMERGENCY: AMBULANCE APPROACHING - PLEASE GIVE WAY!";

    }


    speak(
        "Warning! Ambulance detected. Please give way!"
    );


    setTimeout(() => {

        ambulanceActive = false;

        if (banner) {
            banner.className =
                "banner-hidden";
        }

    }, 6000);

}


// ==========================================
// OBSTACLE DEMO
// ==========================================

function triggerObstacleDemo() {

    obstacleActive = true;

    triggerObstacleAlert(true);


    setTimeout(() => {

        triggerObstacleAlert(false);

    }, 6000);

}


// ==========================================
// OBSTACLE ALERT
// ==========================================

function triggerObstacleAlert(state) {

    obstacleActive = state;


    const banner =
        document.getElementById(
            "emergencyBanner"
        );

    const bannerText =
        document.getElementById(
            "bannerText"
        );


    if (state) {

        if (banner && bannerText) {

            banner.className = "";

            bannerText.innerText =
                "🚧 WARNING: STATIC OBSTACLE / ROAD BLOCKED AHEAD!";

        }


        speak(
            "Warning! Static obstacle detected on curve. Road blocked!"
        );

    }

    else {

        if (banner) {

            banner.className =
                "banner-hidden";

        }

        staticTimer = 0;

    }

}


// ==========================================
// LIVE ESP32 DATA
// ==========================================

function startESP32DataPoller() {

    setInterval(async () => {

        if (isDemoMode) {
            return;
        }


        try {

            /*
               IMPORTANT:
               Matches our ESP32 Web Server:

               /api/status

               leftDistance
               rightDistance
               ambulance
               nightMode
            */

            const response =
                await fetch(
                    "/api/status",
                    {
                        cache: "no-store"
                    }
                );


            if (!response.ok) {
                throw new Error(
                    "ESP32 HTTP error"
                );
            }


            const data =
                await response.json();


            const redCar =
                document.getElementById(
                    "redCar"
                );

            const greenCar =
                document.getElementById(
                    "greenCar"
                );

            const leftAlertElem =
                document.getElementById(
                    "leftAlert"
                );

            const rightAlertElem =
                document.getElementById(
                    "rightAlert"
                );

            const mainStatusElem =
                document.getElementById(
                    "systemStatus"
                );


            /*
               ESP32 uses:

               leftDistance
               rightDistance
            */

            const leftDist =
                Number(
                    data.leftDistance
                );


            const rightDist =
                Number(
                    data.rightDistance
                );


            /*
               IMPORTANT:
               Project geometry:

               LEFT  = 50 cm
               RIGHT = 35 cm
            */

            const hasLeftCar =
                Number.isFinite(leftDist) &&
                leftDist > 0 &&
                leftDist <= 50;


            const hasRightCar =
                Number.isFinite(rightDist) &&
                rightDist > 0 &&
                rightDist <= 35;


            // ======================================
            // LEFT VEHICLE
            // ======================================

            if (hasLeftCar) {

                if (redCar) {
                    redCar.style.opacity = "1";
                }


                /*
                   50 cm detection range
                   mapped to first part of road
                */

                const leftPosRatio =
                    (
                        50 - leftDist
                    ) / 50 * 0.55;


                updateCarOnPath(
                    "redCar",
                    leftPosRatio
                );


                if (rightAlertElem) {

                    if (leftDist < 25) {

                        rightAlertElem.innerText =
                            "🚨 DANGER: CAR FROM LEFT!";

                        rightAlertElem.className =
                            "side-alert danger";

                    }

                    else {

                        rightAlertElem.innerText =
                            "⚠️ WARNING: CAR APPROACHING";

                        rightAlertElem.className =
                            "side-alert warning";

                    }

                }

            }

            else {

                if (redCar) {
                    redCar.style.opacity = "0";
                }


                if (rightAlertElem) {

                    rightAlertElem.innerText =
                        "STATUS: CLEAR / SAFE";

                    rightAlertElem.className =
                        "side-alert";

                }

            }


            // ======================================
            // RIGHT VEHICLE
            // ======================================

            if (hasRightCar) {

                if (greenCar) {
                    greenCar.style.opacity = "1";
                }


                /*
                   35 cm detection range
                */

                const rightPosRatio =
                    1.0 -
                    (
                        (
                            35 - rightDist
                        ) / 35 * 0.45
                    );


                updateCarOnPath(
                    "greenCar",
                    rightPosRatio
                );


                if (leftAlertElem) {

                    if (rightDist < 17.5) {

                        leftAlertElem.innerText =
                            "🚨 DANGER: CAR FROM RIGHT!";

                        leftAlertElem.className =
                            "side-alert danger";

                    }

                    else {

                        leftAlertElem.innerText =
                            "⚠️ WARNING: CAR APPROACHING";

                        leftAlertElem.className =
                            "side-alert warning";

                    }

                }

            }

            else {

                if (greenCar) {
                    greenCar.style.opacity = "0";
                }


                if (leftAlertElem) {

                    leftAlertElem.innerText =
                        "STATUS: CLEAR / SAFE";

                    leftAlertElem.className =
                        "side-alert";

                }

            }


            // ======================================
            // MAIN SYSTEM STATUS
            // ======================================

            if (
                hasLeftCar &&
                hasRightCar
            ) {

                if (mainStatusElem) {

                    mainStatusElem.innerText =
                        "🚨 CRITICAL COLLISION RISK 🚨";

                    mainStatusElem.style.color =
                        "red";

                }

            }

            else if (
                hasLeftCar ||
                hasRightCar
            ) {

                if (mainStatusElem) {

                    mainStatusElem.innerText =
                        "⚠️ CAUTION ⚠️";

                    mainStatusElem.style.color =
                        "yellow";

                }

            }

            else {

                if (mainStatusElem) {

                    mainStatusElem.innerText =
                        "SAFE";

                    mainStatusElem.style.color =
                        "lime";

                }

            }


            // ======================================
            // DISTANCE
            // ======================================

            const leftDistanceElem =
                document.getElementById(
                    "leftDistance"
                );

            const rightDistanceElem =
                document.getElementById(
                    "rightDistance"
                );


            if (leftDistanceElem) {

                leftDistanceElem.innerText =
                    hasLeftCar
                        ? `${leftDist} cm`
                        : "--";

            }


            if (rightDistanceElem) {

                rightDistanceElem.innerText =
                    hasRightCar
                        ? `${rightDist} cm`
                        : "--";

            }


            // ======================================
            // VEHICLE COUNT
            // ======================================

            const leftCountElem =
                document.getElementById(
                    "leftCount"
                );

            const rightCountElem =
                document.getElementById(
                    "rightCount"
                );


            if (leftCountElem) {

                leftCountElem.innerText =
                    hasLeftCar ? "1" : "0";

            }


            if (rightCountElem) {

                rightCountElem.innerText =
                    hasRightCar ? "1" : "0";

            }


            // ======================================
            // SENSOR HEALTH
            // ======================================

            const leftHealth =
                document.getElementById(
                    "leftSensorHealth"
                );

            const rightHealth =
                document.getElementById(
                    "rightSensorHealth"
                );


            /*
               Current ESP32 status endpoint
               does not yet provide leftOK/rightOK.

               Therefore don't falsely show FAULTY.
            */

            if (leftHealth) {
                leftHealth.innerText =
                    "🟢 CONNECTED";
            }

            if (rightHealth) {
                rightHealth.innerText =
                    "🟢 CONNECTED";
            }


            // ======================================
            // NIGHT MODE
            // ======================================

            if (
                typeof data.nightMode !==
                "undefined"
            ) {

                const newNightMode =
                    Boolean(
                        data.nightMode
                    );


                if (
                    newNightMode !==
                    isNightMode
                ) {

                    isNightMode =
                        newNightMode;


                    document.body.className =
                        isNightMode
                            ? "night-mode"
                            : "day-mode";


                    const themeElem =
                        document.getElementById(
                            "themeMode"
                        );


                    if (themeElem) {

                        themeElem.innerText =
                            isNightMode
                                ? "🌙 Night Mode"
                                : "☀️ Day Mode";

                    }

                }

            }


            // ======================================
            // OBSTACLE
            // ======================================

            if (data.isObstacle) {

                triggerObstacleAlert(true);

            }

            else if (
                obstacleActive &&
                !data.isObstacle
            ) {

                triggerObstacleAlert(false);

            }


            // ======================================
            // AMBULANCE
            // ======================================

            const ambulance =
                Boolean(
                    data.ambulance
                );


            /*
               Only trigger alert when state
               changes from false -> true.

               Prevents repeated speech every 200 ms.
            */

            if (
                ambulance &&
                !lastAmbulanceState
            ) {

                triggerAmbulanceDemo();

            }


            lastAmbulanceState =
                ambulance;


            // ======================================
            // ESP32 ONLINE
            // ======================================

            const espElem =
                document.getElementById(
                    "esp"
                );


            if (espElem) {

                espElem.innerText =
                    "🟢 ESP32: Online";

            }


            const wifiElem =
                document.getElementById(
                    "wifi"
                );


            if (wifiElem) {

                wifiElem.innerText =
                    "📶 WiFi: Connected";

            }

        }

        catch (err) {

            console.log(
                "ESP32 connection error:",
                err
            );


            const espElem =
                document.getElementById(
                    "esp"
                );


            if (espElem) {

                espElem.innerText =
                    "🔴 ESP32: Offline";

            }


            const wifiElem =
                document.getElementById(
                    "wifi"
                );


            if (wifiElem) {

                wifiElem.innerText =
                    "📶 WiFi: Disconnected";

            }

        }

    }, 200);

}