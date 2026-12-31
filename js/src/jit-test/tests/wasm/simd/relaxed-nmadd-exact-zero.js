// |jit-test| skip-if: !wasmSimdEnabled() || !wasmRelaxedSimdEnabled()

const ins = wasmEvalText(`(module
  (func (export "f32") (param f32 f32 f32) (result i32)
    (i32x4.bitmask
      (f32x4.relaxed_nmadd (f32x4.splat (local.get 0))
                           (f32x4.splat (local.get 1))
                           (f32x4.splat (local.get 2)))))
  (func (export "f64") (param f64 f64 f64) (result i32)
    (i64x2.bitmask
      (f64x2.relaxed_nmadd (f64x2.splat (local.get 0))
                           (f64x2.splat (local.get 1))
                           (f64x2.splat (local.get 2)))))
  (func (export "v") (param f64 f64 f64) (result f64)
    (f64x2.extract_lane 1
      (f64x2.relaxed_nmadd (f64x2.splat (local.get 0))
                           (f64x2.splat (local.get 1))
                           (f64x2.splat (local.get 2))))))`).exports;

// -(1 * 1) + 1 is +0 whether or not the operation is fused.
assertEq(ins.f32(1, 1, 1), 0);
assertEq(ins.f64(1, 1, 1), 0);
assertEq(ins.f32(2, 3, 5), 0b1111);
assertEq(ins.v(2, 3, 5), -1);
assertEq(ins.v(-2, 3, 5), 11);
