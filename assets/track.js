// Fitza 방문·클릭 통계 (GoatCounter 이벤트)
(function () {
  var sent = {};
  function count(path, title, once) {
    if (once && sent[path]) return;
    sent[path] = true;
    var go = function () {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: path, title: title, event: true });
        return true;
      }
      return false;
    };
    if (!go()) {
      var tries = 0;
      var t = setInterval(function () {
        if (go() || ++tries > 20) clearInterval(t);
      }, 500);
    }
  }

  // 버튼·링크 클릭
  document.addEventListener(
    'click',
    function (e) {
      var el = e.target.closest ? e.target.closest('a,button') : null;
      if (!el) return;
      var text = (el.textContent || '').trim();
      if (text.indexOf('새 창에서 열기') !== -1) count('click-survey-newtab', '설문 새 창 열기 클릭');
      else if (text.indexOf('베타') !== -1) count('click-beta', '베타 신청 버튼 클릭');
    },
    true
  );

  // 설문 칸 안을 누르면(iframe으로 포커스 이동) = 설문 시작
  window.addEventListener('blur', function () {
    setTimeout(function () {
      var a = document.activeElement;
      if (a && a.tagName === 'IFRAME' && a.classList.contains('gform')) {
        count('survey-start', '설문 시작 (폼 안 클릭)', true);
      }
    }, 0);
  });

  // 설문 칸이 화면에 보임
  var watch = setInterval(function () {
    var box = document.getElementById('survey');
    if (!box || !('IntersectionObserver' in window)) return;
    clearInterval(watch);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          count('survey-view', '설문 칸까지 스크롤', true);
          io.disconnect();
        }
      });
    }, { threshold: 0.3 });
    io.observe(box);
  }, 500);
})();
