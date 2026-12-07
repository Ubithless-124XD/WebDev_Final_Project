const galleryStage = document.querySelector(".museum-stage");
const galleryFrames = Array.from(document.querySelectorAll(".service-frame"));
const galleryPrevious = document.querySelector(".carousel-control.previous");
const galleryNext = document.querySelector(".carousel-control.next");
const galleryStatus = document.querySelector(".carousel-status");
const galleryDialog = document.querySelector(".service-dialog");
const galleryDialogTitle = document.querySelector("#dialog-title");
const galleryDialogCategory = document.querySelector(".dialog-category");
const galleryDialogArtist = document.querySelector(".dialog-artist");
const galleryDialogDescription = document.querySelector(".dialog-description");
const galleryDialogArt = document.querySelector(".dialog-art");
const galleryDialogClose = document.querySelector(".dialog-close");

if (galleryStage && galleryFrames.length && galleryDialog) {
    const positionClasses = ["is-active", "is-right", "is-far-right", "is-far-left", "is-left"];
    let activeIndex = 0;

    const signedDistance = (index) => {
        const forward = (index - activeIndex + galleryFrames.length) % galleryFrames.length;
        return forward > galleryFrames.length / 2 ? forward - galleryFrames.length : forward;
    };

    const framePosition = (distance) => {
        if (distance === 0) return "is-active";
        if (distance === 1) return "is-right";
        if (distance === -1) return "is-left";
        return distance > 0 ? "is-far-right" : "is-far-left";
    };

    const renderGallery = ({ focus = false } = {}) => {
        galleryFrames.forEach((frame, index) => {
            const distance = signedDistance(index);
            const isActive = distance === 0;
            const isSide = Math.abs(distance) === 1;

            frame.classList.remove(...positionClasses);
            frame.classList.add(framePosition(distance));
            frame.setAttribute("aria-label", isActive
                ? `${frame.dataset.title}. Featured artwork. Open details.`
                : `${frame.dataset.title}. Bring this artwork to the front.`);
            frame.setAttribute("aria-current", isActive ? "true" : "false");
            frame.tabIndex = isActive || isSide ? 0 : -1;
            frame.setAttribute("aria-hidden", String(!isActive && !isSide));
        });

        galleryStatus.textContent = `${activeIndex + 1} of ${galleryFrames.length} — ${galleryFrames[activeIndex].dataset.title}`;
        if (focus) galleryFrames[activeIndex].focus({ preventScroll: true });
    };

    const selectGalleryFrame = (index, focus = true) => {
        activeIndex = (index + galleryFrames.length) % galleryFrames.length;
        renderGallery({ focus });
    };

    const openGalleryDetails = (frame) => {
        const artwork = frame.querySelector("img, video").cloneNode(true);
        if (artwork.tagName === "VIDEO") {
            artwork.muted = true;
            artwork.loop = true;
            artwork.playsInline = true;
            artwork.autoplay = true;
        }

        galleryDialogTitle.textContent = frame.dataset.title;
        galleryDialogCategory.textContent = frame.dataset.category;
        galleryDialogArtist.textContent = `Created by ${frame.dataset.artist}`;
        galleryDialogDescription.textContent = frame.dataset.description;
        galleryDialogArt.replaceChildren(artwork);
        galleryDialog.showModal();
    };

    galleryFrames.forEach((frame, index) => {
        frame.addEventListener("click", () => {
            if (index === activeIndex) {
                openGalleryDetails(frame);
            } else {
                selectGalleryFrame(index);
            }
        });
    });

    galleryPrevious.addEventListener("click", () => selectGalleryFrame(activeIndex - 1));
    galleryNext.addEventListener("click", () => selectGalleryFrame(activeIndex + 1));

    galleryStage.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            selectGalleryFrame(activeIndex - 1);
        }
        if (event.key === "ArrowRight") {
            event.preventDefault();
            selectGalleryFrame(activeIndex + 1);
        }
    });

    galleryDialogClose.addEventListener("click", () => galleryDialog.close());
    galleryDialog.addEventListener("click", (event) => {
        if (event.target === galleryDialog) galleryDialog.close();
    });

    renderGallery();
}
