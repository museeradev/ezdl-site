// YouTube to MP3 / MP4 converter.
// Talks ONLY to our own server (EZDL_API_BASE + /api/convert), which holds
// the conversion API secret. The server answers each call with
// processing / done / error, and we re-ask every 2s until it's done.

(function () {
  var form = document.getElementById('convForm');
  if (!form) return;

  var format = form.getAttribute('data-format') === 'mp4' ? 'mp4' : 'mp3';
  var input = document.getElementById('convUrl');
  var chips = form.querySelectorAll('input[name="quality"]');
  function qualityValue() {
    for (var i = 0; i < chips.length; i++) if (chips[i].checked) return Number(chips[i].value);
    return null;
  }
  var submit = document.getElementById('convSubmit');
  var pasteBtn = document.getElementById('convPaste');
  var status = document.getElementById('convStatus');
  var statusTitle = document.getElementById('convStatusTitle');
  var statusMsg = document.getElementById('convStatusMsg');
  var bar = document.getElementById('convBar');
  var barFill = document.getElementById('convBarFill');
  var doneActions = document.getElementById('convDone');
  var downloadLink = document.getElementById('convDownload');
  var againBtn = document.getElementById('convAgain');

  var API = (window.EZDL_API_BASE || 'https://api.ezdl.net') + '/api/convert';
  var YT_RE = /^(https?:\/\/)?(www\.|m\.|music\.)?(youtube\.com\/(watch\?|shorts\/|live\/|embed\/)|youtu\.be\/)\S+$/i;
  var POLL_MS = 2000;
  var MAX_POLLS = 180; // about 6 minutes
  var runId = 0;

  var MESSAGES = {
    invalid_url: 'That doesn’t look like a YouTube video link. Copy it from the address bar or the Share button.',
    rate_limited: 'Too many conversions from your connection. Wait a few minutes, then try again.',
    unavailable: 'The converter is busy right now. Please try again in a minute.',
    failed: 'We couldn’t convert this video. It may be private, age-restricted, or a live stream.',
    timeout: 'This one is taking too long. Please try again, or try a shorter video.',
    network: 'Couldn’t reach our server. Check your internet connection and try again.',
  };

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
    submit.disabled = busy;
    input.readOnly = busy;
    for (var i = 0; i < chips.length; i++) chips[i].disabled = busy;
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

  function wait(ms) {
    return new Promise(function (r) { setTimeout(r, ms); });
  }

  async function run(url) {
    var my = ++runId;
    setBusy(true);
    show('working');
    setProgress(0);
    statusTitle.textContent = 'Getting your ' + format.toUpperCase() + ' ready';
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
        statusTitle.textContent = data.title || 'Your file is ready';
        statusMsg.textContent = 'Your download should start automatically. If it doesn’t, use the button below.';
        downloadLink.href = data.downloadUrl;
        downloadLink.querySelector('span').textContent = 'Download ' + format.toUpperCase();
        setBusy(false);
        // The link is a short-lived signed file link that already downloads
        // as an attachment, so navigating to it keeps this page in place.
        window.location.href = data.downloadUrl;
        return;
      }
      if (data.status === 'processing') {
        if (data.title) statusTitle.textContent = data.title;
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
      fail('invalid_url');
      input.focus();
      return;
    }
    input.value = url;
    run(url);
  });

  if (pasteBtn) {
    if (!navigator.clipboard || !navigator.clipboard.readText) {
      pasteBtn.hidden = true;
    } else {
      pasteBtn.addEventListener('click', function () {
        navigator.clipboard.readText().then(function (t) {
          if (t) input.value = t.trim();
          input.focus();
        }).catch(function () { input.focus(); });
      });
    }
  }

  againBtn.addEventListener('click', function () {
    runId++;
    status.hidden = true;
    input.value = '';
    setBusy(false);
    input.focus();
  });

  // Allow /?url=https://youtu.be/... links to prefill the box.
  try {
    var pre = new URLSearchParams(window.location.search).get('url');
    if (pre) input.value = pre;
  } catch (_) {}
})();
