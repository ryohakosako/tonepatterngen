const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const previewSize = document.getElementById("previewSize");
const gradientEnabled = document.getElementById("gradientEnabled");
const gradientControls = document.getElementById("gradientControls");
const gradientInputs = [...gradientControls.querySelectorAll('input[type="range"]')];
const [gradientStartSize, gradientEndSize, gradientAngle, gradientStartPosition, gradientEndPosition] =
    ["gradientStartSize", "gradientEndSize", "gradientAngle", "gradientStartPosition", "gradientEndPosition"]
        .map(id => document.getElementById(id));
const rangeInputs = [...document.querySelectorAll('input[type="range"]')];
const patternScale = document.getElementById("patternScale");
const shapeScaleX = document.getElementById("shapeScaleX");
const shapeScaleY = document.getElementById("shapeScaleY");
const lockShapeRatio = document.getElementById("lockShapeRatio");
let lockedShapeRatio = 1;
const gapScaleX = document.getElementById("gapScaleX");
const gapScaleY = document.getElementById("gapScaleY");
const lockGapRatio = document.getElementById("lockGapRatio");
const linkGapToShape = document.getElementById("linkGapToShape");
const gapScaleControls = document.getElementById("gapScaleControls");
const effectiveGap = document.getElementById("effectiveGap");
const gapFormatter = new Intl.NumberFormat("ja", { maximumFractionDigits: 2 });
let lockedGapRatio = 1;
const sizeNumber = document.getElementById("sizeNumber");

// ====================
// 要素
// ====================

const sizeInput =
    document.getElementById("size");

const gapInput =
    document.getElementById("gap");

const gridAngleInput =
    document.getElementById("gridAngle");

const shapeAngleInput =
    document.getElementById("shapeAngle");

const randomRotationInput =
    document.getElementById("randomRotation");

const colorInput =
    document.getElementById("color");

const colorOpacityInput =
    document.getElementById("colorOpacity");

const shapeOpacityInput =
    document.getElementById("shapeOpacity");

const canvasWidthInput =
    document.getElementById("canvasWidth");

const canvasHeightInput =
    document.getElementById("canvasHeight");

const downloadButton =
    document.getElementById("download");

const shapePalette =
    document.getElementById("shapePalette");

const addImageButton =
    document.getElementById("addImageButton");

const imageInput =
    document.getElementById("imageInput");

const patternBackgroundInput =
    document.getElementById("patternBackground");

const transparentBackgroundButton =
    document.getElementById("transparentBackground");

let transparentBackground = true;

const backgroundImageInput =
    document.getElementById("backgroundImageInput");

const backgroundImageOpacityInput =
    document.getElementById("backgroundImageOpacity");

const removeBackgroundImage =
    document.getElementById(
        "removeBackgroundImage"
    );


// ====================
// 現在の図形
// ====================

let currentShape = "circle";

// 追加画像
const customImages = new Map();

// 背景画像
let backgroundImage = null;
let backgroundImageSaved = false;

// 背景画像専用Canvas
const backgroundCanvas =
    document.createElement("canvas");

const backgroundCtx =
    backgroundCanvas.getContext("2d");

const patternCanvas =
    document.createElement("canvas");

const patternCtx =
    patternCanvas.getContext("2d");

function updateBackgroundCanvas() {

    if (!backgroundImage) return;

    backgroundCanvas.width =
        canvas.width;

    backgroundCanvas.height =
        canvas.height;

    backgroundCtx.clearRect(
        0,
        0,
        backgroundCanvas.width,
        backgroundCanvas.height
    );

    const imageWidth =
        backgroundImage.naturalWidth;

    const imageHeight =
        backgroundImage.naturalHeight;

    const scale =
        Math.min(
            backgroundCanvas.width / imageWidth,
            backgroundCanvas.height / imageHeight
        );

    const width =
        imageWidth * scale;

    const height =
        imageHeight * scale;

    const x =
        (backgroundCanvas.width - width) / 2;

    const y =
        (backgroundCanvas.height - height) / 2;

    backgroundCtx.drawImage(
        backgroundImage,
        x,
        y,
        width,
        height
    );
}

