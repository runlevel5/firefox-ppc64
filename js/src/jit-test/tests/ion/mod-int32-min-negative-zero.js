// |jit-test| --ion-offthread-compile=off

// Keep the top-level script out of Ion so mod() runs its own Ion code.
with ({}) {}

function mod(a, b) {
  return a % b;
}

for (let i = 0; i < 3000; i++) {
  assertEq(mod(i + 1, 3), (i + 1) % 3);
  assertEq(mod(-(i * 4) - 1, 4), -1);
}
assertEq(mod(-2147483648, -1), -0);
assertEq(mod(-2147483648, -1), -0);
assertEq(mod(-2147483648, 1), -0);
