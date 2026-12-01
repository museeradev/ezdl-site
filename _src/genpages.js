// Generates index.html (YouTube to MP4, the home page) and youtube-to-mp3.html from one template.
const fs = require('fs');
const path = require('path');
// Usage (from the site root): node _src/genpages.js .
const dir = process.argv[2] || '.';
const article = (name) => fs.readFileSync(path.join(__dirname, name), 'utf8').trim();

const ICON_DL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" /><path d="M7 11l5 5l5 -5" /><path d="M12 4l0 12" /></svg>';
const ICON_LINK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 15l6 -6" /><path d="M11 6l.463 -.536a5 5 0 0 1 7.071 7.072l-.534 .464" /><path d="M13 18l-.397 .534a5.068 5.068 0 0 1 -7.127 0a4.972 4.972 0 0 1 0 -7.071l.524 -.463" /></svg>';
const ICON_MUSIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" /><path d="M16 17m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0" /><path d="M9 17v-13h10v13" /><path d="M9 8h10" /></svg>';
const ICON_VIDEO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 10l4.553 -2.276a1 1 0 0 1 1.447 .894v6.764a1 1 0 0 1 -1.447 .894l-4.553 -2.276v-4z" /><path d="M3 6m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z" /></svg>';
const ICON_CONVERT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" /><path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" /></svg>';
const ICON_CHEVRON = '<svg class="conv-select-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6l6 -6" /></svg>';
const PLUS = '<span class="faq-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg></span>';

const header = (file) => {
  const nav = [
    ['/', 'YouTube to MP4', 'index.html'],
    ['/youtube-to-mp3', 'YouTube to MP3', 'youtube-to-mp3.html'],
    ['/download', 'Desktop app', 'download.html'],
    ['pricing.html', 'Pricing', 'pricing.html'],
    ['support.html', 'Support', 'support.html'],
  ].map(([h, l, f]) => `      <a class="legal-back" href="${h}"${f === file ? ' aria-current="page"' : ''}>${l}</a>`).join('\n');
  return `<div class="topbar wrap">
  <a class="brand" href="/">
    <span class="brand-mark">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" /><path d="M7 11l5 5l5 -5" /><path d="M12 4l0 12" /></svg>
    </span>
    EZDL
  </a>
  <div class="topbar-right">
    <nav class="topbar-nav" aria-label="Main">
${nav}
    </nav>
    <button class="theme-toggle" id="themeToggle" type="button" aria-label="Toggle light and dark theme" title="Toggle theme">
      <svg class="theme-icon icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c.132 0 .263 0 .393 0a7.5 7.5 0 0 0 7.92 12.446a9 9 0 1 1 -8.313 -12.454z" /></svg>
      <svg class="theme-icon icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2" /><path d="M12 20v2" /><path d="M4.93 4.93l1.41 1.41" /><path d="M17.66 17.66l1.41 1.41" /><path d="M2 12h2" /><path d="M20 12h2" /><path d="M6.34 17.66l-1.41 1.41" /><path d="M19.07 4.93l-1.41 1.41" /></svg>
    </button>
  </div>
</div>`;
};

const footer = `<footer>
  <div class="footer-inner">
    <span>EZDL &middot; VIDEO &amp; AUDIO DOWNLOADER</span>
    <nav class="footer-links">
      <a href="/">YouTube to MP4</a>
      <a href="/youtube-to-mp3">YouTube to MP3</a>
      <a href="/download">Desktop app</a>
      <a href="pricing.html">Pricing</a>
      <a href="support.html">Support</a>
      <a href="affiliate-signup.html">Affiliates</a>
      <a href="terms.html">Terms of Service</a>
      <a href="privacy.html">Privacy Policy</a>
      <a href="licenses.html">Licenses</a>
    </nav>
  </div>
</footer>`;

function page(p) {
  const faq = p.faq.map(([q, a], i) =>
    `  <details class="faq-item"${i === 0 ? ' open' : ''}>\n    <summary>${q}${PLUS}</summary>\n    <p>${a}</p>\n  </details>`).join('\n\n');
  const faqLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: p.faq.map(([q, a]) => ({
      '@type': 'Question',
      name: q.replace(/&amp;/g, '&'),
      acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&rsquo;/g, '’') },
    })),
  });
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<!-- Google Analytics: visit counts only, advertising features off -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-1R2GBQVS3B"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-1R2GBQVS3B', { allow_google_signals: false, allow_ad_personalization_signals: false });
</script>
<title>${p.title}</title>
<meta name="description" content="${p.description}">
<link rel="canonical" href="https://ezdl.net${p.path}">
<meta property="og:title" content="${p.title}">
<meta property="og:description" content="${p.description}">
<meta property="og:url" content="https://ezdl.net${p.path}">
<meta property="og:type" content="website">
<link rel="icon" type="image/png" href="img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="css/styles.css">
<script>
  (function () {
    try {
      if (localStorage.getItem('ezc-theme') === 'light') {
        document.documentElement.setAttribute('data-theme', 'light');
      }
    } catch (_) {}
  })();
</script>
<script type="application/ld+json">${faqLd}</script>
</head>
<body>