function setCanvasSize() {

    const canvasWidth =
        parseInt(canvasWidthInput.value);

    const canvasHeight =
        parseInt(canvasHeightInput.value);


    if (!canvasWidth || !canvasHeight) return;

    const resized = canvas.width !== canvasWidth || canvas.height !== canvasHeight;
    for (const layer of [canvas, backgroundCanvas, patternCanvas]) {
        if (layer.width !== canvasWidth) layer.width = canvasWidth;
        if (layer.height !== canvasHeight) layer.height = canvasHeight;
    }

    previewSize.textContent = `${canvas.width} × ${canvas.height} px`;
    if (resized && backgroundImage) updateBackgroundCanvas();
}

function drawBackground() {

    // Canvasをクリア
    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // ====================
    // 透明時は市松模様
    // ====================

    if (transparentBackground) {

        canvas.classList.add(
            "transparent"
        );

    } else {

        canvas.classList.remove(
            "transparent"
        );
    }


    // ====================
    // 背景色
    // ====================

    if (!transparentBackground) {

        ctx.fillStyle =
            patternBackgroundInput.value;

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );
    }


    // ====================
    // 背景画像
    // ====================

    if (backgroundImage) {

        const opacity =
            parseInt(
                backgroundImageOpacityInput.value
            ) / 100;

        ctx.save();

        ctx.globalAlpha =
            opacity;

        ctx.drawImage(
            backgroundCanvas,
            0,
            0
        );

        ctx.restore();
    }
}

// ====================
// 設定保存
// ====================

const SETTINGS_KEY =
    "patternGeneratorSettings";

function saveSettings() {

    const settings = {

        size:
            sizeInput.value,

        gap:
            gapInput.value,

        gridAngle:
            gridAngleInput.value,

        shapeAngle:
            shapeAngleInput.value,

        randomRotation:
            randomRotationInput.value,

        color:
            colorInput.value,

        patternBackground:
            patternBackgroundInput.value,

        canvasWidth:
            canvasWidthInput.value,

        canvasHeight:
            canvasHeightInput.value,

        backgroundImageOpacity:
            backgroundImageOpacityInput.value,

        transparentBackground:
            transparentBackground,

        colorOpacity:
            colorOpacityInput.value,

        shapeOpacity:
            shapeOpacityInput.value,

        currentShape,
        patternScale: patternScale.value,
        shapeScaleX: shapeScaleX.value,
        shapeScaleY: shapeScaleY.value,
        lockShapeRatio: lockShapeRatio.checked,
        lockedShapeRatio,
        gapScaleX: gapScaleX.value,
        gapScaleY: gapScaleY.value,
        lockGapRatio: lockGapRatio.checked,
        linkGapToShape: linkGapToShape.checked,
        lockedGapRatio,
        gradientEnabled: gradientEnabled.checked,
        ...Object.fromEntries(gradientInputs.map(input => [input.id, input.value])),
    };


    localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(settings)
    );
}

