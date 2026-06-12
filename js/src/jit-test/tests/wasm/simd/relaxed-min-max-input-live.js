// |jit-test| skip-if: !wasmSimdEnabled() || !wasmRelaxedSimdEnabled()

const ins = wasmEvalText(`(module
  (func (export "min32") (param f32 f32) (result i32) (local v128 v128)
    (local.set 2 (f32x4.splat (local.get 0)))
    (local.set 3 (f32x4.splat (local.get 1)))
    (i32x4.extract_lane 0
      (v128.xor (f32x4.relaxed_min (local.get 2) (local.get 3)) (local.get 2))))
  (func (export "max32") (param f32 f32) (result i32) (local v128 v128)
    (local.set 2 (f32x4.splat (local.get 0)))
    (local.set 3 (f32x4.splat (local.get 1)))
    (i32x4.extract_lane 0
      (v128.xor (f32x4.relaxed_max (local.get 2) (local.get 3)) (local.get 2))))
  (func (export "min64") (param f64 f64) (result i64) (local v128 v128)
    (local.set 2 (f64x2.splat (local.get 0)))
    (local.set 3 (f64x2.splat (local.get 1)))
    (i64x2.extract_lane 0
      (v128.xor (f64x2.relaxed_min (local.get 2) (local.get 3)) (local.get 2))))
  (func (export "max64") (param f64 f64) (result i64) (local v128 v128)
    (local.set 2 (f64x2.splat (local.get 0)))
    (local.set 3 (f64x2.splat (local.get 1)))
    (i64x2.extract_lane 0
      (v128.xor (f64x2.relaxed_max (local.get 2) (local.get 3)) (local.get 2)))))`).exports;

// The left operand is used again after the operation.
assertEq(ins.min32(2, 1), 0x3f800000 ^ 0x40000000);
assertEq(ins.max32(1, 2), 0x3f800000 ^ 0x40000000);
assertEq(ins.min64(2, 1), 0x3ff0000000000000n ^ 0x4000000000000000n);
assertEq(ins.max64(1, 2), 0x3ff0000000000000n ^ 0x4000000000000000n);
