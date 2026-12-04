(function () {
  try {
    var params = new URLSearchParams(window.location.search);
    if (params.get('embed') === '1') document.documentElement.classList.add('react-embed');
  } catch (e) {}
})();