function loadSettings() {

    const saved =
        localStorage.getItem(
            SETTINGS_KEY
        );

    if (!saved) return;


    let settings;
    try {
        settings = JSON.parse(saved);
    } catch {
        return;
    }
    if (!settings || typeof settings !== "object") return;

    if (settings.patternScale !== undefined) patternScale.value = settings.patternScale;
    if (settings.shapeScaleX !== undefined) shapeScaleX.value = settings.shapeScaleX;
    if (settings.shapeScaleY !== undefined) shapeScaleY.value = settings.shapeScaleY;
    lockShapeRatio.checked = settings.lockShapeRatio === true;
    lockedShapeRatio = settings.lockedShapeRatio >= 0.025 && settings.lockedShapeRatio <= 40
        ? Number(settings.lockedShapeRatio) : shapeScaleY.valueAsNumber / shapeScaleX.valueAsNumber;

    if (settings.gapScaleX !== undefined) gapScaleX.value = settings.gapScaleX;
    if (settings.gapScaleY !== undefined) gapScaleY.value = settings.gapScaleY;
    lockGapRatio.checked = settings.lockGapRatio === true;
    linkGapToShape.checked = settings.linkGapToShape === true;
    lockedGapRatio = settings.lockedGapRatio >= 0.025 && settings.lockedGapRatio <= 40
        ? Number(settings.lockedGapRatio) : gapScaleY.valueAsNumber / gapScaleX.valueAsNumber;

    gradientEnabled.checked = settings.gradientEnabled === true;
    for (const input of gradientInputs) {
        if (settings[input.id] !== undefined) input.value = settings[input.id];
    }


    if (settings.size !== undefined)
        sizeInput.value =
            settings.size;

    if (settings.gap !== undefined)
        gapInput.value =
            settings.gap;

    if (settings.gridAngle !== undefined)
        gridAngleInput.value =
            settings.gridAngle;

    if (settings.shapeAngle !== undefined)
        shapeAngleInput.value =
            settings.shapeAngle;

    if (settings.randomRotation !== undefined)
        randomRotationInput.value =
            settings.randomRotation;

    if (settings.color !== undefined)
        colorInput.value =
            settings.color;

    if (settings.patternBackground !== undefined)
        patternBackgroundInput.value =
            settings.patternBackground;

    if (settings.canvasWidth !== undefined)
        canvasWidthInput.value =
            settings.canvasWidth;

    if (settings.canvasHeight !== undefined)
        canvasHeightInput.value =
            settings.canvasHeight;

    if (settings.backgroundImageOpacity !== undefined)
        backgroundImageOpacityInput.value =
            settings.backgroundImageOpacity;

    if (settings.transparentBackground !== undefined)
        transparentBackground =
            settings.transparentBackground;

    if (settings.colorOpacity !== undefined)
        colorOpacityInput.value =
            settings.colorOpacity;

    if (settings.shapeOpacity !== undefined)
        shapeOpacityInput.value =
            settings.shapeOpacity;

    if (
        settings.currentShape === "circle" ||
        settings.currentShape === "square" ||
        settings.currentShape === "heart" ||
        settings.currentShape === "star" ||
        settings.currentShape === "triangle" ||
        (typeof settings.currentShape === "string" && /^image-db-\d+$/.test(settings.currentShape))
    ) {
        currentShape =
            settings.currentShape;
    } else {
        currentShape = "circle";
    }
}


// ====================
// 図形描画
// ====================

function drawShape(drawCtx, size, shape) {

    drawCtx.beginPath();


    // ====================
    // 丸
    // ====================

    if (shape === "circle") {

        drawCtx.arc(
            0,
            0,
            size / 2,
            0,
            Math.PI * 2
        );

        drawCtx.fill();

        return;
    }


    // ====================
    // 四角
    // ====================

    if (shape === "square") {

        drawCtx.rect(
            -size / 2,
            -size / 2,
            size,
            size
        );

        drawCtx.fill();

        return;
    }


    // ====================
    // ハート
    // ====================

    if (shape === "heart") {

        const s = size / 2;

        drawCtx.moveTo(0, s);

        drawCtx.bezierCurveTo(
            -s * 0.15,
            s * 0.75,
            -s,
            s * 0.15,
            -s,
            -s * 0.3
        );

        drawCtx.bezierCurveTo(
            -s,
            -s * 0.85,
            -s * 0.25,
            -s,
            0,
            -s * 0.35
        );

        drawCtx.bezierCurveTo(
            s * 0.25,
            -s,
            s,
            -s * 0.85,
            s,
            -s * 0.3
        );

        drawCtx.bezierCurveTo(
            s,
            s * 0.15,
            s * 0.15,
            s * 0.75,
            0,
            s
        );

        drawCtx.closePath();

        drawCtx.fill();

        return;
    }


    // ====================
    // 星
    // ====================

    if (shape === "star") {

        const outerRadius = size / 2;
        const innerRadius = outerRadius * 0.4;

        const points = 5;

        for (let i = 0; i < points * 2; i++) {

            const radius =
                i % 2 === 0
                    ? outerRadius
                    : innerRadius;

            const angle =
                -Math.PI / 2 +
                i * Math.PI / points;

            const x =
                Math.cos(angle) * radius;

            const y =
                Math.sin(angle) * radius;


            if (i === 0) {
                drawCtx.moveTo(x, y);
            } else {
                drawCtx.lineTo(x, y);
            }
        }

        drawCtx.closePath();

        drawCtx.fill();

        return;
    }


    // ====================
    // 三角形
    // ====================

    if (shape === "triangle") {

        const radius = size / 2;

        for (let i = 0; i < 3; i++) {

            const angle =
                -Math.PI / 2 +
                i * Math.PI * 2 / 3;

            const x =
                Math.cos(angle) * radius;

            const y =
                Math.sin(angle) * radius;


            if (i === 0) {
                drawCtx.moveTo(x, y);
            } else {
                drawCtx.lineTo(x, y);
            }
        }

        drawCtx.closePath();

        drawCtx.fill();

        return;
    }


    // ====================
    // 追加画像
    // ====================

    if (shape.startsWith("image-")) {
        const image = customImages.get(shape)?.image;
        if (!image) return;

        const imageWidth = image.naturalWidth;
        const imageHeight = image.naturalHeight;

        if (imageWidth <= 0 || imageHeight <= 0) {
            return;
        }

        let width;
        let height;

        if (imageWidth >= imageHeight) {
            width = size;
            height = size * imageHeight / imageWidth;
        } else {
            height = size;
            width = size * imageWidth / imageHeight;
        }

        drawCtx.save();

        // 元画像
        drawCtx.drawImage(
            image,
            -width / 2,
            -height / 2,
            width,
            height
        );

        // 色を重ねる
        drawCtx.globalCompositeOperation = "source-atop";
        drawCtx.globalAlpha =
            parseInt(colorOpacityInput.value) / 100;

        drawCtx.fillStyle = colorInput.value;

        drawCtx.fillRect(
            -width / 2,
            -height / 2,
            width,
            height
        );

        // 元に戻す
        drawCtx.restore();

        return;
    }
}


