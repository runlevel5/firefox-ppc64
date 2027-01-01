// |jit-test| skip-if: !wasmThreadsEnabled() || helperThreadCount() === 0 || getBuildConfiguration("simulator")

// A compare-exchange that fails is still a sequentially consistent load: loads
// that follow it must not see values older than the one it returned. This is
// the message passing litmus test with a failing compare-exchange as the
// reader's acquire.

const ITERATIONS = 1000000;

const FLAG = 65536;
const DONE = 131072;

// If the expected value matches the (low bits of the) flag, the compare-exchange
// stores the same value, so the flag never changes here.
const tests = {
  cmpxchg8: [0xff, `(i32.atomic.rmw8.cmpxchg_u (i32.const ${FLAG}) (i32.const 0) (i32.const 0))`],
  cmpxchg16: [0xffff, `(i32.atomic.rmw16.cmpxchg_u (i32.const ${FLAG}) (i32.const 0) (i32.const 0))`],
  cmpxchg32: [-1, `(i32.atomic.rmw.cmpxchg (i32.const ${FLAG}) (i32.const 0) (i32.const 0))`],
  cmpxchg64: [-1, `(i32.wrap_i64 (i64.atomic.rmw.cmpxchg (i32.const ${FLAG}) (i64.const 0) (i64.const 0)))`],
};

for (let [name, [mask, cmpxchg]] of Object.entries(tests)) {
  // The writer stores a counter to the data and then to the flag. If the reader
  // gets the count N from the flag, it must not get less than N from the data.
  //
  // A narrow compare-exchange returns only the low bits of the count. The
  // atomic loads of the full count before and after determine the other bits,
  // if they are close enough.
  let bin = wasmTextToBinary(`(module
    (memory (import "" "m") 3 3 shared)
    (func (export "writer") (param $n i32) (local $i i32)
      (loop $l
        (local.set $i (i32.add (local.get $i) (i32.const 1)))
        (i32.store (i32.const 0) (local.get $i))
        (i32.atomic.store (i32.const ${FLAG}) (local.get $i))
        (br_if $l (i32.lt_u (local.get $i) (local.get $n))))
      (i32.atomic.store (i32.const ${DONE}) (i32.const 1)))
    (func (export "reader") (result i32)
      (local $before i32) (local $flag i32) (local $data i32) (local $bad i32)
      (loop $l
        (local.set $before (i32.atomic.load (i32.const ${FLAG})))
        (local.set $flag ${cmpxchg})
        (local.set $data (i32.load (i32.const 0)))
        (if (i32.lt_u (i32.sub (i32.atomic.load (i32.const ${FLAG}))
                               (local.get $before))
                      (i32.const ${mask}))
          (then
            (local.set $flag
              (i32.add (local.get $before)
                       (i32.and (i32.sub (local.get $flag) (local.get $before))
                                (i32.const ${mask}))))
            (local.set $bad
              (i32.add (local.get $bad)
                       (i32.lt_u (local.get $data) (local.get $flag))))))
        (br_if $l (i32.eqz (i32.atomic.load (i32.const ${DONE})))))
      (local.get $bad)))`);

  let mem = new WebAssembly.Memory({ initial: 3, maximum: 3, shared: true });
  setSharedObject(mem);
  evalInWorker(`
    let bin = new Uint8Array([${bin}]);
    let imports = { "": { m: getSharedObject() } };
    let instance = new WebAssembly.Instance(new WebAssembly.Module(bin), imports);
    instance.exports.writer(${ITERATIONS});
  `);

  let module = new WebAssembly.Module(bin);
  let { reader } = new WebAssembly.Instance(module, { "": { m: mem } }).exports;
  assertEq(reader(), 0, name);
}
