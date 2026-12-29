function mod(a, b) {
  return a % b;
}

const cases = [
  [5e-324, Number.MAX_VALUE, 5e-324],
  [-5e-324, Number.MAX_VALUE, -5e-324],
  [2.2250738585072014e-308, Number.MAX_VALUE, 2.2250738585072014e-308],
  [1.5e-308, 1.7e308, 1.5e-308],
  [-1.5e-308, -1.7e308, -1.5e-308],
  [1e300, 7, 1],
  [-1e300, 7, -1],
  [1e300, 0.1, 0.00011215964963492975],
  [2 ** 1023, 3, 2],
  [Number.MAX_VALUE, 3, 2],
  [Number.MAX_VALUE, 5e-324, 0],
  [-Number.MAX_VALUE, 3, -2],
  [9007199254740993, 2, 0],
  [123456789012345, 7, 123456789012345 - 7 * 17636684144620],
  [5.5, 2, 1.5],
  [-5.5, 2, -1.5],
  [0.3, 0.1, 0.09999999999999998],
  [1, Infinity, 1],
  [-1, -Infinity, -1],
];

for (let i = 0; i < 100; i++) {
  for (const [a, b, expected] of cases) {
    assertEq(mod(a, b), expected);
  }
  assertEq(mod(-0, 7), -0);
  assertEq(mod(-14, 7), -0);
  assertEq(mod(14, -7), 0);
  assertEq(mod(-0, Infinity), -0);
  assertEq(mod(0, 5e-324), 0);
  assertEq(mod(Infinity, 7), NaN);
  assertEq(mod(7, NaN), NaN);
  assertEq(mod(NaN, 7), NaN);
  assertEq(mod(7, 0), NaN);
  assertEq(mod(7, -0), NaN);
}

let sum = 0;
for (let i = 0; i < 100000; i++) {
  sum += (i * i) % 7;
}
assertEq(sum, 199999);