function draw() {
    patternCtx.clearRect(0, 0, patternCanvas.width, patternCanvas.height);

    const overallScale = patternScale.valueAsNumber / 100;
    const size = sizeInput.valueAsNumber * overallScale;
    const gap = gapInput.valueAsNumber * overallScale;
    const gapX = gap * (linkGapToShape.checked ? shapeScaleX : gapScaleX).valueAsNumber / 100;
    const gapY = gap * (linkGapToShape.checked ? shapeScaleY : gapScaleY).valueAsNumber / 100;
    effectiveGap.textContent = `実際の間隔　横 ${gapFormatter.format(gapX)} px ／ 縦 ${gapFormatter.format(gapY)} px`;
    const gridAngle = gridAngleInput.valueAsNumber * Math.PI / 180;
    const shapeAngle = shapeAngleInput.valueAsNumber * Math.PI / 180;
    const randomAmount = randomRotationInput.valueAsNumber / 100;
    const cos = Math.cos(gridAngle);
    const sin = Math.sin(gridAngle);
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const useGradient = gradientEnabled.checked;
    const startSize = gradientStartSize.valueAsNumber * overallScale;
    const endSize = gradientEndSize.valueAsNumber * overallScale;
    const angle = gradientAngle.valueAsNumber * Math.PI / 180;
    const directionX = Math.cos(angle);
    const directionY = Math.sin(angle);
    // Projection of the canvas corners onto the gradient axis.
    const halfSpan = cx * Math.abs(directionX) + cy * Math.abs(directionY);
    const start = halfSpan * (gradientStartPosition.valueAsNumber / 50 - 1);
    const end = halfSpan * (gradientEndPosition.valueAsNumber / 50 - 1);
    const span = end - start;

    if (useGradient && startSize === 0 && endSize === 0) {
        drawBackground();
        return;
    }

    // A rotated shape fits within the diagonal of its nominal square.
    const scaleX = shapeScaleX.valueAsNumber / 100;
    const scaleY = shapeScaleY.valueAsNumber / 100;
    const scaled = scaleX !== 1 || scaleY !== 1;
    const maxSize = useGradient ? Math.max(startSize, endSize) : size;
    const margin = maxSize * Math.hypot(scaleX, scaleY) / 2;
    patternCtx.fillStyle = colorInput.value;
    patternCtx.globalAlpha = (currentShape.startsWith("image-")
        ? shapeOpacityInput.valueAsNumber : colorOpacityInput.valueAsNumber) / 100;

    // Project the visible area, including glyph overflow, onto the rotated grid axes.
    const visibleX = cx + margin;
    const visibleY = cy + margin;
    const maxX = Math.floor((visibleX * Math.abs(cos) + visibleY * Math.abs(sin)) / gapX);
    const maxY = Math.floor((visibleX * Math.abs(sin) + visibleY * Math.abs(cos)) / gapY);

    for (let ix = -maxX; ix <= maxX; ix++) {
        const x = ix * gapX;

        for (let iy = -maxY; iy <= maxY; iy++) {
            const y = iy * gapY;
            const rx = x * cos - y * sin;
            const ry = x * sin + y * cos;

            if (Math.abs(rx) > visibleX || Math.abs(ry) > visibleY) continue;

            let shapeSize = size;
            if (useGradient) {
                const projection = rx * directionX + ry * directionY;
                const t = span === 0
                    ? Number(projection >= start)
                    : Math.max(0, Math.min(1, (projection - start) / span));
                shapeSize = startSize + (endSize - startSize) * t;
                if (shapeSize === 0) continue;
            }

            patternCtx.save();
            patternCtx.translate(cx + rx, cy + ry);
            const rotation = randomAmount
                ? shapeAngle + (Math.random() * 2 - 1) * Math.PI * randomAmount
                : shapeAngle;
            if (rotation) patternCtx.rotate(rotation);
            if (scaled) patternCtx.scale(scaleX, scaleY);
            drawShape(patternCtx, shapeSize, currentShape);
            patternCtx.restore();
        }
    }

    drawBackground();
    ctx.drawImage(patternCanvas, 0, 0);
}

