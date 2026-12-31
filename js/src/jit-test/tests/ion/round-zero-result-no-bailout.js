// |jit-test| --ion-offthread-compile=off

gczeal(0);

// Keep the top-level script out of Ion so the calls below are not inlined.
with ({}) {}

function roundDouble(x) {
  var r = Math.round(x);
  return inIon() === true ? r : "bailed";
}

function roundFloat32(x) {
  var r = Math.round(Math.fround(x));
  return inIon() === true ? r : "bailed";
}

// Rounding to zero must stay in Ion unless the result is negative zero.
for (var round of [roundDouble, roundFloat32]) {
  var compiled = false;
  for (var i = 0; i < 5000 && !compiled; i++) {
    compiled = round(1.25) === 1;
  }
  if (compiled) {
    for (var x of [0.25, 0, 0.49999997, 5e-324, 1.25, 0.5]) {
      assertEq(round(x), Math.floor(x + 0.5));
    }
  }
}

assertEq(Math.round(-0), -0);
assertEq(Math.round(-0.25), -0);
assertEq(Math.round(Math.fround(-0.25)), -0);
