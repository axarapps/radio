// Playback: radio through <audio> (it keeps playing with a locked phone), TV through the <video> of the TV player. Also the sleep timer.
const player = {
  current: null,
  media: $('radio'),
  status: 'idle',          // idle, loading, playing, paused, failed
  hls: null,
  attempt: 0,
  sleepEnd: 0,
  sleepTick: null,
  isOn() { return this.status === 'playing' || this.status === 'loading'; },
  isRadio() { return !!this.current && this.current.type !== 'tv'; },
  set(status) { this.status = status; document.body.classList.toggle('playing', status === 'playing'); refresh(); },

  async play(s) {
    const my = ++this.attempt;
    this.release();
    this.current = slim(s);
    this.media = $(s.type === 'tv' ? 'media' : 'radio');
    const media = this.media;
    addRecent(s);
    this.set('loading');
    const url = s.stream.url;
    try {
      if ((url.includes('.m3u8') || s.stream.format === 'hls') && !media.canPlayType('application/vnd.apple.mpegurl')) {
        await loadHls();
        if (my !== this.attempt) return;
        if (!window.Hls.isSupported()) throw new Error('hls');
        this.hls = new window.Hls();
        this.hls.on(window.Hls.Events.ERROR, (_, d) => { if (d.fatal && my === this.attempt) this.set('failed'); });
        this.hls.loadSource(url);
        this.hls.attachMedia(media);
      } else {
        media.src = url;
      }
      await media.play();
    } catch (e) {
      if (my === this.attempt && e.name !== 'AbortError') this.set(e.name === 'NotAllowedError' ? 'paused' : 'failed');
    }
    mediaSession(this.current);
  },
  release() {
    if (this.hls) { this.hls.destroy(); this.hls = null; }
    this.media.pause();
    this.media.removeAttribute('src');
  },
  // live radio: resume from now, not from where it was paused
  toggle() { if (!this.current) return; if (this.isOn()) this.media.pause(); else this.play(this.current); },
  stop() { this.attempt++; this.release(); this.media.load(); this.current = null; this.set('idle'); },

  minutesLeft() { return this.sleepEnd ? Math.ceil((this.sleepEnd - Date.now()) / 60000) : 0; },
  setSleep(min) {
    clearInterval(this.sleepTick);
    this.sleepEnd = min ? Date.now() + min * 60000 : 0;
    if (min) {
      this.sleepTick = setInterval(() => {
        if (Date.now() >= this.sleepEnd) { clearInterval(this.sleepTick); this.sleepEnd = 0; this.media.pause(); toast('Sleep timer: stopped'); }
        drawPlayer();
      }, 1000);
      toast('Stops in ' + min + ' min');
    }
    refresh();
  },
};

let hlsScript = null;
function loadHls() {
  if (!hlsScript) {
    hlsScript = new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = 'vendor/hls.min.js';
      s.onload = ok;
      s.onerror = () => { hlsScript = null; fail(new Error('hls')); };
      document.head.appendChild(s);
    });
  }
  return hlsScript;
}
function mediaSession(s) {
  if (!('mediaSession' in navigator) || !s) return;
  const art = s.logoUrl ? [{ src: s.logoUrl.replace(/^http:/, 'https:'), sizes: '256x256' }] : [{ src: 'icons/app-512.png', sizes: '512x512', type: 'image/png' }];
  navigator.mediaSession.metadata = new MediaMetadata({ title: s.name, artist: countryName(s.country), album: 'TUNO', artwork: art });
  navigator.mediaSession.setActionHandler('play', () => player.play(player.current));
  navigator.mediaSession.setActionHandler('pause', () => player.media.pause());
}
// events of the element in use only; one without a source is being released
const onMedia = (name, run) => ['radio', 'media'].forEach((id) => $(id).addEventListener(name, (e) => {
  if (e.target === player.media && player.current && e.target.getAttribute('src') !== null) run();
}));
onMedia('playing', () => player.set('playing'));
onMedia('waiting', () => player.set('loading'));
onMedia('pause', () => { if (player.status !== 'failed') player.set('paused'); });
onMedia('error', () => { if (!player.hls) player.set('failed'); });
