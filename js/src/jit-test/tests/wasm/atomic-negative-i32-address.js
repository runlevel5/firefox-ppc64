// |jit-test| skip-if: !wasmThreadsEnabled()

const oob = /index out of bounds/;

for (const shared of ["", "shared"]) {
  const { mem, rmw8, rmw32, rmw64, cmpxchg32, cmpxchg64, xchg16, xchg64, effect8 } =
    wasmEvalText(`(module
      (memory (export "mem") 5 5 ${shared})
      (func (export "rmw8") (param i32) (result i64)
        local.get 0 i64.const 1 i64.atomic.rmw8.or_u offset=71885)
      (func (export "rmw32") (param i32) (result i32)
        local.get 0 i32.const 1 i32.atomic.rmw.add offset=71888)
      (func (export "rmw64") (param i32) (result i64)
        local.get 0 i64.const 1 i64.atomic.rmw.xor offset=71888)
      (func (export "cmpxchg32") (param i32) (result i32)
        local.get 0 i32.const 0 i32.const 1 i32.atomic.rmw.cmpxchg offset=71888)
      (func (export "cmpxchg64") (param i32) (result i64)
        local.get 0 i64.const 0 i64.const 1 i64.atomic.rmw.cmpxchg offset=71888)
      (func (export "xchg16") (param i32) (result i32)
        local.get 0 i32.const 1 i32.atomic.rmw16.xchg_u offset=71888)
      (func (export "xchg64") (param i32) (result i64)
        local.get 0 i64.const 1 i64.atomic.rmw.xchg offset=71888)
      (func (export "effect8") (param i32)
        local.get 0 i32.const 1 i32.atomic.rmw8.or_u offset=71885 drop))`).exports;

  const bytes = new Uint8Array(mem.buffer);
  for (let i = 0; i < 50; i++) {
    for (const f of [rmw8, rmw32, rmw64, cmpxchg32, cmpxchg64, xchg16, xchg64, effect8]) {
      assertErrorMessage(() => f(-18992), WebAssembly.RuntimeError, oob);
      assertErrorMessage(() => f(-0x80000000), WebAssembly.RuntimeError, oob);
    }
  }
  for (let i = 0; i < bytes.length; i++) {
    assertEq(bytes[i], 0);
  }
}