function render() {
    if (canvasWidthInput.validity.valid && canvasHeightInput.validity.valid) {
        setCanvasSize();
    }
    transparentBackgroundButton.setAttribute("aria-pressed", String(transparentBackground));
    draw();
}

let drawFrame = null;

function requestDraw() {
    if (drawFrame !== null) return;
    drawFrame = requestAnimationFrame(() => {
        drawFrame = null;
        render();
    });
}


// ====================
// 図形選択
// ====================

function updateShapeSelection(button, shape) {
    currentShape = shape;
    for (const item of shapePalette.querySelectorAll("[data-shape]")) {
        const selected = item === button;
        item.classList.toggle("selected", selected);
        item.setAttribute("aria-pressed", String(selected));
    }
}

function selectShape(button, shape) {
    updateShapeSelection(button, shape);
    requestDraw();
    saveSettings();
}

const IMAGE_STORE = "images";
const BACKGROUND_KEY = "background";
let imageDatabase;
let imageWork = Promise.resolve();
let nextSessionImage = 0;
let resetting = false;
const imageStatus = document.getElementById("imageStatus");

function openImageDatabase() {
    if (!imageDatabase) {
        imageDatabase = new Promise((resolve, reject) => {
            const request = indexedDB.open("tone-pattern-generator-images", 1);
            request.onupgradeneeded = () => request.result.createObjectStore(IMAGE_STORE, { keyPath: "id", autoIncrement: true });
            request.onsuccess = () => {
                const database = request.result;
                database.onversionchange = () => {
                    database.close();
                    imageDatabase = null;
                };
                resolve(database);
            };
            request.onerror = () => reject(request.error);
        }).catch(error => {
            imageDatabase = null;
            throw error;
        });
    }
    return imageDatabase;
}

async function imageTransaction(mode, action) {
    const database = await openImageDatabase();
    return new Promise((resolve, reject) => {
        const transaction = database.transaction(IMAGE_STORE, mode);
        const request = action(transaction.objectStore(IMAGE_STORE));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onabort = () => reject(transaction.error);
    });
}

function queueImageWork(action) {
    imageWork = imageWork.then(async () => {
        imageStatus.textContent = "";
        await action();
    }).catch(() => {
        imageStatus.textContent = "画像の読み込みまたは保存ができませんでした。";
    });
}

async function decodeStoredImage(blob) {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.src = url;
    try {
        await image.decode();
        return image;
    } catch (error) {
        URL.revokeObjectURL(url);
        throw error;
    }
}

