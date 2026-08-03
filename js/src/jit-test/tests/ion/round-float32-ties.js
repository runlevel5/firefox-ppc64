// |jit-test| --ion-offthread-compile=off

// Keep the top-level script out of Ion so the calls below are not inlined.
with ({}) {}

// Every result is a non-zero int32, so Ion keeps the Float32-to-Int32 path.
function round(x) {
  return Math.round(Math.fround(x));
}

function clamp(a, x) {
  a[0] = x;
  return a[0];
}

const inputs = [
  [8388609, 8388609], [8388611, 8388611], [16777215, 16777215],
  [-8388609, -8388609], [-8388611, -8388611],
  [2.5, 3], [-2.5, -2], [1.4999999, 1], [-1.5, -1], [0.5, 1],
];

const u8c = new Uint8ClampedArray(1);
for (let i = 0; i < 3000; i++) {
  for (const [x, expected] of inputs) {
    assertEq(round(x), expected);
  }
  assertEq(clamp(u8c, NaN), 0);
  assertEq(clamp(u8c, 1e30), 255);
  assertEq(clamp(u8c, -1e30), 0);
  assertEq(clamp(u8c, 254.5), 254);
  assertEq(clamp(u8c, 255.5), 255);
  assertEq(clamp(u8c, 0.5), 0);
  assertEq(clamp(u8c, 1.5), 2);
}

assertEq(round(0.49999997), 0);
assertEq(round(-0.5), -0);
assertEq(round(-0.50000006), -1);
