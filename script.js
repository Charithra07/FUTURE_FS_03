// script.js
(function () {
  const audio = document.getElementById('audio');
  const playPauseBtn = document.getElementById('play-pause');
  const prevBtn = document.getElementById('prev');
  const nextBtn = document.getElementById('next');
  const progress = document.getElementById('progress');
  const volume = document.getElementById('volume');
  const playerImg = document.getElementById('player-img');
  const playerTitle = document.getElementById('player-title');
  const playerArtist = document.getElementById('player-artist');

  let items = Array.from(document.querySelectorAll('.item'));
  // Build playlist array from items
  let playlist = items.map(it => ({
    song: it.getAttribute('data-song'),
    title: it.getAttribute('data-title'),
    artist: it.getAttribute('data-artist'),
    image: it.getAttribute('data-image')
  }));

  let currentIndex = -1;
  let isPlaying = false;

  function requireLoginRedirect() {
    // if not logged in, redirect to login page
    const user = window.spotifyAuth.getCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  }

  // clicking a card
  items.forEach((card, idx) => {
    card.addEventListener('click', (e) => {
      // if not logged in, redirect
      if (!requireLoginRedirect()) return;

      playIndex(idx);
    });
  });

  // play a given index
  function playIndex(idx) {
    if (idx < 0 || idx >= playlist.length) return;
    const track = playlist[idx];
    currentIndex = idx;
    audio.src = track.song;
    playerImg.src = track.image || './images/Spotify Logo.png';
    playerTitle.textContent = track.title || 'Unknown';
    playerArtist.textContent = track.artist || '';
    audio.play().catch(err => { console.warn(err); });
    isPlaying = true;
    updatePlayBtn();
    highlightPlayingCard();
  }

  function highlightPlayingCard() {
    items.forEach((c, i) => {
      if (i === currentIndex) c.classList.add('playing');
      else c.classList.remove('playing');
    });
  }

  // controls
  function updatePlayBtn() {
    if (!playPauseBtn) return;
    if (isPlaying) {
      playPauseBtn.classList.remove('fa-play-circle');
      playPauseBtn.classList.add('fa-pause-circle');
    } else {
      playPauseBtn.classList.remove('fa-pause-circle');
      playPauseBtn.classList.add('fa-play-circle');
    }
  }

  playPauseBtn.addEventListener('click', () => {
    // if nothing selected, require login and start first
    if (currentIndex === -1) {
      if (!requireLoginRedirect()) return;
      playIndex(0);
      return;
    }
    if (isPlaying) {
      audio.pause();
      isPlaying = false;
    } else {
      audio.play();
      isPlaying = true;
    }
    updatePlayBtn();
  });

  prevBtn.addEventListener('click', () => {
    if (!requireLoginRedirect()) return;
    if (currentIndex > 0) playIndex(currentIndex - 1);
    else playIndex(playlist.length - 1);
  });

  nextBtn.addEventListener('click', () => {
    if (!requireLoginRedirect()) return;
    if (currentIndex < playlist.length - 1) playIndex(currentIndex + 1);
    else playIndex(0);
  });

  // progress update
  audio.addEventListener('loadedmetadata', () => {
    progress.max = 100;
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration) return;
    progress.value = (audio.currentTime / audio.duration) * 100;
  });

  progress.addEventListener('input', () => {
    if (!audio.duration) return;
    audio.currentTime = (progress.value / 100) * audio.duration;
  });

  // volume
  volume.addEventListener('input', () => {
    audio.volume = volume.value;
  });

  // autoplay next when ended
  audio.addEventListener('ended', () => {
    if (currentIndex < playlist.length - 1) playIndex(currentIndex + 1);
    else playIndex(0);
  });

  // topbar prev/next (optional)
  const topPrev = document.getElementById('top-prev');
  const topNext = document.getElementById('top-next');
  if (topPrev) topPrev.addEventListener('click', () => prevBtn.click());
  if (topNext) topNext.addEventListener('click', () => nextBtn.click());

  // On load: if user logged in, show proper nav (auth.js already does that)
  // Also set initial volume from slider
  audio.volume = volume.value || 1;

})();