<div class="cursor-blob" id="cursorBlob" aria-hidden="true"></div>

${header(p.file)}

<main class="conv-page">
<section class="hero">
  <div class="hero-top wrap">
    <div class="hero-eyebrow"><span class="label">${p.eyebrow}</span></div>
    <h1>${p.h1}</h1>
    <p class="hero-sub">${p.sub}</p>

    <form class="conv-card" id="convForm" data-format="${p.format}" novalidate>
      <div class="conv-tabs" role="navigation" aria-label="Converter">
        <a class="conv-tab" href="/"${p.format === 'mp4' ? ' aria-current="page"' : ''}>${ICON_VIDEO}MP4 video</a>
        <a class="conv-tab" href="/youtube-to-mp3"${p.format === 'mp3' ? ' aria-current="page"' : ''}>${ICON_MUSIC}MP3 audio</a>
      </div>

      <div class="conv-row">
        <div class="conv-field">
          <span class="conv-field-icon" aria-hidden="true">${ICON_LINK}</span>
          <label class="sr-only" for="convUrl">YouTube link</label>
          <input class="conv-input" id="convUrl" name="url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="Paste a YouTube link here" required>
          <div class="conv-select-wrap">
            <label class="sr-only" for="convQuality">${p.format === 'mp3' ? 'Audio quality' : 'Video quality'}</label>
            <select class="conv-select" id="convQuality" name="quality">
${p.options.map(([v, l, sel]) => `              <option value="${v}"${sel ? ' selected' : ''}>${l}</option>`).join('\n')}
            </select>
            ${ICON_CHEVRON}
          </div>
        </div>
        <button class="btn-accent conv-go" id="convSubmit" type="submit">${ICON_CONVERT}<span>Convert</span></button>
      </div>

      <div class="conv-status" id="convStatus" role="status" aria-live="polite" hidden>
        <img class="conv-thumb" id="convThumb" alt="" width="320" height="180" referrerpolicy="no-referrer" hidden>
        <div class="conv-status-body">
          <p class="conv-status-title" id="convStatusTitle"></p>
          <p class="conv-status-msg" id="convStatusMsg"></p>
          <div class="conv-bar is-indeterminate" id="convBar"><div class="conv-bar-fill" id="convBarFill"></div></div>
          <div class="conv-done-actions" id="convDone" hidden>
            <a class="btn-accent" id="convDownload" href="#" rel="nofollow">${ICON_DL}<span>Download</span></a>
            <button class="conv-again" id="convAgain" type="button">Convert another</button>
          </div>
        </div>
      </div>
    </form>
    <p class="hero-cta-note">${p.note}</p>
    <div class="conv-donate" data-donate hidden>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572" /></svg>
      <p><b>EZDL is ad-free</b> and runs on donations. If it saved you time, please consider supporting us.</p>
      <a class="conv-donate-btn" href="#" target="_blank" rel="noopener">Donate</a>
    </div>
  </div>
</section>

<section class="conv-steps" aria-label="How it works">
  <div class="conv-step">
    <span class="conv-step-n">1</span>
    <h3>Copy the link</h3>
    <p>Open the video on YouTube and copy its link from the address bar or the Share button.</p>
  </div>
  <div class="conv-step">
    <span class="conv-step-n">2</span>
    <h3>Paste and pick quality</h3>
    <p>${p.step2}</p>
  </div>
  <div class="conv-step">
    <span class="conv-step-n">3</span>
    <h3>Download</h3>
    <p>${p.step3}</p>
  </div>
</section>

${article(p.article)}

<div class="conv-section-head">
  <span class="label">Questions</span>
  <h2>${p.faqHead}</h2>
</div>
<div class="faq">
${faq}
</div>

<section class="conv-upsell">
  <div>
    <span class="label">EZDL desktop app</span>
    <h2>Need more than one video?</h2>
    <p>Download whole playlists, save from TikTok, Instagram, X and 1,750+ other sites, and convert, clip or compress your own files. Free for your first 24 hours on Windows.</p>
  </div>
  <a class="btn-accent" href="/download">${ICON_DL}<span>Get the desktop app</span></a>
</section>
</main>

${footer}

