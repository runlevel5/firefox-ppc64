// |jit-test| skip-if: !wasmThreadsEnabled()

// memory.atomic.wait compares the expected value with the memory's contents in
// the memory's byte order.

const {w32, w64, n32, n64} = wasmEvalText(`(module (memory 1 1 shared)
  (func (export "w32") (result i32)
    (i32.atomic.store (i32.const 0) (i32.const 2))
    (memory.atomic.wait32 (i32.const 0) (i32.const 2) (i64.const 1000000)))
  (func (export "w64") (result i32)
    (i64.atomic.store (i32.const 8) (i64.const 0x0102030405060708))
    (memory.atomic.wait64 (i32.const 8) (i64.const 0x0102030405060708) (i64.const 1000000)))
  (func (export "n32") (result i32)
    (i32.atomic.store (i32.const 16) (i32.const 0x02000000))
    (memory.atomic.wait32 (i32.const 16) (i32.const 2) (i64.const 1000000)))
  (func (export "n64") (result i32)
    (i64.atomic.store (i32.const 24) (i64.const 0x0807060504030201))
    (memory.atomic.wait64 (i32.const 24) (i64.const 0x0102030405060708) (i64.const 1000000))))`).exports;

// 2 is "timed-out": the value matched, so the thread waited.
assertEq(w32(), 2);
assertEq(w64(), 2);
// 1 is "not-equal".
assertEq(n32(), 1);
assertEq(n64(), 1);