async function addShapeImage(file) {
    const image = await decodeStoredImage(file);
    const record = { blob: file, name: file.name };
    try {
        record.id = await imageTransaction("readwrite", store => store.add(record));
    } catch {
        record.id = null;
        imageStatus.textContent = "図形画像を保存できませんでした。このページを開いている間は使用できます。";
    }
    const button = addImageToPalette(record, image);
    selectShape(button, button.dataset.shape);
}

function addImageToPalette(record, image) {
    const shape = record.id === null ? `image-session-${++nextSessionImage}` : `image-db-${record.id}`;
    customImages.set(shape, { image, id: record.id });

    const button = document.createElement("button");
    button.className = "shape-button image-button";
    button.type = "button";
    button.dataset.shape = shape;
    button.setAttribute("aria-label", record.name);
    button.setAttribute("aria-pressed", "false");

    image.alt = "";
    const remove = document.createElement("span");
    remove.className = "delete-image";
    remove.textContent = "×";
    button.append(image, remove);
    shapePalette.insertBefore(button, addImageButton);
    return button;
}

async function restoreImages() {
    let records = [];
    let failed = false;
    try {
        records = await imageTransaction("readonly", store => store.getAll());
    } catch {
        failed = true;
    }

    backgroundImageSaved = records.some(record => record.id === BACKGROUND_KEY);
    const decoded = await Promise.allSettled(records.map(record => decodeStoredImage(record.blob)));
    records.forEach((record, index) => {
        const result = decoded[index];
        if (result.status !== "fulfilled") {
            failed = true;
        } else if (record.id === BACKGROUND_KEY) {
            backgroundImage = result.value;
            updateBackgroundCanvas();
        } else {
            addImageToPalette(record, result.value);
        }
    });

    const button = shapePalette.querySelector(`[data-shape="${currentShape}"]`);
    if (button) {
        updateShapeSelection(button, currentShape);
    } else {
        updateShapeSelection(shapePalette.querySelector('[data-shape="circle"]'), "circle");
    }
    requestDraw();
    if (failed) imageStatus.textContent = "保存した画像の一部または全部を復元できませんでした。";
}

// ====================
// 図形パレット
// ====================

shapePalette.addEventListener(
    "click",
    event => {

        const deleteButton =
            event.target.closest(".delete-image");

        if (deleteButton) {
            if (resetting) return;
            const button = deleteButton.closest(".image-button");
            const shape = button.dataset.shape;
            queueImageWork(async () => {
                const entry = customImages.get(shape);
                if (!entry) return;
                if (entry.id !== null) await imageTransaction("readwrite", store => store.delete(entry.id));
                customImages.delete(shape);
                button.remove();
                URL.revokeObjectURL(entry.image.src);
                if (currentShape === shape) {
                    selectShape(shapePalette.querySelector('[data-shape="circle"]'), "circle");
                }
            });
            return;
        }


        const button =
            event.target.closest(
                ".shape-button"
            );

        if (!button) return;


        // ＋ボタン
        if (
            button ===
            addImageButton
        ) {

            imageInput.click();

            return;
        }


        const shape =
            button.dataset.shape;

        selectShape(
            button,
            shape
        );
    }
);


// ====================
// 画像追加
// ====================

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    imageInput.value = "";
    if (file && !resetting) queueImageWork(() => addShapeImage(file));
});


// ====================
// リアルタイム更新
// ====================

loadSettings();

function syncGradientControls() {
    gradientControls.disabled = !gradientEnabled.checked;
    sizeInput.disabled = gradientEnabled.checked;
    sizeNumber.disabled = gradientEnabled.checked;
}

function syncLockedScales(input, x, y, lockedRatio) {
    const other = input === x ? y : x;
    const ratio = input === x ? lockedRatio : 1 / lockedRatio;
    const min = Math.max(Number(input.min), Math.ceil(Number(other.min) / ratio - 1e-9));
    const max = Math.min(Number(input.max), Math.floor(Number(other.max) / ratio + 1e-9));
    input.value = Math.max(min, Math.min(max, input.valueAsNumber));
    other.value = Math.round(input.valueAsNumber * ratio);
    document.getElementById(other.id + "Number").value = other.value;
}

