// |jit-test| test-also=--wasm-compiler=baseline

// A call with stack results whose arguments are spilled to the stack, made
// from a frame so large that the results are out of reach of a 16-bit offset
// from the frame pointer.

const count = 12;
const locals = 6000;
const base = 1000n;

const calleeResults =
    Array.from({length: count}, (_, i) => base + BigInt(i) + BigInt(100 * i));

let expected = calleeResults[count - 1];
for (let i = count - 2; i >= 0; i--) {
  expected = BigInt.asIntN(64, expected * 3n + calleeResults[i]);
}

const text = `(module
  (func $callee (param ${"i64 ".repeat(count)}) (result ${"i64 ".repeat(count)})
    ${calleeResults.map((_, i) =>
        `(i64.add (local.get ${i}) (i64.const ${100 * i}))`).join("\n    ")})
  (func (export "run") (param i64) (result i64)
    (local ${"i64 ".repeat(locals)})
    ${calleeResults.map((_, i) =>
        `(i64.add (local.get 0) (i64.const ${i}))`).join("\n    ")}
    call $callee
    ${"(i64.mul (i64.const 3)) i64.add\n    ".repeat(count - 1)}))`;

const {run} = wasmEvalText(text).exports;
for (let i = 0; i < 20; i++) {
  assertEq(run(base), expected);
}
