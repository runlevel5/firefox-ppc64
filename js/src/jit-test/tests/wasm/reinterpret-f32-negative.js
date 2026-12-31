const { f, g, h } = wasmEvalText(`(module
  (func $nop)
  (func (export "f") (result i32)
    f32.const -nan:0x3fffff
    i32.reinterpret_f32
    call $nop
    i32.const 0
    i32.sub)
  (func (export "g") (param f32) (result i32)
    local.get 0
    i32.reinterpret_f32
    call $nop
    i32.const 1
    i32.add)
  (func (export "h") (param f32) (result i64)
    local.get 0
    i32.reinterpret_f32
    i64.extend_i32_s))`).exports;

for (let i = 0; i < 100; i++) {
  assertEq(f(), 0xffbfffff | 0);
  assertEq(g(-1), (0xbf800000 | 0) + 1);
  assertEq(g(-0), (0x80000000 | 0) + 1);
  assertEq(h(-1), BigInt(0xbf800000 | 0));
}
