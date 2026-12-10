/* YouFinder characters, shared by the YouFinder space (finder.html) and each character's file (masterclass.html).
   Placeholders until the client sends the real people (with written consent for every photo).
   When the real list arrives, fill it here once: name, one line, photo, story and masterclass for each world. */
(function () {
  var ORDER = ['H', 'F', 'O', 'S', 'C'];
  var COUNT = { H: 4, F: 3, O: 3, S: 4, C: 0 };
  var AR = 'أبجدهوزحطيكلمنسعفصقرشت', EN = 'ABCDEFGHIJKLMNOPQRSTUVW';
  window.YF = {
    ORDER: ORDER,
    COUNT: COUNT,
    /* T.name / T.line: the placeholder texts in the page's language */
    people: function (en, T) {
      var n0 = 0, P = {};
      ORDER.forEach(function (k) {
        P[k] = [];
        for (var i = 0; i < COUNT[k]; i++) {
          P[k].push({ k: k, i: i, ini: (en ? EN : AR)[n0++], name: T.name, line: T.line, photo: null,
            href: 'masterclass.html?w=' + k + '&i=' + i + (en ? '&lang=en' : '') });
        }
      });
      return P;
    }
  };
})();
