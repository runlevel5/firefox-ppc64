// |jit-test| skip-if: !wasmThreadsEnabled() || helperThreadCount() === 0 || getBuildConfiguration("simulator")

// A 64-bit atomic load never sees half of a 64-bit atomic store, and a 64-bit
// atomic store never overwrites half of a concurrent atomic update.

const ITERATIONS = 2000000;
const DONE = 1024;

const bin = wasmTextToBinary(`(module
  (memory (import "" "m") 1 1 shared)
  (func (export "writer") (param $n i32) (local $i i32)
    (loop $l
      (i64.atomic.store (i32.const 0) (i64.const 0))
      (i64.atomic.store (i32.const 0) (i64.const -1))
      (i64.atomic.store (i32.const 64) (i64.const 0))
      (i64.atomic.store (i32.const 64) (i64.const -1))
      (local.set $i (i32.add (local.get $i) (i32.const 1)))
      (br_if $l (i32.lt_u (local.get $i) (local.get $n))))
    (i32.atomic.store (i32.const ${DONE}) (i32.const 1)))
  (func (export "reader") (result i32) (local $v i64) (local $bad i32)
    (loop $l
      (local.set $v (i64.atomic.load (i32.const 0)))
      (local.set $bad
        (i32.add (local.get $bad)
                 (i32.and (i64.ne (local.get $v) (i64.const 0))
                          (i64.ne (local.get $v) (i64.const -1)))))
      ;; An update that leaves the value as it is must not mix two stores.
      (local.set $v (i64.atomic.rmw.xor (i32.const 64) (i64.const 0)))
      (local.set $bad
        (i32.add (local.get $bad)
                 (i32.and (i64.ne (local.get $v) (i64.const 0))
                          (i64.ne (local.get $v) (i64.const -1)))))
      (br_if $l (i32.eqz (i32.atomic.load (i32.const ${DONE})))))
    (local.set $v (i64.atomic.load (i32.const 64)))
    (i32.add (local.get $bad)
             (i32.and (i64.ne (local.get $v) (i64.const 0))
                      (i64.ne (local.get $v) (i64.const -1))))))`);

const mem = new WebAssembly.Memory({initial: 1, maximum: 1, shared: true});
setSharedObject(mem);
evalInWorker(`
  const bin = new Uint8Array([${bin}]);
  const imports = {"": {m: getSharedObject()}};
  new WebAssembly.Instance(new WebAssembly.Module(bin), imports).exports.writer(${ITERATIONS});
`);

const {reader} = new WebAssembly.Instance(new WebAssembly.Module(bin), {"": {m: mem}}).exports;
assertEq(reader(), 0);
