
const fileInput = document.getElementById("fileInput");
const playlist = document.getElementById("playlist");
const audioPlayer = document.getElementById("audioPlayer");

let db;
let songs = [];

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("VIBELY_DATABASE", 1);

    request.onupgradeneeded = (event) => {
      const database = event.target.result;

      if (!database.objectStoreNames.contains("songs")) {
        database.createObjectStore("songs", {
          keyPath: "id",
          autoIncrement: true
        });
      }
    };

    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };

    request.onerror = () => reject(request.error);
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

    transaction.oncomplete = () => resolve(request.result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

function getSavedSongs() {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("songs", "readonly");
    const request = transaction.objectStore("songs").getAll();

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function displayPlaylist() {
  playlist.innerHTML = "";

  songs.forEach((song, index) => {
    const item = document.createElement("div");
    item.className = "song";

    const name = document.createElement("span");
    name.textContent = song.name;

    const button = document.createElement("button");
    button.textContent = "▶";
    button.addEventListener("click", () => {
      audioPlayer.src = song.url;
      audioPlayer.play();
    });

    item.appendChild(name);
    item.appendChild(button);
    playlist.appendChild(item);
  });
}

fileInput.addEventListener("change", async (event) => {
  const files = Array.from(event.target.files);

  if (files.length === 0) return;

  if (!db) {
    alert("La bibliothèque est encore en chargement. Réessaie.");
    fileInput.value = "";
    return;
  }

  for (const file of files) {
    try {
      const isAudio =
        file.type.startsWith("audio/") ||
        /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name);

      if (!isAudio) continue;

      const id = await saveSong(file);

      songs.push({
        id,
        name: file.name,
        url: URL.createObjectURL(file)
      });

    } catch (error) {
      console.error(error);
      alert("Erreur pendant l'ajout de " + file.name);
    }
  }

  displayPlaylist();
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

    displayPlaylist();

  } catch (error) {
    console.error(error);
    alert("Impossible d'ouvrir la bibliothèque VIBELY.");
  }
}

initializeVibely();
