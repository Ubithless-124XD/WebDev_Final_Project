const addArtButton = document.querySelector(".add-art-card");
const drawingStudio = document.querySelector(".drawing-studio");
const closeStudioButton = document.querySelector(".close-studio");
const drawingCanvas = document.querySelector("#community-canvas");
const brushColor = document.querySelector("#brush-color");
const brushSize = document.querySelector("#brush-size");
const undoButton = document.querySelector("#undo-drawing");
const clearButton = document.querySelector("#clear-drawing");
const artworkForm = document.querySelector(".artwork-details");
const artworkTitle = document.querySelector("#artwork-title");
const artistName = document.querySelector("#artist-name");
const savedArtworksContainer = document.querySelector(".saved-artworks");
const canvasStatus = document.querySelector(".canvas-status");

if (addArtButton && drawingStudio && drawingCanvas && artworkForm) {
    const context = drawingCanvas.getContext("2d", { willReadFrequently: true });
    const storageKey = "jaro-community-artworks";
    const history = [];
    let drawing = false;
    let hasDrawing = false;
    let savedArtworks = [];

    const fillCanvas = () => {
        context.save();
        context.fillStyle = "#fffdf8";
        context.fillRect(0, 0, drawingCanvas.width, drawingCanvas.height);
        context.restore();
    };

    const saveSnapshot = () => {
        history.push(context.getImageData(0, 0, drawingCanvas.width, drawingCanvas.height));
        if (history.length > 12) history.shift();
    };

    const canvasPoint = (event) => {
        const bounds = drawingCanvas.getBoundingClientRect();
        return {
            x: (event.clientX - bounds.left) * (drawingCanvas.width / bounds.width),
            y: (event.clientY - bounds.top) * (drawingCanvas.height / bounds.height),
        };
    };

    const startDrawing = (event) => {
        event.preventDefault();
        saveSnapshot();
        drawing = true;
        hasDrawing = true;
        drawingCanvas.setPointerCapture(event.pointerId);
        const point = canvasPoint(event);
        context.beginPath();
        context.moveTo(point.x, point.y);
    };

    const draw = (event) => {
        if (!drawing) return;
        event.preventDefault();
        const point = canvasPoint(event);
        context.lineWidth = Number(brushSize.value);
        context.lineCap = "round";
        context.lineJoin = "round";
        context.strokeStyle = brushColor.value;
        context.lineTo(point.x, point.y);
        context.stroke();
    };

    const stopDrawing = () => {
        if (!drawing) return;
        drawing = false;
        context.closePath();
    };

    const setStudioOpen = (open) => {
        drawingStudio.hidden = !open;
        addArtButton.setAttribute("aria-expanded", String(open));
        if (open) {
            drawingStudio.scrollIntoView({ behavior: "smooth", block: "center" });
            drawingCanvas.focus({ preventScroll: true });
        } else {
            addArtButton.focus({ preventScroll: true });
        }
    };

    const makeArtworkCard = (artwork) => {
        const card = document.createElement("article");
        const image = document.createElement("img");
        const copy = document.createElement("div");
        const label = document.createElement("span");
        const title = document.createElement("h3");
        const artist = document.createElement("p");

        card.className = "community-card visitor-art";
        image.src = artwork.image;
        image.alt = `${artwork.title}, a visitor-created drawing`;
        label.textContent = "Created on the community canvas";
        title.textContent = artwork.title;
        artist.textContent = `By ${artwork.artist || "Anonymous artist"}`;
        copy.append(label, title, artist);
        card.append(image, copy);
        return card;
    };

    const renderSavedArtworks = () => {
        savedArtworksContainer.replaceChildren(...savedArtworks.map(makeArtworkCard));
    };

    try {
        const storedArtworks = JSON.parse(localStorage.getItem(storageKey) || "[]");
        if (Array.isArray(storedArtworks)) savedArtworks = storedArtworks.slice(0, 6);
    } catch {
        savedArtworks = [];
    }

    fillCanvas();
    renderSavedArtworks();

    addArtButton.addEventListener("click", () => {
        setStudioOpen(addArtButton.getAttribute("aria-expanded") !== "true");
    });
    closeStudioButton.addEventListener("click", () => setStudioOpen(false));

    drawingCanvas.tabIndex = 0;
    drawingCanvas.addEventListener("pointerdown", startDrawing);
    drawingCanvas.addEventListener("pointermove", draw);
    drawingCanvas.addEventListener("pointerup", stopDrawing);
    drawingCanvas.addEventListener("pointercancel", stopDrawing);

    undoButton.addEventListener("click", () => {
        const snapshot = history.pop();
        if (!snapshot) return;
        context.putImageData(snapshot, 0, 0);
        hasDrawing = history.length > 0;
        canvasStatus.textContent = "Last stroke removed.";
    });

    clearButton.addEventListener("click", () => {
        saveSnapshot();
        fillCanvas();
        hasDrawing = false;
        canvasStatus.textContent = "Canvas cleared.";
    });

    artworkForm.addEventListener("submit", (event) => {
        event.preventDefault();
        if (!hasDrawing) {
            canvasStatus.textContent = "Draw something on the canvas before adding it to the exhibition.";
            drawingCanvas.focus();
            return;
        }

        const artwork = {
            title: artworkTitle.value.trim() || "Untitled masterpiece",
            artist: artistName.value.trim(),
            image: drawingCanvas.toDataURL("image/jpeg", 0.82),
        };

        savedArtworks = [artwork, ...savedArtworks].slice(0, 6);
        let savedLocally = true;
        try {
            localStorage.setItem(storageKey, JSON.stringify(savedArtworks));
        } catch {
            savedLocally = false;
        }

        renderSavedArtworks();
        artworkForm.reset();
        history.length = 0;
        fillCanvas();
        hasDrawing = false;
        setStudioOpen(false);

        const newestArtwork = savedArtworksContainer.firstElementChild;
        newestArtwork?.scrollIntoView({ behavior: "smooth", block: "center" });
        canvasStatus.textContent = savedLocally
            ? "Artwork added to your local exhibition."
            : "Artwork added for this visit, but browser storage is unavailable.";
    });
}
