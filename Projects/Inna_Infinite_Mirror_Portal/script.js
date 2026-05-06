const upload = document.getElementById("imageUpload");
const canvas = document.getElementById("mirrorCanvas");
const ctx = canvas.getContext("2d");
const buttons = document.querySelectorAll("button[data-mode]");
const fullscreenBtn = document.getElementById("fullscreenBtn");
const saveBtn = document.getElementById("saveBtn");
const speedSlider = document.getElementById("speedSlider");
const mouseSlider = document.getElementById("mouseSlider");
const zoomSlider = document.getElementById("zoomSlider");

let speedPower = 1;
let mousePower = 1;
let zoomPower = 1;

speedSlider.addEventListener("input", () => {
    speedPower = Number(speedSlider.value);
});

mouseSlider.addEventListener("input", () => {
    mousePower = Number(mouseSlider.value);
});

zoomSlider.addEventListener("input", () => {
    zoomPower = Number(zoomSlider.value);
});

let img = new Image();
let imageLoaded = false;
let mode = "mirror";
let mouseX = 0.5;
let mouseY = 0.5;
let time = 0;

function resizeCanvas() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

fullscreenBtn.addEventListener("click", () => {
    if (!document.fullscreenElement) {
        canvas.requestFullscreen();
    } else {
        document.exitFullscreen();
    }
});

saveBtn.addEventListener("click", () => {
    const link = document.createElement("a");
    link.download = "infinite_mirror_portal.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
});

document.addEventListener("fullscreenchange", () => {
    setTimeout(resizeCanvas, 100);
});

buttons.forEach(button => {
    button.addEventListener("click", () => {
        mode = button.dataset.mode;

        buttons.forEach(btn => btn.classList.remove("active"));
        button.classList.add("active");
    });
});

buttons[0].classList.add("active");

canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = (e.clientX - rect.left) / rect.width;
    mouseY = (e.clientY - rect.top) / rect.height;
});

upload.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        img = new Image();
        img.onload = () => imageLoaded = true;
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
});

function drawCover(x, y, w, h) {
    const imgRatio = img.width / img.height;
    const boxRatio = w / h;

    let sx, sy, sw, sh;

    if (imgRatio > boxRatio) {
        sh = img.height;
        sw = sh * boxRatio;
        sx = (img.width - sw) / 2;
        sy = 0;
    } else {
        sw = img.width;
        sh = sw / boxRatio;
        sx = 0;
        sy = (img.height - sh) / 2;
    }

    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/* 1. Infinite Mirror corridor */
function drawInfiniteMirror() {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    ctx.fillStyle = "#020006";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const layers = 12;

    for (let i = layers; i >= 1; i--) {
        const scale = (0.22 + (i / layers) * 0.82) * zoomPower;
        const w = canvas.width * scale;
        const h = canvas.height * scale;

        const depth = layers - i;
        const px = (mouseX - 0.5) * depth * 55 * mousePower;
        const py = (mouseY - 0.5) * depth * 55 * mousePower;

        ctx.save();
        ctx.translate(cx + px, cy + py);

        if (i % 2 === 0) ctx.scale(-1, 1);

        ctx.globalAlpha = 0.22 + (i / layers) * 0.48;
        drawCover(-w / 2, -h / 2, w, h);

        ctx.restore();
    }

    const gradient = ctx.createRadialGradient(cx, cy, 80, cx, cy, canvas.width * 0.72);
    gradient.addColorStop(0, "rgba(255,255,255,0.02)");
    gradient.addColorStop(0.55, "rgba(0,0,0,0.08)");
    gradient.addColorStop(1, "rgba(0,0,0,0.75)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

/* 2. Fullscreen moving kaleidoscope */
function drawKaleidoscope() {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const segments = 16;
    const angle = (Math.PI * 2) / segments;
    const radius = Math.max(canvas.width, canvas.height) * 1.2;

    const zoom = 0.75 + Math.sin(time * 0.7) * 0.1 * zoomPower;
    const rotation = time * 0.25;

    const panX = (mouseX - 0.5) * 500 * mousePower;
    const panY = (mouseY - 0.5) * 500 * mousePower;

    for (let i = 0; i < segments; i++) {
        ctx.save();

        ctx.translate(cx, cy);
        ctx.rotate(i * angle + rotation);

        if (i % 2 === 0) {
            ctx.scale(1, -1);
        }

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, -angle / 2, angle / 2);
        ctx.closePath();
        ctx.clip();

        ctx.rotate(Math.sin(time * 0.5) * 0.25);
        ctx.scale(zoom, zoom);

        drawCover(
            -radius / 2 + panX,
            -radius / 2 + panY,
            radius,
            radius
        );

        ctx.restore();
    }
}

/* 3. Movable mirror tiles */
function drawMirrorTiles() {
    const tileW = 260 / zoomPower;
    const tileH = 190 / zoomPower;

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const moveX = (mouseX - 0.5) * 1200 * mousePower;
    const moveY = (mouseY - 0.5) * 900 * mousePower;

    for (let y = -tileH * 4; y < canvas.height + tileH * 4; y += tileH) {
        for (let x = -tileW * 4; x < canvas.width + tileW * 4; x += tileW) {
            ctx.save();

            const px = x + (moveX % tileW);
            const py = y + (moveY % tileH);

            ctx.translate(px + tileW / 2, py + tileH / 2);

            if (Math.floor(x / tileW) % 2 === 0) ctx.scale(-1, 1);
            if (Math.floor(y / tileH) % 2 === 0) ctx.scale(1, -1);

            drawCover(-tileW / 2, -tileH / 2, tileW, tileH);

            ctx.restore();
        }
    }
}

/* 4. Glitch follows mouse */
function drawMouseGlitch() {
    ctx.fillStyle = "#020006";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawCover(0, 0, canvas.width, canvas.height);

    const mx = mouseX * canvas.width;
    const my = mouseY * canvas.height;

    for (let i = 0; i < 20 + 35 * zoomPower; i++) {
        const sliceY = my - 180 + Math.random() * 360;
        const sliceH = 6 + Math.random() * 24;
        const sliceX = mx - 260 + Math.random() * 520;
        const sliceW = 120 + Math.random() * 300;
        const offset = (Math.random() - 0.5) * 110;

        ctx.globalAlpha = 0.65;
        ctx.drawImage(
            canvas,
            sliceX,
            sliceY,
            sliceW,
            sliceH,
            sliceX + offset,
            sliceY,
            sliceW,
            sliceH
        );
    }

    const grad = ctx.createRadialGradient(mx, my, 10, mx, my, 210);
    grad.addColorStop(0, "rgba(255,0,255,0.35)");
    grad.addColorStop(0.45, "rgba(0,255,255,0.20)");
    grad.addColorStop(1, "rgba(0,0,0,0)");

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.globalAlpha = 1;
}

function drawScene() {
    time += 0.035 * speedPower;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (!imageLoaded) {
        ctx.fillStyle = "#020006";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.font = "26px Arial";
        ctx.textAlign = "center";
        ctx.fillText(
            "Upload an image to open the mirror portal",
            canvas.width / 2,
            canvas.height / 2
        );

        requestAnimationFrame(drawScene);
        return;
    }

    if (mode === "mirror") drawInfiniteMirror();
    if (mode === "kaleidoscope") drawKaleidoscope();
    if (mode === "tiles") drawMirrorTiles();
    if (mode === "glitch") drawMouseGlitch();

    requestAnimationFrame(drawScene);
}

drawScene();