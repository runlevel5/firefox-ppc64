// |jit-test| skip-if: !wasmThreadsEnabled()

// A compare-exchange whose expected and replacement values are one value, so
// both can be in the same register.

const {c32, c64, m} = wasmEvalText(`(module
  (memory (export "m") 1 1 shared)
  (func (export "c32") (param $p i32) (param $v i32) (result i32)
    (i32.atomic.rmw.cmpxchg (local.get $p) (local.get $v) (local.get $v)))
  (func (export "c64") (param $p i32) (param $v i64) (result i64)
    (i64.atomic.rmw.cmpxchg (local.get $p) (local.get $v) (local.get $v))))`).exports;

const dv = new DataView(m.buffer);
for (let i = 0; i < 200; i++) {
  // The memory holds the expected value with its bytes reversed: no match.
  dv.setUint32(0, 0x44332211, true);
  assertEq(c32(0, 0x11223344), 0x44332211);
  assertEq(dv.getUint32(0, true), 0x44332211);

  dv.setBigUint64(8, 0x8877665544332211n, true);
  assertEq(BigInt.asUintN(64, c64(8, 0x1122334455667788n)), 0x8877665544332211n);
  assertEq(dv.getBigUint64(8, true), 0x8877665544332211n);

  // A match leaves the value in place and returns it.
  dv.setUint32(16, 0x81223344, true);
  assertEq(c32(16, 0x81223344 | 0), 0x81223344 | 0);
  assertEq(dv.getUint32(16, true), 0x81223344);

  dv.setBigUint64(24, 0x8122334455667788n, true);
  assertEq(BigInt.asUintN(64, c64(24, BigInt.asIntN(64, 0x8122334455667788n))), 0x8122334455667788n);
  assertEq(dv.getBigUint64(24, true), 0x8122334455667788n);
}
