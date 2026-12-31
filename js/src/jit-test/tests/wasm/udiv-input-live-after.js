const { f, g } = wasmEvalText(`(module
  (func (export "f") (param i32 i32) (result i32)
    (i32.add (i32.div_u (local.get 0) (local.get 1))
             (i32.div_s (i32.const 0x80000000) (local.get 1))))
  (func (export "g") (param i32 i32) (result i32)
    (i32.add (i32.rem_u (local.get 1) (local.get 0))
             (i32.div_s (local.get 1) (i32.const -1)))))`).exports;

for (let i = 0; i < 50; i++) {
  assertErrorMessage(() => f(1, -1), WebAssembly.RuntimeError, /integer overflow/);
  assertErrorMessage(() => g(3, 0x80000000 | 0), WebAssembly.RuntimeError, /integer overflow/);
  assertEq(f(10, 3), 3 + ((0x80000000 | 0) / 3 | 0));
}
