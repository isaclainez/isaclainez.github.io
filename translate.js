/* =========================================================
   English / Spanish with Google Translate
   ---------------------------------------------------------
   The menu in the navigation switches the language.
   Google's script is loaded only when someone picks Spanish.

   Two ways to control the translation:
   1. data-es="..." in the HTML sets the exact Spanish for a word
      Google gets wrong, for example <span data-es="Charla">Talk</span>.
   2. KEEP lists the parts that are never translated:
      names, software, and titles of talks and posters.
   ========================================================= */

(function () {
  var STORAGE_KEY = 'site-lang';
  var KEEP = '.brand, .hero h1, .tools, .pub-title, .pub-authors, .poster-title, .count, .email';
  var menu = document.querySelector('[data-lang-select]');
  if (!menu) return;

  function saved() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function save(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
  }

  // Google could not be reached: stay in English and say so
  function failed() {
    save('en');
    menu.value = 'en';
    showToast('Translation is not available right now. Please try again later.');
  }

  function prepareWords() {
    document.querySelectorAll(KEEP).forEach(function (el) { el.classList.add('notranslate'); });
    document.querySelectorAll('[data-es]').forEach(function (el) {
      el.textContent = el.getAttribute('data-es');
      el.classList.add('notranslate');
    });
  }

  // tell visitors that this text was translated by a machine
  function addNote() {
    var note = document.createElement('p');
    note.className = 'translate-note notranslate';
    note.lang = 'es';
    note.textContent = 'Traducción automática de Google.';
    (document.querySelector('.footer-inner') || document.querySelector('.footer')).appendChild(note);
  }

  // Google adds a hidden language menu; choose Spanish in it
  function chooseSpanish(tries) {
    var google = document.querySelector('.goog-te-combo');
    if (google && google.options.length > 1) {
      google.value = 'es';
      google.dispatchEvent(new Event('change'));
      addNote();
    } else if (tries > 0) {
      setTimeout(function () { chooseSpanish(tries - 1); }, 100);
    } else {
      failed();
    }
  }

  function startSpanish() {
    var box = document.createElement('div');
    box.id = 'google-translate';
    document.body.appendChild(box);

    // Google calls this when its script is ready
    window.googleTranslateReady = function () {
      prepareWords();
      new google.translate.TranslateElement({ pageLanguage: 'en', includedLanguages: 'es', autoDisplay: false }, 'google-translate');
      chooseSpanish(80);
    };

    var script = document.createElement('script');
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateReady';
    script.onerror = failed;
    document.head.appendChild(script);
  }

  menu.addEventListener('change', function () {
    save(menu.value);
    if (menu.value === 'es') startSpanish();
    else location.reload();   // back to the original English
  });

  // remember the choice between pages and visits
  menu.value = saved() === 'es' ? 'es' : 'en';
  if (menu.value === 'es') startSpanish();
})();
