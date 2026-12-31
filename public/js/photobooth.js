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
  const countdownEl = backdrop.querySelector('.pb-countdown');
  const snapBtn = backdrop.querySelector('[data-pb-snap]');
  const retakeBtn = backdrop.querySelector('[data-pb-retake]');
  const downloadBtn = backdrop.querySelector('[data-pb-download]');

  const video = document.createElement('video');
  video.autoplay = true;
  video.playsInline = true;

  let stream = null;
  let rafId = null;
  let activeFilter = 'normal';
  let frozen = false;
  let sampleImg = null;

  const drawSample = () => {
    if (!sampleImg || !sampleImg.complete) return;
    canvas.width = sampleImg.naturalWidth || 640;
    canvas.height = sampleImg.naturalHeight || 480;
    ctx.save();
    ctx.filter = FILTERS[activeFilter] || 'none';
    ctx.drawImage(sampleImg, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  };

  const drawFrame = () => {
    if (!stream || frozen) return;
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
    frozen = false;
    if (retakeBtn) retakeBtn.style.display = 'none';
    if (downloadBtn) downloadBtn.style.display = 'none';
    if (snapBtn) snapBtn.style.display = 'inline-flex';
    statusEl.textContent = 'Requesting camera…';
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      video.srcObject = stream;
      statusEl.textContent = 'Live';
      drawFrame();
    } catch {
      statusEl.textContent = 'Sample preview (camera off)';
      if (!sampleImg) {
        sampleImg = new Image();
        sampleImg.onload = drawSample;
        sampleImg.src = '/assets/projects/gosats-shopping-ai.jpg';
      } else {
        drawSample();
      }
      if (downloadBtn) downloadBtn.style.display = 'inline-flex';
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
      if (!stream && sampleImg) drawSample();
    });
  });

  // 3-second countdown before capture
  snapBtn?.addEventListener('click', () => {
    if (!stream || frozen) return;
    let count = 3;
    snapBtn.disabled = true;
    if (countdownEl) {
      countdownEl.style.display = 'flex';
      countdownEl.textContent = String(count);
    }
    const timer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        if (countdownEl) countdownEl.textContent = String(count);
      } else {
        clearInterval(timer);
        if (countdownEl) countdownEl.style.display = 'none';
        frozen = true;
        if (rafId) cancelAnimationFrame(rafId);
        statusEl.textContent = 'Captured';
        snapBtn.disabled = false;
        snapBtn.style.display = 'none';
        if (retakeBtn) retakeBtn.style.display = 'inline-flex';
        if (downloadBtn) downloadBtn.style.display = 'inline-flex';
      }
    }, 1000);
  });

  retakeBtn?.addEventListener('click', () => {
    frozen = false;
    statusEl.textContent = 'Live';
    retakeBtn.style.display = 'none';
    downloadBtn.style.display = 'none';
    snapBtn.style.display = 'inline-flex';
    drawFrame();
  });

  downloadBtn?.addEventListener('click', () => {
    const a = document.createElement('a');
    a.download = `harsh-photobooth-${Date.now()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  });
}
