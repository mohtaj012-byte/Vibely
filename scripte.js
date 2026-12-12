let db;
let databaseReady = false;

const fileInput = document.getElementById("fileInput");
const playlist = document.getElementById("playlist");
const audioPlayer = document.getElementById("audioPlayer");

let songs = [];
let currentSong = 0;

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("VIBELY_DATABASE", 1);

    request.onupgradeneeded = function(event) {
      const database = event.target.result;

      if (!database.objectStoreNames.contains("songs")) {
        database.createObjectStore("songs", {
          keyPath: "id",
          autoIncrement: true
        });
      }
    };

    request.onsuccess = function(event) {
      db = event.target.result;
      databaseReady = true;
      resolve(db);
    };

    request.onerror = function() {
      reject(request.error);
    };
  });
}

function saveSong(file) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("songs", "readwrite");
    const store = transaction.objectStore("songs");

    const request = store.add({
      name: file.name,
      blob: file
    });

    request.onsuccess = function() {
      resolve(request.result);
    };

    request.onerror = function() {
      reject(request.error);
    };
  });
}

function getSavedSongs() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("songs", "readonly");
    const store = transaction.objectStore("songs");
    const request = store.getAll();

    request.onsuccess = function() {
      resolve(request.result);
    };

    request.onerror = function() {
      reject(request.error);
    };
  });
}

async function renderPlaylist() {
  playlist.innerHTML = "";

  songs.forEach((song, index) => {
    const item = document.createElement("div");
    item.className = "song";

    const name = document.createElement("span");
    name.textContent = song.name;

    const playButton = document.createElement("button");
    playButton.textContent = "▶";
    playButton.onclick = function() {
      playSong(index);
    };

    item.appendChild(name);
    item.appendChild(playButton);
    playlist.appendChild(item);
  });
}

function playSong(index) {
  if (!songs[index]) return;

  currentSong = index;
  audioPlayer.src = songs[index].url;
  audioPlayer.play();
}

fileInput.addEventListener("change", async function(event) {
  const files = Array.from(event.target.files);

  if (!databaseReady) {
    alert("VIBELY est encore en cours de chargement. Réessaie dans quelques secondes.");
    fileInput.value = "";
    return;
  }

  for (const file of files) {
    const isAudio =
      file.type.startsWith("audio/") ||
      /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name);

    if (!isAudio) continue;

    try {
      const id = await saveSong(file);

      songs.push({
        id: id,
        name: file.name,
        url: URL.createObjectURL(file)
      });

    } catch (error) {
      console.error("Erreur sauvegarde :", error);
      alert("Impossible de sauvegarder cette musique.");
    }
  }

  renderPlaylist();
  fileInput.value = "";
});

async function initializeVibely() {
  try {
    await openDatabase();

    const savedSongs = await getSavedSongs();

    songs = savedSongs.map(song => ({
      id: song.id,
      name: song.name,
      url: URL.createObjectURL(song.blob)
    }));

    renderPlaylist();

  } catch (error) {
    console.error("Erreur VIBELY :", error);
    alert("Impossible de charger ta bibliothèque VIBELY.");
  }
}

initializeVibely();
