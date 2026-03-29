const fs = require('fs/promises');
const path = require('path');
const { Router } = require('express');

const router = Router();

const LOGS_DIR = path.resolve(__dirname, '../../../logs');
const MAX_BYTES = 5 * 1024 * 1024;

function safeLogPath(name) {
  const base = path.basename(name);
  if (!base || base !== name || base.includes('..')) {
    return null;
  }
  const resolved = path.resolve(LOGS_DIR, base);
  if (!resolved.startsWith(LOGS_DIR + path.sep) && resolved !== LOGS_DIR) {
    return null;
  }
  return resolved;
}

function tailLines(text, lineCount) {
  if (!lineCount || lineCount <= 0) return text;
  const lines = text.split(/\n/);
  if (lines.length <= lineCount) return text;
  return lines.slice(-lineCount).join('\n');
}

router.get('/', async (req, res) => {
  try {
    const entries = await fs.readdir(LOGS_DIR, { withFileTypes: true });
    const files = [];
    for (const ent of entries) {
      if (!ent.isFile()) continue;
      const full = path.join(LOGS_DIR, ent.name);
      const st = await fs.stat(full);
      files.push({ name: ent.name, size: st.size });
    }
    files.sort((a, b) => a.name.localeCompare(b.name));
    res.json({ files });
  } catch (e) {
    res.status(500).json({ error: '无法读取日志目录', detail: String(e.message) });
  }
});

router.get('/:name', async (req, res) => {
  const filePath = safeLogPath(req.params.name);
  if (!filePath) {
    return res.status(400).json({ error: '无效的日志文件名' });
  }

  const tail = req.query.tail != null ? parseInt(String(req.query.tail), 10) : 0;

  try {
    const st = await fs.stat(filePath);
    if (!st.isFile()) {
      return res.status(404).json({ error: '不是文件' });
    }
    if (st.size > MAX_BYTES) {
      return res.status(413).json({
        error: '文件过大',
        maxBytes: MAX_BYTES,
        size: st.size,
      });
    }
    let content = await fs.readFile(filePath, 'utf8');
    content = tailLines(content, Number.isFinite(tail) ? tail : 0);
    res.json({
      name: path.basename(filePath),
      size: st.size,
      content,
      truncatedLines: Number.isFinite(tail) && tail > 0,
    });
  } catch (e) {
    if (e.code === 'ENOENT') {
      return res.status(404).json({ error: '文件不存在' });
    }
    res.status(500).json({ error: '读取失败', detail: String(e.message) });
  }
});

module.exports = router;