function syncRange(input) {
    if (lockShapeRatio.checked && (input === shapeScaleX || input === shapeScaleY)) {
        syncLockedScales(input, shapeScaleX, shapeScaleY, lockedShapeRatio);
    }
    if (lockGapRatio.checked && (input === gapScaleX || input === gapScaleY)) {
        syncLockedScales(input, gapScaleX, gapScaleY, lockedGapRatio);
    }
    document.getElementById(input.id + "Number").value = input.value;
    requestDraw();
    saveSettings();
}

lockShapeRatio.addEventListener("change", () => {
    lockedShapeRatio = shapeScaleY.valueAsNumber / shapeScaleX.valueAsNumber;
    saveSettings();
});

lockGapRatio.addEventListener("change", () => {
    lockedGapRatio = gapScaleY.valueAsNumber / gapScaleX.valueAsNumber;
    saveSettings();
});

linkGapToShape.addEventListener("change", () => {
    gapScaleControls.disabled = linkGapToShape.checked;
    requestDraw();
    saveSettings();
});

// 約分した横・縦の整数に同じ係数を掛け、既存の倍率範囲に収める。
function getRatioScales(x, y) {
    if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y) || x < 1 || y < 1) return null;

    let divisor = x;
    let remainder = y;
    while (remainder) {
        [divisor, remainder] = [remainder, divisor % remainder];
    }

    const horizontal = x / divisor;
    const vertical = y / divisor;
    const smaller = Math.min(horizontal, vertical);
    const lower = Math.ceil(Number(shapeScaleX.min) / smaller);
    const upper = Math.floor(Number(shapeScaleX.max) / Math.max(horizontal, vertical));
    if (lower > upper) return null;

    const factor = Math.max(lower, Math.min(upper, Math.round(100 / smaller)));
    return [horizontal * factor, vertical * factor];
}

const shapeRatioForm = document.getElementById("shapeRatioForm");
const shapeRatioX = document.getElementById("shapeRatioX");
const shapeRatioY = document.getElementById("shapeRatioY");

shapeRatioForm.addEventListener("input", () => shapeRatioY.setCustomValidity(""));
shapeRatioForm.addEventListener("submit", event => {
    event.preventDefault();
    const scales = getRatioScales(shapeRatioX.valueAsNumber, shapeRatioY.valueAsNumber);
    if (!scales) {
        shapeRatioY.setCustomValidity("この整数比は倍率10～400%で正確に表せません。");
        shapeRatioY.reportValidity();
        return;
    }

    const [horizontal, vertical] = scales;
    shapeScaleX.value = horizontal;
    shapeScaleY.value = vertical;
    lockedShapeRatio = vertical / horizontal;
    document.getElementById("shapeScaleXNumber").value = shapeScaleX.value;
    syncRange(shapeScaleY);
});

document.getElementById("resetPatternScale").addEventListener("click", () => {
    patternScale.value = "100";
    syncRange(patternScale);
});

document.getElementById("resetShapeScale").addEventListener("click", () => {
    shapeScaleX.value = "100";
    shapeScaleY.value = "100";
    lockedShapeRatio = 1;
    document.getElementById("shapeScaleXNumber").value = shapeScaleX.value;
    syncRange(shapeScaleY);
});

for (const input of rangeInputs) {
    const number = document.getElementById(input.id + "Number");
    number.value = input.value;

    input.addEventListener("input", () => {
        syncRange(input);
    });

    number.addEventListener("input", () => {
        if (!number.validity.valid || number.value === "") return;
        input.value = number.value;
        syncRange(input);
    });

    number.addEventListener("change", () => {
        if (number.value !== "") input.value = number.value;
        syncRange(input);
    });
}

gradientEnabled.addEventListener("change", () => {
    syncGradientControls();
    requestDraw();
    saveSettings();
});

for (const input of [colorInput, patternBackgroundInput]) {
    input.addEventListener("input", () => {
        if (input === patternBackgroundInput) transparentBackground = false;
        requestDraw();
        saveSettings();
    });
}

