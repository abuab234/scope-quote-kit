const MAX = Number.MAX_SAFE_INTEGER;

export function rupiah(value) {
  const str = typeof value === 'number' ? String(value) : value;
  if (typeof str !== 'string' || !/^\d+$/.test(str)) throw new Error('Masukkan harga dalam rupiah bulat, minimal Rp0.');
  const number = Number(str);
  if (!Number.isSafeInteger(number) || number < 0) throw new Error('Nominal terlalu besar atau tidak valid.');
  return number;
}
function requiredText(value, limit, label) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > limit) {
    throw new Error(label + ' wajib diisi (maksimal ' + limit + ' karakter).');
  }
  return value.trim();
}
export function lockBaseline(input) {
  let revisions;
  try { revisions = rupiah(input.revisions); }
  catch { throw new Error('Masukkan jumlah putaran revisi berupa bilangan bulat, minimal 0.'); }
  return Object.freeze({
    project: requiredText(input.project, 100, 'Nama proyek'),
    work: requiredText(input.work, 600, 'Daftar pekerjaan'),
    revisions,
    exclusions: requiredText(input.exclusions, 400, 'Pengecualian'),
    price: rupiah(input.price)
  });
}
export function addon(input) {
  return Object.freeze({ name: requiredText(input.name, 120, 'Nama pekerjaan tambahan'), price: rupiah(input.price) });
}
export function calculate(baseline, additions, paid) {
  const initial = rupiah(baseline.price);
  let extra = 0;
  for (const item of additions) {
    const value = rupiah(item.price);
    if (extra > MAX - value) throw new Error('Total pekerjaan tambahan terlalu besar.');
    extra += value;
  }
  if (initial > MAX - extra) throw new Error('Total penawaran terlalu besar.');
  const total = initial + extra;
  const downPayment = rupiah(paid);
  if (downPayment > total) throw new Error('Uang muka melebihi total. Periksa nominalnya.');
  return { initial, extra, total, paid: downPayment, remaining: total - downPayment };
}
export function restore(raw) {
  const data = JSON.parse(raw);
  if (data?.version !== 1 || !Array.isArray(data.additions) || data.additions.length > 100) throw new Error('Data tidak valid.');
  const baseline = lockBaseline(data.baseline);
  const additions = data.additions.map(addon);
  const paid = rupiah(data.paid);
  calculate(baseline, additions, paid);
  return { baseline, additions, paid };
}
