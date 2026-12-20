// Dựng video sơ bộ: quay các trang mô phỏng bằng Playwright, chèn chữ/cảnh báo từ narration.html.
// Dùng: node tools/make_video.js <thư-mục-ra> [SCALE]   (SCALE<1 để chạy thử nhanh)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.resolve(process.argv[2] || '/tmp/video-out');
const SCALE = parseFloat(process.argv[3] || '1');
const SHOTS = process.env.SHOTS === '1';
fs.mkdirSync(OUT, { recursive: true });

// Lấy mảng S từ narration.html (một nguồn duy nhất cho lời dẫn)
const nar = fs.readFileSync(path.join(ROOT, 'narration.html'), 'utf8');
const S = new Function(nar.match(/const S=(\[[\s\S]*?\n\]);\nconst \$=/)[1].replace(/^/, 'return ') )();
if (process.env.DURS) process.env.DURS.split(',').forEach((x, i) => { S[i].d = +x; });

const OVERLAY_CSS = `
.ov-tag{position:fixed;top:16px;left:22px;background:#2f6b4f;color:#fff;font:700 20px Inter,sans-serif;padding:8px 18px;border-radius:999px;z-index:99}
.ov-cap{position:fixed;left:0;right:0;bottom:0;background:rgba(20,40,30,.9);color:#fff;font:600 25px/1.3 Inter,sans-serif;padding:16px 40px;text-align:center;z-index:99}
.ov-warn{position:fixed;top:8px;left:470px;right:22px;background:#b4472b;color:#fff;font:600 15px/1.3 Inter,sans-serif;padding:7px 14px;border-radius:10px;z-index:99}
.ov-fade{position:fixed;inset:0;background:#000;z-index:100;pointer-events:none;opacity:1;transition:opacity .6s}
body{overflow:hidden}`;

const FIG_CSS = `
.fig{position:fixed!important;left:30px;right:30px;top:70px;bottom:78px;margin:0!important;display:grid!important;grid-template-columns:1fr 310px;grid-template-rows:auto 1fr;gap:8px;padding:10px!important;align-items:start;overflow:hidden}
.fig svg{grid-row:1/3;grid-column:1;width:100%!important;height:520px!important;max-height:none}
.fig .ctl{grid-column:2;grid-row:1;flex-direction:column;align-items:stretch;gap:6px;padding:0}
.fig .ctl label{min-width:0;font-size:.92rem;flex:none}
.fig .readout{grid-column:2;grid-row:2;grid-template-columns:1fr!important;align-content:start}
.fig .readout{gap:6px;padding:0}.fig .readout div{font-size:.82rem;padding:5px 9px}
.fig .readout b{font-size:1.02rem}
.fig figcaption{display:none}`;

// Mỗi cảnh: trang, và cách điều khiển thanh trượt theo tiến độ p (0..1)
const DRIVE = {
  3: { page: 'stove.html', run: p => slide('t', 0, 100, p) },
  4: { page: 'incinerator.html', run: p => { slide('T', 620, 900, Math.min(1, p * 1.6)); } },
  5: { page: 'biochar.html', run: p => slide('t', 0, 100, p) },
  6: { page: 'pyrolysis.html', run: p => slide('T', 25, 480, Math.min(1, p * 1.2)) },
  7: { page: 'chili.html', run: p => slide('V', 0, 150, Math.min(1, p * 1.2)) },
};

const INJECT_HELPERS = `
window.slide=function(id,a,b,p){const e=document.getElementById(id);if(!e)return;e.value=Math.round(a+(b-a)*p);e.dispatchEvent(new Event('input',{bubbles:true}))};
window.setOv=function(tag,cap,warn){
  const st=document.createElement('style');st.textContent=${JSON.stringify(OVERLAY_CSS)};document.head.appendChild(st);
  const d=document.createElement('div');d.className='ov';
  d.innerHTML='<div class="ov-tag"></div><div class="ov-cap"></div>'+(warn?'<div class="ov-warn"></div>':'')+'<div class="ov-fade" id="ovf"></div>';
  document.body.appendChild(d);d.querySelector('.ov-tag').textContent=tag;d.querySelector('.ov-cap').textContent=cap;
  if(warn)d.querySelector('.ov-warn').textContent='⚠ '+warn;
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.getElementById('ovf').style.opacity=0));};
window.fadeOut=()=>{document.getElementById('ovf').style.opacity=1};
`;