for (const input of [canvasWidthInput, canvasHeightInput]) {
    input.addEventListener("input", () => {
        if (!input.validity.valid || input.value === "") return;
        if (!canvasWidthInput.valueAsNumber || !canvasHeightInput.valueAsNumber) return;
        requestDraw();
        saveSettings();
    });
    input.addEventListener("change", () => {
        const current = input === canvasWidthInput ? canvas.width : canvas.height;
        const value = input.value === "" ? current : Math.round(input.valueAsNumber);
        input.value = Math.max(1, Math.min(5000, value));
        requestDraw();
        saveSettings();
    });
}

document.getElementById("swapCanvasSize").addEventListener("click", () => {
    const width = canvasWidthInput.validity.valid && canvasWidthInput.value !== ""
        ? canvasWidthInput.value : canvas.width;
    const height = canvasHeightInput.validity.valid && canvasHeightInput.value !== ""
        ? canvasHeightInput.value : canvas.height;

    canvasWidthInput.value = height;
    canvasHeightInput.value = width;
    setCanvasSize();
    requestDraw();
    saveSettings();
});

transparentBackgroundButton.addEventListener("click", () => {
    transparentBackground = true;
    requestDraw();
    saveSettings();
});

removeBackgroundImage.addEventListener("click", () => {
    if (resetting) return;
    queueImageWork(async () => {
        if (!backgroundImage && !backgroundImageSaved) return;
        if (backgroundImageSaved) await imageTransaction("readwrite", store => store.delete(BACKGROUND_KEY));
        if (backgroundImage) URL.revokeObjectURL(backgroundImage.src);
        backgroundImage = null;
        backgroundImageSaved = false;
        requestDraw();
    });
});

backgroundImageInput.addEventListener("change", () => {
    const file = backgroundImageInput.files[0];
    backgroundImageInput.value = "";
    if (!file || resetting) return;

    queueImageWork(async () => {
        const image = await decodeStoredImage(file);
        try {
            await imageTransaction("readwrite", store => store.put({ id: BACKGROUND_KEY, blob: file }));
            backgroundImageSaved = true;
        } catch {
            if (backgroundImageSaved) {
                URL.revokeObjectURL(image.src);
                throw new Error("Could not replace the saved background");
            }
            imageStatus.textContent = "背景画像を保存できませんでした。このページを開いている間は使用できます。";
        }

        if (backgroundImage) URL.revokeObjectURL(backgroundImage.src);
        backgroundImage = image;
        canvasWidthInput.value = image.naturalWidth;
        canvasHeightInput.value = image.naturalHeight;
        transparentBackground = false;
        const sameSize = canvas.width === image.naturalWidth && canvas.height === image.naturalHeight;
        setCanvasSize();
        if (sameSize) updateBackgroundCanvas();
        requestDraw();
        saveSettings();
    });
});

// ====================
// PNG保存
// ====================

downloadButton.addEventListener(
    "click",
    () => {

        if (drawFrame !== null) {
            cancelAnimationFrame(drawFrame);
            drawFrame = null;
            render();
        }

        const link = document.createElement("a");


        link.download =
            "pattern.png";


        link.href =
            canvas.toDataURL(
                "image/png"
            );


        link.click();
    }
);

// ====================
// 設定リセット
// ====================

const resetSettingsButton =
    document.getElementById("resetSettings");

resetSettingsButton.addEventListener("click", () => {
    if (resetting) return;
    resetting = true;
    resetSettingsButton.disabled = true;
    queueImageWork(async () => {
        try {
            await imageTransaction("readwrite", store => store.clear());
            localStorage.removeItem(SETTINGS_KEY);
            location.reload();
        } catch {
            resetting = false;
            resetSettingsButton.disabled = false;
            imageStatus.textContent = "保存画像を削除できなかったため、リセットを中止しました。";
        }
    });
});


// ====================
// 初期表示
// ====================

syncGradientControls();
gapScaleControls.disabled = linkGapToShape.checked;
const selectedButton = shapePalette.querySelector(`[data-shape="${currentShape}"]`);
if (selectedButton) updateShapeSelection(selectedButton, currentShape);
setCanvasSize();
render();
queueImageWork(restoreImages);
