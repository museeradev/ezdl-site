// YouTube to MP3 / MP4 converter.
// Talks ONLY to our own server (EZDL_API_BASE + /api/convert), which holds
// the conversion API secret. The server answers each call with
// processing / done / error, and we re-ask every 2s until it's done.
//
// As soon as a YouTube link is pasted we also show a preview: the thumbnail
// comes straight from YouTube's public image host (i.ytimg.com/vi/<id>/...)
// and the title/channel from YouTube's free oEmbed endpoint. No key needed.

(function () {
  var form = document.getElementById('convForm');
  if (!form) return;

  var format = form.getAttribute('data-format') === 'mp4' ? 'mp4' : 'mp3';
  var FMT = format.toUpperCase();
  var input = document.getElementById('convUrl');
  var quality = document.getElementById('convQuality');
  var submit = document.getElementById('convSubmit');
  var status = document.getElementById('convStatus');
  var thumb = document.getElementById('convThumb');
  var statusTitle = document.getElementById('convStatusTitle');
  var statusMsg = document.getElementById('convStatusMsg');
  var bar = document.getElementById('convBar');
  var barFill = document.getElementById('convBarFill');
  var doneActions = document.getElementById('convDone');
  var downloadLink = document.getElementById('convDownload');
  var againBtn = document.getElementById('convAgain');

  var API = (window.EZDL_API_BASE || 'https://api.ezdl.net') + '/api/convert';
  var YT_RE = /^(https?:\/\/)?(www\.|m\.|music\.)?(youtube\.com\/(watch\?|shorts\/|live\/|embed\/)|youtu\.be\/)\S+$/i;
  var ID_RE = /(?:[?&]v=|youtu\.be\/|\/shorts\/|\/live\/|\/embed\/)([A-Za-z0-9_-]{11})/;
  var POLL_MS = 2000;
  var MAX_POLLS = 180; // about 6 minutes
  var runId = 0;
  var running = false;
  var preview = { id: '', title: '', author: '' };

  var MESSAGES = {
    invalid_url: 'That doesn’t look like a YouTube video link. Copy it from the address bar or the Share button.',
    rate_limited: 'Too many conversions from your connection. Wait a few minutes, then try again.',
    unavailable: 'The converter is busy right now. Please try again in a minute.',
    failed: 'We couldn’t convert this video. It may be private, age-restricted, or a live stream.',
    timeout: 'This one is taking too long. Please try again, or try a shorter video.',
    network: 'Couldn’t reach our server. Check your internet connection and try again.',
  };

  function qualityValue() {
    return quality ? Number(quality.value) : null;
  }

  function show(state) {
    status.hidden = false;
    status.classList.toggle('is-error', state === 'error');
    bar.hidden = state !== 'working';
    doneActions.hidden = state !== 'done';
  }

  function setProgress(pct) {
    if (pct > 0) {
      bar.classList.remove('is-indeterminate');
      barFill.style.width = Math.min(100, pct) + '%';
    } else {
      bar.classList.add('is-indeterminate');
      barFill.style.width = '';
    }
  }

  function setBusy(busy) {
    running = busy;
    submit.disabled = busy;
    input.readOnly = busy;
    if (quality) quality.disabled = busy;
  }

  function fail(code) {
    show('error');
    statusTitle.textContent = 'Couldn’t convert';
    statusMsg.textContent = MESSAGES[code] || MESSAGES.failed;
    setBusy(false);
  }

  function normalise(url) {
    url = url.trim();
    if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
    return url;
  }

  function videoId(url) {
    var m = ID_RE.exec(url || '');
    return m ? m[1] : '';
  }

  function wait(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }

  function previewLine() {
    return preview.author ? 'by ' + preview.author : '';
  }

  // --- thumbnail + title preview -------------------------------------------

  function setThumb(id) {
    if (!id) {
      thumb.hidden = true;
      thumb.removeAttribute('src');
      return;
    }
    // Full-HD thumbnail when the uploader provided one; YouTube answers 404
    // (or a tiny 120px placeholder) otherwise, so fall back to the 16:9
    // medium size that every video has.
    thumb.onerror = null;
    thumb.onload = function () {
      if (thumb.naturalWidth && thumb.naturalWidth <= 120) fallback();
    };
    function fallback() {
      thumb.onerror = null;
      thumb.onload = null;
      thumb.src = 'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg';
    }
    thumb.onerror = fallback;
    thumb.src = 'https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg';
    thumb.alt = 'Thumbnail of the YouTube video';
    thumb.hidden = false;
  }

  function showPreview(url) {
    var id = videoId(url);
    if (!id) {
      if (!running && preview.id) {
        preview = { id: '', title: '', author: '' };
        status.hidden = true;
        setThumb('');
      }
      return;
    }
    if (id === preview.id) return;
    preview = { id: id, title: '', author: '' };
    setThumb(id);
    show('preview');
    statusTitle.textContent = 'YouTube video';
    statusMsg.textContent = 'Ready to convert to ' + FMT + '.';

    fetch('https://www.youtube.com/oembed?format=json&url=' +
      encodeURIComponent('https://www.youtube.com/watch?v=' + id))
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d || preview.id !== id) return;
        preview.title = d.title || '';
        preview.author = d.author_name || '';
        if (running) {
          if (preview.title) statusTitle.textContent = preview.title;
          return;
        }
        if (status.classList.contains('is-error')) return;
        if (preview.title) statusTitle.textContent = preview.title;
        statusMsg.textContent = (previewLine() ? previewLine() + ' · ' : '') +
          'Ready to convert to ' + FMT + '.';
      })
      .catch(function () { /* preview is optional */ });
  }

  var typingTimer = null;
  input.addEventListener('input', function () {
    if (running) return;
    clearTimeout(typingTimer);
    typingTimer = setTimeout(function () { showPreview(normalise(input.value)); }, 250);
  });

  // --- conversion -----------------------------------------------------------

  async function run(url) {
    var my = ++runId;
    setBusy(true);
    showPreview(url);
    show('working');
    setProgress(0);
    statusTitle.textContent = preview.title || 'Getting your ' + FMT + ' ready';
    statusMsg.textContent = 'Fetching the video…';

    var body = JSON.stringify({ url: url, format: format, quality: qualityValue() });
    for (var i = 0; i < MAX_POLLS; i++) {
      if (my !== runId) return;
      var data;
      try {
        var res = await fetch(API, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: body,
        });
        data = await res.json().catch(function () { return {}; });
      } catch (_) {
        return fail('network');
      }
      if (my !== runId) return;

      if (data.status === 'done' && data.downloadUrl) {
        show('done');
        statusTitle.textContent = preview.title || data.title || 'Your file is ready';
        statusMsg.textContent = 'Your ' + FMT + ' is ready. Press Download to save it.';
        downloadLink.href = data.downloadUrl;
        downloadLink.querySelector('span').textContent = 'Download ' + FMT;
        setBusy(false);
        downloadLink.focus();
        return;
      }
      if (data.status === 'processing') {
        if (!preview.title && data.title) statusTitle.textContent = data.title;
        statusMsg.textContent = data.progress > 0
          ? 'Converting… ' + Math.round(data.progress) + '%'
          : 'Converting…';
        setProgress(data.progress || 0);
        await wait(POLL_MS);
        continue;
      }
      return fail(data.error || 'failed');
    }
    fail('timeout');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var url = normalise(input.value);
    if (!YT_RE.test(url)) {
      setThumb('');
      preview = { id: '', title: '', author: '' };
      fail('invalid_url');
      input.focus();
      return;
    }
    input.value = url;
    run(url);
  });

  againBtn.addEventListener('click', function () {
    runId++;
    status.hidden = true;
    setThumb('');
    preview = { id: '', title: '', author: '' };
    input.value = '';
    setBusy(false);
    input.focus();
  });

  // Allow /?url=https://youtu.be/... links to prefill the box.
  try {
    var pre = new URLSearchParams(window.location.search).get('url');
    if (pre) {
      input.value = pre;
      showPreview(normalise(pre));
    }
  } catch (_) {}
})();
