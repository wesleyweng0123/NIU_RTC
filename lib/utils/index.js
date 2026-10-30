export const utils = {
  date: {
    format: (date) => new Date(date).toLocaleDateString('zh-TW'),
    isToday: (date) => new Date(date).toDateString() === new Date().toDateString(),
    formatDateTime: (date) => new Date(date).toLocaleString('zh-TW'),
    isFuture: (date) => new Date(date) > new Date(),
    isPast: (date) => new Date(date) < new Date()
  },
  text: {
    truncate: (text, length) => text.length > length ? text.substring(0, length) + '...' : text,
    stripHtml: (html) => {
      const temp = document.createElement('div');
      temp.innerHTML = html;
      return temp.textContent || temp.innerText || '';
    },
    capitalize: (text) => text.charAt(0).toUpperCase() + text.slice(1),
    slugify: (text) => text
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
  },
  validation: {
    isEmail: (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    isPhone: (phone) => /^09\d{8}$/.test(phone),
    isUrl: (url) => {
      try {
        new URL(url);
        return true;
      } catch {
        return false;
      }
    }
  },
  file: {
    getExtension: (filename) => filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2),
    isImage: (filename) => {
      const ext = filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2).toLowerCase();
      return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
    },
    formatSize: (bytes) => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
  }
}; 