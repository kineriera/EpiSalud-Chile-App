if ('serviceWorker' in navigator && window.isSecureContext) {
  const worker = new URL('sw.js', document.currentScript.src);
  navigator.serviceWorker.register(worker, {updateViaCache:'none'}).then(registration => {
    let shown = false;
    function showUpdate() {
      if (shown || !registration.waiting || !navigator.serviceWorker.controller) return;
      shown = true;
      const notice = document.createElement('aside');
      notice.className = 'pwa-update';
      const label = document.createElement('div');
      label.setAttribute('role', 'status');
      const title = document.createElement('strong');
      title.textContent = 'Nueva versión de la aplicación disponible';
      const message = document.createElement('div');
      message.textContent = 'Para aplicarla, cierra todas las pestañas o ventanas de EpiSalud Chile y vuelve a abrir la aplicación.';
      label.append(title, message);
      const dismiss = document.createElement('button');
      dismiss.type = 'button';
      dismiss.textContent = 'Cerrar aviso';
      dismiss.onclick = () => notice.remove();
      notice.append(label, dismiss);
      document.body.append(notice);
    }
    const watchInstallation = () => registration.installing?.addEventListener('statechange', showUpdate);
    registration.addEventListener('updatefound', watchInstallation);
    watchInstallation();
    showUpdate();
    let lastCheck = 0;
    function check() {
      if (!navigator.onLine || document.hidden || Date.now() - lastCheck < 60000) return;
      lastCheck = Date.now();
      void registration.update().catch(() => {});
    }
    window.addEventListener('online', check);
    document.addEventListener('visibilitychange', check);
  }).catch(error => {
    console.warn('No se pudo preparar la consulta sin conexión.', error);
  });
}
