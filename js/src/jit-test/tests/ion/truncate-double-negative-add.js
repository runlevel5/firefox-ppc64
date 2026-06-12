// |jit-test| --ion-eager; --ion-offthread-compile=off
const ta = new Int16Array(16);
const dv = new DataView(new ArrayBuffer(16));
const arr = [];
const o = {p: 1, q: 2.5, r: -3};
function f(a, b, c) {
  let x = 0;
  for (let j = 0; j < 3; j++) {
    x = ((((Math.min(o.r, 0) + (a | 0)) !== ((c - 5e-324) >>> 0)
           ? (Math.log(b) !== (ta[a & 15] % arr[15]) ? Math.fround(b) * 3 : (o.r + a))
           : o.r) % dv.getFloat64((a & 7) % 9, false)) >>> 0);
  }
  return x;
}
const inputs = [256, -(2 ** 53), -0x100000001, -129, 2 ** 64, 64, 0x100000000, 7, 5e-324, Infinity];
for (let i = 0; i < 200; i++) {
  const a = inputs[i % inputs.length];
  const b = inputs[(i * 7 + 1) % inputs.length];
  const c = inputs[(i * 3 + 2) % inputs.length];
  assertEq(f(a, b, c), 0);
}

function g(d) {
  return Math.min(o.r, 0) + (d | 0);
}
for (let i = 0; i < 2000; i++) {
  const d = -129.5 - (i & 7);
  assertEq(g(d), -3 + Math.trunc(d));
}
