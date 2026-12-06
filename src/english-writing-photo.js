/* Keep the original file on the device. The preview and the optional model
   request use the same, newly drawn image of the page. */
(() => {
  'use strict';
  const maxBytes = 1024 * 1024;
  const formats = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'image/avif'];
  async function prepare(file) {
    if (!file || (file.type ? !formats.includes(file.type.toLowerCase()) : !/\.(jpe?g|png|webp|heic|heif|avif)$/i.test(file.name))) {
      throw Error('Choose a photo of your page, such as a JPEG or PNG.');
    }
    if (!file.size || file.size > 24 * maxBytes) throw Error('Choose a smaller photo, or take a closer picture of just the writing.');
    const original = URL.createObjectURL(file);
    const img = new Image();
    try {
      img.src = original;
      try { await img.decode(); } catch { throw Error('This photo could not be opened. Try a JPEG or PNG.'); }
      const canvas = document.createElement('canvas');
      for (const limit of [1600, 1280, 960, 720]) {
        const scale = Math.min(1, limit / Math.max(img.naturalWidth, img.naturalHeight));
        canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
        const context = canvas.getContext('2d');
        if (!context) throw Error('This browser could not prepare a photo. You can type your work instead.');
        context.fillStyle = 'white';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(img, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', .84));
        if (blob?.size > 0 && blob.size <= maxBytes && ['image/png','image/webp'].includes(blob.type)) return blob;
      }
      throw Error('Try a closer picture of just the writing.');
    } finally { URL.revokeObjectURL(original); }
  }
  function payload(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({mime:blob.type, data:reader.result.split(',')[1]});
      reader.onerror = () => reject(Error('Choose the photo again.'));
      reader.readAsDataURL(blob);
    });
  }
  window.EnglishWritingPhoto = Object.freeze({prepare, payload});
})();
