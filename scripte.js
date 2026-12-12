
const audio = document.getElementById("audio");

const fileInput = document.getElementById("fileInput");
const playlist = document.getElementById("playlist");

const playBtn = document.getElementById("playBtn");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const shuffleBtn = document.getElementById("shuffleBtn");
const repeatBtn = document.getElementById("repeatBtn");

const progress = document.getElementById("progress");
const volume = document.getElementById("volume");

const trackTitle = document.getElementById("trackTitle");
const trackArtist = document.getElementById("trackArtist");

const currentTime = document.getElementById("currentTime");
const duration = document.getElementById("duration");

const albumArt = document.getElementById("albumArt");

// VARIABLES

let songs = [];
let currentIndex = -1;
let isShuffle = false;
let isRepeat = false;

// FORMATER LE TEMPS

function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

// IMPORTER LES MUSIQUES

fileInput.addEventListener("change", (event) => {
    const files = Array.from(event.target.files);

    files.forEach(file => {
        if (!file.type.startsWith("audio/")) return;

        songs.push({
            name: file.name.replace(/\.[^/.]+$/, ""),
            url: URL.createObjectURL(file)
        });
    });

    renderPlaylist();

    // Permet de réimporter le même fichier
    fileInput.value = "";
});

// AFFICHER LA PLAYLIST

function renderPlaylist() {
    playlist.innerHTML = "";

    if (songs.length === 0) {
        playlist.innerHTML = `
            <div class="empty-state">
                <span>♫</span>
                <p>Ta bibliothèque est vide.</p>
                <small>Importe tes fichiers MP3 pour commencer.</small>
            </div>
        `;
        return;
    }

    songs.forEach((song, index) => {
        const item = document.createElement("div");

        item.className = "track-item";

        if (index === currentIndex) {
            item.classList.add("playing");
        }

        const number = document.createElement("span");
        number.className = "track-number";
        number.textContent = index === currentIndex ? "♫" : index + 1;

        const name = document.createElement("span");
        name.className = "track-name";
        name.textContent = song.name;

        const time = document.createElement("span");
        time.className = "track-duration";

        item.append(number, name, time);

        item.addEventListener("click", () => {
            loadSong(index);
            playSong();
        });

        playlist.appendChild(item);
    });

    updateActiveTrack();
}

// CHARGER UNE MUSIQUE

function loadSong(index) {
    if (index < 0 || index >= songs.length) return;

    currentIndex = index;

    audio.src = songs[index].url;
    audio.load();

    trackTitle.textContent = songs[index].name;
    trackArtist.textContent = "Ta bibliothèque personnelle";

    currentTime.textContent = "0:00";
    duration.textContent = "0:00";
    progress.value = 0;

    // Changer légèrement la couleur du lecteur
    const colors = [
        ["#6d28d9", "#a855f7", "#312e81"],
        ["#be185d", "#ec4899", "#701a75"],
        ["#0369a1", "#38bdf8", "#312e81"],
        ["#047857", "#34d399", "#064e3b"],
        ["#c2410c", "#fb923c", "#7c2d12"]
    ];

    const color = colors[index % colors.length];

    albumArt.style.background =
        `linear-gradient(135deg, ${color.join(", ")})`;

    renderPlaylist();
}

// LECTURE

function playSong() {
    if (currentIndex === -1) return;

    audio.play()
        .then(() => {
            playBtn.textContent = "Ⅱ";
        })
        .catch(error => {
            console.error("Erreur de lecture :", error);
        });
}

function pauseSong() {
    audio.pause();
    playBtn.textContent = "▶";
}

playBtn.addEventListener("click", () => {
    if (currentIndex === -1) {
        if (songs.length === 0) {
            fileInput.click();
            return;
        }

        loadSong(0);
        playSong();
        return;
    }

    if (audio.paused) {
        playSong();
    } else {
        pauseSong();
    }
});

// MUSIQUE SUIVANTE

function nextSong() {
    if (songs.length === 0) return;

    let nextIndex;

    if (isShuffle && songs.length > 1) {
        do {
            nextIndex = Math.floor(Math.random() * songs.length);
        } while (nextIndex === currentIndex);
    } else {
        nextIndex = (currentIndex + 1) % songs.length;
    }

    loadSong(nextIndex);
    playSong();
}

// MUSIQUE PRÉCÉDENTE

function previousSong() {
    if (songs.length === 0) return;

    if (audio.currentTime > 3) {
        audio.currentTime = 0;
        return;
    }

    let previousIndex;

    if (isShuffle && songs.length > 1) {
        do {
            previousIndex = Math.floor(Math.random() * songs.length);
        } while (previousIndex === currentIndex);
    } else {
        previousIndex =
            (currentIndex - 1 + songs.length) % songs.length;
    }

    loadSong(previousIndex);
    playSong();
}

nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", previousSong);

// FIN DE MUSIQUE

audio.addEventListener("ended", () => {
    if (isRepeat) {
        audio.currentTime = 0;
        playSong();
    } else {
        nextSong();
    }
});

// MODE ALÉATOIRE

shuffleBtn.addEventListener("click", () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle("active", isShuffle);
});

// MODE RÉPÉTITION

repeatBtn.addEventListener("click", () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle("active", isRepeat);
});

// PROGRESSION

audio.addEventListener("loadedmetadata", () => {
    duration.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", () => {
    if (!Number.isFinite(audio.duration)) return;

    const percentage =
        (audio.currentTime / audio.duration) * 100;

    progress.value = percentage;

    currentTime.textContent = formatTime(audio.currentTime);
    duration.textContent = formatTime(audio.duration);
});

progress.addEventListener("input", () => {
    if (!Number.isFinite(audio.duration)) return;

    audio.currentTime =
        (progress.value / 100) * audio.duration;
});

// VOLUME

audio.volume = 0.7;

volume.addEventListener("input", () => {
    audio.volume = Number(volume.value);
});

// ACTUALISER LA MUSIQUE ACTIVE

function updateActiveTrack() {
    document.querySelectorAll(".track-item").forEach((item, index) => {
        item.classList.toggle("playing", index === currentIndex);

        const number = item.querySelector(".track-number");

        if (number) {
            number.textContent =
                index === currentIndex ? "♫" : index + 1;
        }
    });
}

// INITIALISATION

renderPlaylist();
