import { lockBaseline, addon, calculate, restore, rupiah } from './quote.mjs';

const $ = id => document.getElementById(id);
const key = 'scopekit-v1';
const money = new Intl.NumberFormat('id-ID', { style:'currency', currency:'IDR', maximumFractionDigits:0 });
const format = n => money.format(n);
let baseline = null, additions = [], paid = 0;
const baseFields = ['project','work','revisions','exclusions','price'];
function error(id, message='') { $(id).textContent = message; $(id).hidden = !message; }
function node(tag, content, className) {
  const n = document.createElement(tag);
  if (content !== undefined) n.textContent = content;
  if (className) n.className = className;
  return n;
}
function stored() {
  if (!baseline) return;
  try {
    localStorage.setItem(key, JSON.stringify({version:1, baseline, additions, paid}));
    $('storage-status').textContent = 'Data penawaran tersimpan di peramban ini, bukan di server. Jangan masukkan data sensitif.';
  } catch {
    $('storage-status').textContent = 'Penyimpanan tidak tersedia. Cetak penawaran sebelum menutup halaman.';
  }
}
function lockUI() {
  if (!baseline) return;
  for (const field of baseFields) { $(field).value = baseline[field]; $(field).readOnly = true; }
  $('base-state').textContent = 'Terkunci'; $('base-state').classList.add('locked');
  $('lock').disabled = true; $('addon-fields').disabled = false;
  $('base-hint').textContent = 'Penawaran awal sudah dikunci. Pekerjaan baru dicatat secara terpisah di bagian berikutnya.';
  $('sample').textContent = baseline.project === 'Website Kedai Sora' ? 'Contoh proyek' : 'Penawaran proyek';
}
function listAddons() {
  $('addon-count').textContent = additions.length + ' tambahan';
  const children = additions.map(item => {
    const row = node('div', undefined, 'addon-item');
    const label = node('span');
    label.append(node('small', 'Di luar penawaran awal'), node('span', item.name));
    row.append(label, node('strong', format(item.price)));
    return row;
  });
  if (!children.length) children.push(node('p', baseline ? 'Belum ada pekerjaan tambahan.' : 'Kunci penawaran awal terlebih dahulu.', 'empty'));
  $('addon-list').replaceChildren(...children);
}
function getPaid() { return rupiah($('paid').value); }
function render() {
  let values;
  try {
    const draft = baseline ?? { price: rupiah($('price').value) };
    values = calculate(draft, additions, getPaid());
    error('paid-error');
  } catch(e) {
    error('paid-error', e.message);
    $('remaining').textContent = '—'; $('print').disabled = true;
    if (!baseline) { $('initial').textContent = '—'; $('total').textContent = '—'; } 
    return false;
  }
  $('initial').textContent = format(values.initial);
  $('extra').textContent = format(values.extra);
  $('total').textContent = format(values.total);
  $('remaining').textContent = format(values.remaining);
  $('print').disabled = !baseline;
  paid = values.paid;
  return true;
}
$('base-form').addEventListener('submit', e => {
  e.preventDefault();
  if (baseline) return;
  try {
    const candidate = lockBaseline(Object.fromEntries(baseFields.map(f=>[f,$(f).value])));
    try { calculate(candidate, [], getPaid()); }
    catch (err) {
      error('paid-error', err.message);
      error('base-error', 'Periksa uang muka di Ringkasan biaya.');
      $('paid').focus();
      return;
    }
    baseline = candidate;
    error('base-error');
    lockUI(); listAddons(); render(); stored();
    $('addon-name').focus();
  } catch (err) { error('base-error', err.message); }
});
$('addon-form').addEventListener('submit', e => {
  e.preventDefault();
  if (!baseline) return;
  try {
    if (additions.length >= 100) throw new Error('Maksimal 100 pekerjaan tambahan per penawaran.');
    const candidate = addon({name:$('addon-name').value,price:$('addon-price').value});
    calculate(baseline, [...additions,candidate], getPaid());
    additions.push(candidate);
    $('addon-name').value = ''; $('addon-price').value = '';
    error('addon-error');
    listAddons(); render(); stored();
    $('addon-name').focus();
  } catch(err) { error('addon-error', err.message); }
});
$('price').addEventListener('input', render);
$('paid').addEventListener('input', () => { if (render()) stored(); });
$('project').addEventListener('input', () => { $('sample').textContent = $('project').value === 'Website Kedai Sora' ? 'Contoh proyek' : 'Penawaran proyek'; });
$('reset').addEventListener('click', () => {
  if (!window.confirm('Mulai penawaran baru? Data penawaran saat ini akan dihapus dari peramban. Cetak terlebih dahulu jika ingin menyimpannya.')) return;
  try {
    localStorage.removeItem(key);
    $('storage-status').textContent = 'Data penawaran hanya tersimpan di peramban ini, bukan di server. Jangan masukkan data sensitif.';
  } catch {
    $('storage-status').textContent = 'Data lama mungkin masih tersimpan. Hapus data situs melalui pengaturan peramban jika ingin menghapusnya.';
  }
  baseline = null; additions = []; paid = 0;
  for (const field of baseFields) { $(field).value = ''; $(field).readOnly = false; }
  $('paid').value = '0';
  $('addon-name').value = ''; $('addon-price').value = '';
  $('base-state').textContent = 'Draf'; $('base-state').classList.remove('locked');
  $('sample').textContent = 'Penawaran baru';
  $('lock').disabled = false; $('addon-fields').disabled = true;
  $('base-hint').textContent = 'Setelah dikunci, rincian awal tidak dapat diubah. Buat penawaran baru jika ingin mulai ulang.';
  error('base-error'); error('addon-error'); error('paid-error');
  for (const id of ['initial','extra','total','remaining']) $(id).textContent = '—';
  $('print').disabled = true;
  $('print-document').replaceChildren();
  listAddons();
  $('project').focus();
});
function renderPrint() {
  const doc = $('print-document');
  let v;
  if (!baseline) {
    doc.replaceChildren(node('h1','Penawaran belum siap'),node('p','Kunci penawaran awal terlebih dahulu, lalu cetak rincian.'));
    return false;
  }
  try { v = calculate(baseline, additions, getPaid()); }
  catch {
    doc.replaceChildren(node('h1','Penawaran belum siap'),node('p','Periksa nominal uang muka dan total sebelum mencetak.'));
    return false;
  }
  const dl = node('dl');
  for (const [label,value] of [['Penawaran awal',v.initial],['Pekerjaan tambahan',v.extra],['Total setelah perubahan',v.total],['Uang muka yang sudah dibayar',v.paid],['Sisa pembayaran',v.remaining]]) {
    const row = node('div'); row.append(node('dt',label),node('dd',format(value))); dl.append(row);
  }
  const list = node('ul'); for (const item of additions) list.append(node('li', item.name+' : '+format(item.price)));
  doc.replaceChildren(node('h1','Rincian penawaran: '+baseline.project),node('h2','Penawaran awal (terkunci)'),node('p',baseline.work),node('p','Batas putaran revisi: '+baseline.revisions),node('p','Tidak termasuk: '+baseline.exclusions),node('p','Harga awal: '+format(baseline.price)),node('h2','Pekerjaan tambahan'),additions.length ? list : node('p','Belum ada pekerjaan tambahan.'),node('h2','Ringkasan biaya'),dl,node('p','Dokumen ini bukan kontrak, tagihan pajak, atau bukti persetujuan klien.','print-note'));
  return true;
}
window.addEventListener('beforeprint', renderPrint);
$('print').addEventListener('click', () => {
  if (baseline && render() && renderPrint()) window.print();
});
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    const data = restore(raw);
    baseline = data.baseline; additions = data.additions; paid = data.paid; $('paid').value = paid;
    $('addon-name').value = ''; $('addon-price').value = '';
    lockUI(); listAddons();
  }
} catch {
  $('storage-status').textContent = 'Data lama tidak dapat dimuat. Contoh proyek ditampilkan. Cetak sebelum menutup bila penyimpanan tidak tersedia.';
}
render();
