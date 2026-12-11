const music = document.querySelector("#A");
const musicToggle = document.querySelector(".music-toggle");
const musicToggleLabel = document.querySelector(".music-toggle-label");

if (music && musicToggle) {
    const updateMusicButton = () => {
        const isMuted = music.muted;

        musicToggle.classList.toggle("is-muted", isMuted);
        musicToggle.classList.toggle("is-stopped", music.paused && !isMuted);
        musicToggle.setAttribute("aria-pressed", String(isMuted));
        musicToggle.setAttribute("aria-label", isMuted ? "Unmute music" : "Mute music");

        if (musicToggleLabel) {
            musicToggleLabel.textContent = isMuted ? "Unmute music" : "Mute music";
        }
    };

    musicToggle.addEventListener("click", async () => {
        music.muted = !music.muted;

        if (!music.muted) {
            try {
                await music.play();
            } catch (error) {
                // The browser may reject playback until another user gesture.
            }
        }

        updateMusicButton();
    });

    music.addEventListener("play", updateMusicButton);
    music.addEventListener("pause", updateMusicButton);
    music.addEventListener("volumechange", updateMusicButton);

    music.play().catch(() => {
        updateMusicButton();
    });
    updateMusicButton();
}