<script src="js/config.js"></script>
<script src="js/site.js"></script>
<script src="js/converter.js"></script>
</body>
</html>
`;
}

const common = (fmt) => [
  ['Is this converter free?', `Yes. Converting YouTube to ${fmt} here is free, with no sign-up and no software to install.`],
  ['Do I need an account?', 'No. Paste a link, convert, download. That’s it.'],
  ['Does it work on my phone?', 'Yes. It works in any modern browser, on phones, tablets and computers.'],
  ['Does it work with YouTube Shorts?', 'Yes. Paste a Shorts link the same way as a normal video link.'],
  ['Can I convert a whole playlist?', 'The online converter handles one video at a time. For whole playlists and channels, use the <a href="/download">EZDL desktop app</a>.'],
  ['Why did my video fail?', 'Private, age-restricted and members-only videos can’t be converted, and neither can live streams while they’re live. Check that the video plays in a private browser window, then try again.'],
  ['Is it safe to use?', 'Yes. There is nothing to install and no account to create, and we never ask for personal details. The file downloads straight to your device like any other download.'],
  ['Can I use it without installing an app?', 'Yes. Everything happens in your browser. Just open this page on your phone or computer, paste a link and download.'],
  ['What can I download?', 'Please only download videos you own or have permission to use. See our <a href="terms.html">Terms of Service</a>.'],
];

const pages = [
  {
    file: 'youtube-to-mp3.html',
    path: '/youtube-to-mp3',
    format: 'mp3',
    title: 'YouTube to MP3 Converter: Free, 320 kbps | EZDL',
    description: 'Convert YouTube videos to MP3 for free, in up to 320 kbps quality. Paste a link, pick a bitrate, download. No sign-up, no software.',
    eyebrow: 'Free online tool',
    h1: 'YouTube to <em>MP3 Converter</em>',
    sub: 'Paste a YouTube link and get an MP3 in up to 320 kbps. Free, no sign-up, nothing to install.',
    options: [[320, '320 kbps', true], [256, '256 kbps'], [192, '192 kbps'], [128, '128 kbps'], [64, '64 kbps']],
    note: 'Works with videos, Shorts and music &middot; free &middot; no sign-up',
    step2: 'Paste it into the box above and pick a bitrate from the menu. 320 kbps is the best quality, 128 kbps makes smaller files.',
    step3: 'Press Convert, then Download when your MP3 is ready, usually within a few seconds.',
    faqHead: 'YouTube to MP3, answered',
    faq: [
      ...common('MP3').slice(0, 2),
      ['What MP3 quality can I get?', 'Choose 64, 128, 192, 256 or 320 kbps. 320 kbps is the highest quality MP3 there is. The result can’t be better than the audio on YouTube itself.'],
      ['How long does it take?', 'Most songs are ready in a few seconds. Long videos take longer the first time, so keep the page open until the Download button appears.'],
      ['Where do my MP3 files go?', 'On iPhone, open the Files app and look in Downloads. On Android, they&rsquo;re in the Downloads folder (and most music players pick them up). On a computer, check your Downloads folder.'],
      ['Can I download YouTube Music songs as MP3?', 'Yes. Copy the song link from YouTube Music (music.youtube.com) and paste it in the same way as a normal YouTube link.'],
      ['Can I get M4A, WAV or FLAC instead of MP3?', 'The online converter makes MP3, which plays everywhere. For other audio formats, the <a href="/download">EZDL desktop app</a> can save or convert to M4A, WAV, FLAC, OPUS and more.'],
      ['Can I convert only part of a video?', 'The online converter always takes the whole video. To cut out just one section, use the Clip tool in the <a href="/download">EZDL desktop app</a>.'],
      ...common('MP3').slice(2),
    ],
    article: 'article-mp3.html',
  },
  {
    file: 'index.html',
    path: '/',
    format: 'mp4',
    title: 'YouTube to MP4: Free YouTube Video Downloader | EZDL',
    description: 'Download YouTube videos as MP4 for free, from 360p up to 4K. Paste a link, pick a quality, download. No sign-up, no software.',
    eyebrow: 'Free online tool',
    h1: 'YouTube to <em>MP4</em>',
    sub: 'Save any YouTube video as an MP4, from 360p up to 4K. Free, no sign-up, nothing to install.',
    options: [[2160, '4K'], [1440, '1440p'], [1080, '1080p', true], [720, '720p'], [480, '480p'], [360, '360p']],
    note: 'Works with videos and Shorts &middot; free &middot; no sign-up',
    step2: 'Paste it into the box above and pick a quality from the menu. 1080p is a good default; 4K needs a video uploaded in 4K.',
    step3: 'Press Convert, then Download when your MP4 is ready. Longer and higher quality videos take a little longer.',
    faqHead: 'YouTube to MP4, answered',
    faq: [
      ...common('MP4').slice(0, 2),
      ['What quality can I download?', 'Anything from 360p to 4K (2160p), as long as the video was uploaded in that quality. 1080p works for almost every video.'],
      ['How long does it take?', 'Short videos are ready in seconds. Long or 4K videos take longer the first time, so keep the page open until the Download button appears.'],
      ['Where are downloaded videos saved?', 'On iPhone, in the Files app under Downloads (open the video and tap Share &gt; Save Video to move it to Photos). On Android, in the Downloads folder, which also shows in your Gallery. On a computer, in your Downloads folder.'],
      ['Does the MP4 include sound?', 'Yes. You get one normal MP4 file with the video and its audio together, ready to play anywhere.'],
      ['Can I download a YouTube video in 4K?', 'Yes, if it was uploaded in 4K. Pick 4K in the quality options. 4K files are large, so make sure you have space on your device.'],
      ['Can I download only part of a video, or its subtitles?', 'The online downloader saves the whole video. The <a href="/download">EZDL desktop app</a> can clip a section, save subtitles or compress the file.'],
      ...common('MP4').slice(2),
    ],
    article: 'article-mp4.html',
  },
];

for (const p of pages) {
  fs.writeFileSync(path.join(dir, p.file), page(p));
  console.log('wrote', p.file);
}
