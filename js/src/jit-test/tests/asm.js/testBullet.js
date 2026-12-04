// |jit-test| skip-if: !isAsmJSCompilationAvailable()||getBuildConfiguration("big-endian")

setIonCheckGraphCoherency(false);
load(libdir + 'bullet.js');
var results = runBullet();
assertEq(results.asmJSValidated, true);
