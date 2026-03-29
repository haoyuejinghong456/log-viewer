async function loadHealth() {
  const statusEl = document.getElementById('status');
  const resultEl = document.getElementById('result');

  try {
    const res = await fetch('/api/health', { cache: 'no-store' });
    const data = await res.json();
    statusEl.textContent = data.status === 'ok' ? '正常' : '异常';
    resultEl.textContent = JSON.stringify(data, null, 2);
  } catch (e) {
    statusEl.textContent = '失败';
    resultEl.textContent = String(e);
  }
}

async function loadLogList() {
  const select = document.getElementById('log-select');
  const meta = document.getElementById('log-meta');
  const pre = document.getElementById('log-content');

  try {
    const res = await fetch('/api/logs', { cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || res.statusText);
    }
    select.innerHTML = '';
    const files = data.files || [];
    if (files.length === 0) {
      select.disabled = true;
      const opt = document.createElement('option');
      opt.value = '';
      opt.textContent = '（无日志文件）';
      select.appendChild(opt);
      meta.textContent = '';
      pre.textContent = 'logs 目录下没有可用文件。';
      return;
    }
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = '— 请选择 —';
    select.appendChild(placeholder);
    for (const f of files) {
      const opt = document.createElement('option');
      opt.value = f.name;
      opt.textContent = `${f.name} (${formatBytes(f.size)})`;
      select.appendChild(opt);
    }
    select.disabled = false;
    meta.textContent = `${files.length} 个文件`;
  } catch (e) {
    select.disabled = true;
    select.innerHTML = '';
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = '加载失败';
    select.appendChild(opt);
    meta.textContent = '';
    pre.textContent = `无法加载日志列表：${e}`;
  }
}

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

async function loadLogContent(name) {
  const pre = document.getElementById('log-content');
  const meta = document.getElementById('log-meta');

  if (!name) {
    pre.textContent = '请选择上方日志文件。';
    return;
  }

  pre.textContent = '读取中…';
  try {
    const res = await fetch(`/api/logs/${encodeURIComponent(name)}`, {
      cache: 'no-store',
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || res.statusText);
    }
    pre.textContent = data.content || '';
    const sizeHint = data.size != null ? ` · ${formatBytes(data.size)}` : '';
    meta.textContent = `${name}${sizeHint}`;
  } catch (e) {
    pre.textContent = `读取失败：${e}`;
  }
}

function initLogViewer() {
  const select = document.getElementById('log-select');
  select.addEventListener('change', () => {
    loadLogContent(select.value);
  });
}

loadHealth();
loadLogList();
initLogViewer();

