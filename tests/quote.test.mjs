import test from 'node:test';
import assert from 'node:assert/strict';
import { lockBaseline, addon, calculate, restore, rupiah } from '../public/quote.mjs';

const input = {project:'Website Kedai Sora',work:'Landing page; 3 halaman',revisions:'2',exclusions:'Domain dan hosting',price:'1500000'};
test('baseline tidak berubah; DP aktual tetap', () => {
  const baseline = lockBaseline(input);
  assert.equal(baseline.price,1500000);
  input.price='999';
  assert.throws(()=> {baseline.price = 1;},TypeError);
  const additions=[addon({name:'Tambah 1 halaman',price:'250000'})];
  assert.deepEqual(calculate(baseline,additions,450000),{initial:1500000,extra:250000,total:1750000,paid:450000,remaining:1300000});
  assert.equal(baseline.price,1500000);
  input.price='1500000';
});
test('nominal kosong, negatif, pecahan, NaN, eksponen dan overflow ditolak', () => {
  for (const value of ['', '-1','1.5','1e3','NaN','9007199254740992',NaN,Infinity,null,' ']) assert.throws(()=>rupiah(value));
  assert.equal(rupiah('0'),0);
  assert.throws(()=>calculate({price:Number.MAX_SAFE_INTEGER},[{price:1}],0));
  assert.throws(()=>calculate({price:1},[],2));
});
test('snapshot lokal valid, corrupt ditolak', () => {
  const baseline=lockBaseline(input);
  const data={version:1,baseline,additions:[addon({name:'Tambahan',price:'250000'})],paid:450000};
  assert.deepEqual(calculate(restore(JSON.stringify(data)).baseline,data.additions,data.paid).remaining,1300000);
  for (const raw of ['{broken','{}',JSON.stringify({...data,paid:-1}),JSON.stringify({...data,additions:[{name:'',price:0}]})]) assert.throws(()=>restore(raw));
});
test('nama, rincian dan pengecualian harus valid', () => {
  assert.throws(()=>lockBaseline({...input,project:' '}));
  assert.throws(()=>addon({name:'',price:100}));
  assert.throws(()=>lockBaseline({...input,work:'x'.repeat(601)}));
});

test('penawaran Rp300.000 dapat dikunci tanpa uang muka', () => {
  const baseline = lockBaseline({...input,price:'300000'});
  assert.equal(calculate(baseline,[],0).remaining,300000);
  assert.throws(()=>calculate(baseline,[],450000),/Uang muka melebihi total/);
  assert.throws(()=>lockBaseline({...input,revisions:'-1'}),/jumlah putaran revisi/);
});