function cardHTML(inner) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
  body{margin:0;height:100vh;background:linear-gradient(135deg,#1d3d2e,#2f6b4f);color:#fff;font-family:Inter,sans-serif;display:flex;align-items:center;justify-content:center;text-align:center}
  h1{font-size:60px;margin:0 0 20px;line-height:1.15} .it{font-size:34px;opacity:0;transform:translateY(12px);transition:all .6s;margin:8px 0} .it.on{opacity:1;transform:none}
  .big{font-size:42px;font-weight:700;margin-top:26px;color:#ffd9a0}
  </style></head><body><div style="max-width:1000px;padding:0 40px">${inner}</div></body></html>`;
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: OUT, size: { width: 1280, height: 720 } } });
  const page = await ctx.newPage();
  const t0 = Date.now();
  const marks = [];
  for (let i = 0; i < S.length; i++) {
    const s = S[i], n = i + 1, dur = s.d * 1000 * SCALE;
    marks.push({ n, start: (Date.now() - t0) / 1000 });
    const tag = `Cảnh ${n} · ${s.title}`;
    if (n === 1 || n === 9) {
      const inner = n === 1
        ? `<h1>Phế phẩm không phải rác</h1><div class="it">Trấu · Rơm · Vỏ cà phê · Lõi ngô</div><div class="it">Rác sinh hoạt mỗi ngày</div><div class="it">Đốt ngoài trời: khói bụi, hại phổi</div><div class="big it">Thử cho chúng quay vòng, khép kín</div>`
        : `<h1>Bắt đầu từ cái bếp và đống than</h1><div class="it">Mô hình còn đang thử nghiệm: số liệu cần đo lại trên thiết bị thật</div><div class="it">Tài liệu, hình mô phỏng và bảng chi phí: xem link trong phần mô tả</div><div class="big it">Cảm ơn anh chị đã xem</div>`;
      await page.setContent(cardHTML(inner));
      await page.evaluate(INJECT_HELPERS); await page.evaluate(() => { });
      await page.evaluate(([t, c, w]) => setOv(t, c, w), [tag, s.cap, s.warn]);
      const items = await page.$$('.it');
      const step = dur / (items.length + 1);
      for (const it of items) { await sleep(step); await it.evaluate(e => e.classList.add('on')); }
      await sleep(Math.max(0, dur - step * items.length - 600));
      if (SHOTS) await page.screenshot({ path: path.join(OUT, `s${n}.png`) });
    } else if (n === 2) {
      await page.goto('file://' + path.join(ROOT, 'index.html'));
      await page.evaluate(INJECT_HELPERS);
      await page.evaluate(() => {
        const flow = document.querySelector('.flow'); document.body.appendChild(flow);
        [...document.body.children].forEach(c => { if (c !== flow && c.tagName !== 'SCRIPT') c.style.display = 'none'; });
        flow.style.cssText = 'position:fixed;left:50px;right:50px;top:110px;bottom:130px;display:grid;grid-template-columns:repeat(3,1fr);gap:22px;align-content:center';
        flow.querySelectorAll('.node').forEach(nd => { nd.style.cssText = 'font-size:22px;padding:22px;opacity:.25;transition:opacity .5s;border-radius:16px'; nd.querySelector('b').style.fontSize = '28px'; });
      });
      await page.evaluate(([t, c, w]) => setOv(t, c, w), [tag, s.cap, s.warn]);
      const nodes = await page.$$('.flow .node');
      const step = dur / (nodes.length + 1);
      for (const nd of nodes) { await sleep(step); await nd.evaluate(e => e.style.opacity = 1); }
      await sleep(Math.max(0, dur - step * nodes.length - 600));
      if (SHOTS) await page.screenshot({ path: path.join(OUT, `s${n}.png`) });
    } else if (n === 8) {
      await page.goto('file://' + path.join(ROOT, 'costs.html'));
      await page.evaluate(INJECT_HELPERS);
      await page.evaluate(() => {
        const t = document.getElementById('sumT').cloneNode(true);
        [...document.body.children].forEach(c => { if (c.tagName !== 'SCRIPT') c.style.display = 'none'; });
        const box = document.createElement('div');
        box.style.cssText = 'position:fixed;left:40px;right:40px;top:80px;zoom:1.05;background:#fffdf8;padding:14px;border-radius:12px';
        const h = document.createElement('div'); h.style.cssText = 'font:700 22px Inter;margin-bottom:8px;color:#2f6b4f'; h.textContent = 'Dự toán từng thiết bị (ước tính, đã gồm 15% dự phòng)';
        box.append(h, t); document.body.appendChild(box);
        t.querySelectorAll('tbody tr').forEach(r => { r.style.opacity = .25; r.style.transition = 'opacity .5s'; });
      });
      await page.evaluate(([t, c, w]) => setOv(t, c, w), [tag, s.cap, s.warn]);
      const rows = await page.$$('tbody tr');
      const step = dur / (rows.length + 1);
      for (const r of rows) { await sleep(step); await r.evaluate(e => e.style.opacity = 1); }
      await sleep(Math.max(0, dur - step * rows.length - 600));
      if (SHOTS) await page.screenshot({ path: path.join(OUT, `s${n}.png`) });
    } else {
      const D = DRIVE[n];
      await page.goto('file://' + path.join(ROOT, D.page));
      await page.evaluate(INJECT_HELPERS);
      await page.addStyleTag({ content: FIG_CSS });
      await page.evaluate(() => {
        const fig = document.querySelector('.fig'); document.body.appendChild(fig);
        [...document.body.children].forEach(c => { if (c !== fig && c.tagName !== 'SCRIPT') c.style.display = 'none'; });
        fig.querySelector('figcaption')?.remove();
      });
      await page.evaluate(([t, c, w]) => setOv(t, c, w), [tag, s.cap, s.warn]);
      await page.evaluate(`window.__run=${D.run.toString()}`);
      const hold = Math.min(1500, dur * 0.1), run = dur - hold - 700;
      const start = Date.now();
      await sleep(hold);
      let shot = false;
      while (Date.now() - start - hold < run) {
        const p = Math.min(1, (Date.now() - start - hold) / run);
        await page.evaluate(p => window.__run(p), p);
        if (SHOTS && !shot && p > 0.85) { await page.screenshot({ path: path.join(OUT, `s${n}.png`) }); shot = true; }
        await sleep(120);
      }
      await page.evaluate(() => window.__run(1));
    }
    await page.evaluate(() => window.fadeOut && window.fadeOut()).catch(() => { });
    await sleep(600);
  }
  const total = (Date.now() - t0) / 1000;
  await ctx.close(); await browser.close();

  // SRT từ lời dẫn, chia theo câu theo tỉ lệ độ dài, theo thời gian kịch bản (không theo SCALE)
  const ts = x => { const h = Math.floor(x / 3600), m = Math.floor(x % 3600 / 60), s = Math.floor(x % 60), ms = Math.round((x % 1) * 1000); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')},${String(ms).padStart(3, '0')}`; };
  let srt = '', idx = 1, cur = 0;
  S.forEach(s => {
    const sents = s.say.replace(/\[ \]/g, '...').split(/(?<=[.!?])\s+/).filter(Boolean);
    const len = sents.reduce((a, b) => a + b.length, 0);
    let t = cur + 0.6; const avail = s.d - 1.2;
    sents.forEach(se => { const d = avail * se.length / len; srt += `${idx++}\n${ts(t)} --> ${ts(t + d)}\n${se}\n\n`; t += d; });
    cur += s.d;
  });
  fs.writeFileSync(path.join(OUT, 'loi-dan.srt'), srt);
  fs.writeFileSync(path.join(OUT, 'marks.json'), JSON.stringify({ total, marks }, null, 1));
  console.log('quay xong', total.toFixed(1), 's');
})();
