
const fileInput = document.getElementById("fileInput");
const playlist = document.getElementById("playlist");
const audioPlayer = document.getElementById("audioPlayer");

let songs = [];
let currentSong = 0;

fileInput.addEventListener("change", function(event) {
  const files = Array.from(event.target.files);

  files.forEach(file => {
    const isAudio =
      file.type.startsWith("audio/") ||
      /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(file.name);

    if (!isAudio) return;

    songs.push({
      name: file.name,
      url: URL.createObjectURL(file)
    });
  });

  renderPlaylist();
  fileInput.value = "";
});

function renderPlaylist() {
  playlist.innerHTML = "";

  songs.forEach((song, index) => {
    const item = document.createElement("div");
    item.className = "song";

    const name = document.createElement("span");
    name.textContent = song.name;

    const button = document.createElement("button");
    button.textContent = "▶";
    button.addEventListener("click", function() {
      playSong(index);
    });

    item.appendChild(name);
    item.appendChild(button);
    playlist.appendChild(item);
  });
}

function playSong(index) {
  if (!songs[index]) return;

  currentSong = index;
  audioPlayer.src = songs[index].url;
  audioPlayer.play();
}
