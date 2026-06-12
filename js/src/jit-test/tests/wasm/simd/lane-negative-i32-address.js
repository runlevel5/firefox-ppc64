// |jit-test| skip-if: !wasmSimdEnabled()

const oob = /index out of bounds/;
const { mem, st8, st32, st64, ld16, ld32, ld64 } = wasmEvalText(`(module
  (memory (export "mem") 1)
  (func (export "st8") (param i32)
    (v128.store8_lane offset=16 0 (local.get 0) (v128.const i32x4 7 7 7 7)))
  (func (export "st32") (param i32)
    (v128.store32_lane offset=16 0 (local.get 0) (v128.const i32x4 7 7 7 7)))
  (func (export "st64") (param i32)
    (v128.store64_lane offset=16 0 (local.get 0) (v128.const i32x4 7 7 7 7)))
  (func (export "ld16") (param i32) (result i32)
    (i16x8.extract_lane_s 0 (v128.load16_lane offset=16 0 (local.get 0) (v128.const i32x4 0 0 0 0))))
  (func (export "ld32") (param i32) (result i32)
    (i32x4.extract_lane 0 (v128.load32_lane offset=16 0 (local.get 0) (v128.const i32x4 0 0 0 0))))
  (func (export "ld64") (param i32) (result i64)
    (i64x2.extract_lane 0 (v128.load64_lane offset=16 0 (local.get 0) (v128.const i32x4 0 0 0 0)))))`).exports;

for (let i = 0; i < 50; i++) {
  for (const f of [st8, st32, st64, ld16, ld32, ld64]) {
    assertErrorMessage(() => f(-16), WebAssembly.RuntimeError, oob);
    assertErrorMessage(() => f(-0x10000), WebAssembly.RuntimeError, oob);
  }
}
const bytes = new Uint8Array(mem.buffer);
for (let i = 0; i < bytes.length; i++) {
  assertEq(bytes[i], 0);
}
