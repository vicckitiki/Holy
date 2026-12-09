S.load(); applySettings();
loadContent().then(() => { route(); R.start(); }).catch(err => { console.error(err); view().innerHTML = '<div class="empty"><h3>Não foi possível carregar o conteúdo.</h3><p>Verifique a conexão e recarregue a página.</p></div>'; });
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  navigator.serviceWorker.addEventListener("message", e => { if (e.data && e.data.route) location.hash = e.data.route; });
}
window.addEventListener("pagehide", () => S.flush());
