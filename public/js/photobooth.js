const FILTERS = {
  normal: 'none',
  noir: 'grayscale(100%) contrast(140%)',
  sepia: 'sepia(90%) contrast(110%)',
  thermal: 'hue-rotate(190deg) saturate(280%) contrast(130%)',
  vivid: 'saturate(200%) contrast(115%)',
};

export function initPhotoBooth() {
  const trigger = document.querySelector('[data-tile="photobooth"]');
  const backdrop = document.querySelector('.pb-modal-backdrop');
  if (!trigger || !backdrop) return;

  const canvas = backdrop.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const statusEl = backdrop.querySelector('.pb-status');
  const video = document.createElement('video');
  video.autoplay = true;
  video.playsInline = true;

  let stream = null;
  let rafId = null;
  let activeFilter = 'normal';

  const drawFrame = () => {
    if (!stream) return;
    if (video.readyState >= 2) {
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      ctx.save();
      ctx.filter = FILTERS[activeFilter] || 'none';
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
    rafId = requestAnimationFrame(drawFrame);
  };

  const openModal = async () => {
    backdrop.classList.add('open');
    statusEl.textContent = 'Requesting camera…';
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      video.srcObject = stream;
      statusEl.textContent = 'Live';
      drawFrame();
    } catch {
      statusEl.textContent = 'Camera unavailable or permission denied.';
    }
  };

  const closeModal = () => {
    backdrop.classList.remove('open');
    if (rafId) cancelAnimationFrame(rafId);
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      stream = null;
    }
  };

  trigger.addEventListener('click', openModal);
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeModal();
  });
  backdrop.querySelector('[data-pb-close]')?.addEventListener('click', closeModal);

  backdrop.querySelectorAll('[data-pb-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.dataset.pbFilter;
      backdrop.querySelectorAll('[data-pb-filter]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  backdrop.querySelector('[data-pb-snap]')?.addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = `photobooth-${Date.now()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  });
}
