// Vody 방문·클릭 통계 (Google 애널리틱스 4 이벤트)
// GA4 보고서 > 참여도 > 이벤트 에서 아래 이름으로 확인할 수 있어요.
//   beta_form_open   : 베타 신청 구글 폼을 연 사람 (가장 중요한 전환)
//   cta_beta_click   : 화면 상단·중간의 "베타 신청" 버튼 클릭 (설문 칸으로 이동)
//   plan_select      : 요금제 카드에서 무료/프로 버튼 클릭
//   survey_view      : 설문 칸까지 스크롤해서 본 사람
//   survey_start     : 설문 칸 안을 눌러 설문을 시작한 사람
//   survey_newtab    : "설문이 안 보이면 새 창에서 열기" 클릭
(function () {
  var BETA_FORM_ID = '1FAIpQLSfiRS69x2KcjyauuxC23hRLKqxTfFPQiWEg1k-wreTK9ICJxA';
  var sent = {};

  function track(name, params, once) {
    if (once && sent[name]) return;
    sent[name] = true;
    if (typeof window.gtag === 'function') {
      window.gtag('event', name, params || {});
    }
  }

  // 버튼·링크 클릭
  document.addEventListener(
    'click',
    function (e) {
      var el = e.target.closest ? e.target.closest('a,button') : null;
      if (!el) return;
      var text = (el.textContent || '').trim();
      var href = el.getAttribute('href') || '';

      if (href.indexOf(BETA_FORM_ID) !== -1) {
        track('beta_form_open', { button_text: text });
      } else if (text.indexOf('새 창에서 열기') !== -1) {
        track('survey_newtab', { button_text: text });
      } else if (text === '무료로 시작하기' || text === '프로 베타 신청하기') {
        // 요금제 버튼은 베타 신청 폼을 새 창으로 열어요
        track('plan_select', { plan: text === '무료로 시작하기' ? 'free' : 'pro' });
        track('beta_form_open', { button_text: text });
      } else if (text.indexOf('베타') !== -1) {
        track('cta_beta_click', { button_text: text });
      }
    },
    true
  );

  // 설문 칸 안을 누르면(iframe으로 포커스 이동) = 설문 시작
  window.addEventListener('blur', function () {
    setTimeout(function () {
      var a = document.activeElement;
      if (a && a.tagName === 'IFRAME' && a.classList.contains('gform')) {
        track('survey_start', {}, true);
      }
    }, 0);
  });

  // 설문 칸이 화면에 보임
  var watch = setInterval(function () {
    var box = document.getElementById('survey');
    if (!box || !('IntersectionObserver' in window)) return;
    clearInterval(watch);
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            track('survey_view', {}, true);
            io.disconnect();
          }
        });
      },
      { threshold: 0.3 }
    );
    io.observe(box);
  }, 500);
})();
