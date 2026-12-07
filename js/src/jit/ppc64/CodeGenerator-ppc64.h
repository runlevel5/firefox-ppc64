/* -*- Mode: C++; tab-width: 8; indent-tabs-mode: nil; c-basic-offset: 2 -*-
 * vim: set ts=8 sts=2 et sw=2 tw=80:
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#ifndef jit_ppc64_CodeGenerator_ppc64_h
#define jit_ppc64_CodeGenerator_ppc64_h

#include "mozilla/Variant.h"

#include "jit/ppc64/Assembler-ppc64.h"
#include "jit/shared/CodeGenerator-shared.h"

namespace js {
namespace jit {

class CodeGeneratorPPC64;
class OutOfLineBailout;
class OutOfLineTableSwitch;

using OutOfLineWasmTruncateCheck =
    OutOfLineWasmTruncateCheckBase<CodeGeneratorPPC64>;

class CodeGeneratorPPC64 : public CodeGeneratorShared {
  friend class MoveResolverPPC64;

 protected:
  CodeGeneratorPPC64(MIRGenerator* gen, LIRGraph* graph,
                     MacroAssembler* masm);

  NonAssertingLabel deoptLabel_;

  MoveOperand toMoveOperand(LAllocation a) const;

  template <typename T1, typename T2>
  void bailoutCmp32(Assembler::Condition c, T1 lhs, T2 rhs,
                    LSnapshot* snapshot) {
    Label bail;
    masm.branch32(c, lhs, rhs, &bail);
    bailoutFrom(&bail, snapshot);
  }
  template <typename T1, typename T2>
  void bailoutCmpPtr(Assembler::Condition c, T1 lhs, T2 rhs,
                     LSnapshot* snapshot) {
    Label bail;
    masm.branchPtr(c, lhs, rhs, &bail);
    bailoutFrom(&bail, snapshot);
  }
  template <typename T1, typename T2>
  void bailoutTest32(Assembler::Condition c, T1 lhs, T2 rhs,
                     LSnapshot* snapshot) {
    Label bail;
    masm.branchTest32(c, lhs, rhs, &bail);
    bailoutFrom(&bail, snapshot);
  }
  void bailoutIfFalseBool(Register lhs, LSnapshot* snapshot);

  mozilla::Variant<Address, BaseIndex> ToAddressOrBaseIndex(
      Register elements, const LAllocation* index, Scalar::Type type);
  void bailoutFrom(Label* label, LSnapshot* snapshot);
  void bailout(LSnapshot* snapshot);

 protected:
  bool generateOutOfLineCode();
  void branchToBlock(MBasicBlock* block);

  template <typename T>
  void branchToBlock(Assembler::Condition cond, Register lhs, T rhs,
                     MBasicBlock* mir) {
    Label* label = skipTrivialBlocks(mir)->lir()->label();
    masm.branch32(cond, lhs, rhs, label);
  }
  void branchToBlock(Assembler::DoubleCondition cond, FloatRegister lhs,
                     FloatRegister rhs, MBasicBlock* mir);
  void branchToBlock(Assembler::FloatFormat fmt,
                     Assembler::DoubleCondition cond, FloatRegister lhs,
                     FloatRegister rhs, MBasicBlock* mir);

  void emitTableSwitchDispatch(MTableSwitch* mir, Register index,
                               Register base);

  void emitBigIntDiv(LBigIntDiv* ins, Register dividend, Register divisor,
                     Register output, Label* fail);
  void emitBigIntMod(LBigIntMod* ins, Register dividend, Register divisor,
                     Register output, Label* fail);

  void testNullEmitBranch(Assembler::Condition cond, const ValueOperand& value,
                          MBasicBlock* ifTrue, MBasicBlock* ifFalse) {
    masm.branchTestNull(cond, value, skipTrivialBlocks(ifTrue)->lir()->label());
    jumpToBlock(ifFalse);
  }
  void testUndefinedEmitBranch(Assembler::Condition cond,
                               const ValueOperand& value, MBasicBlock* ifTrue,
                               MBasicBlock* ifFalse) {
    masm.branchTestUndefined(cond, value,
                             skipTrivialBlocks(ifTrue)->lir()->label());
    jumpToBlock(ifFalse);
  }
  void testObjectEmitBranch(Assembler::Condition cond,
                            const ValueOperand& value, MBasicBlock* ifTrue,
                            MBasicBlock* ifFalse) {
    masm.branchTestObject(cond, value,
                          skipTrivialBlocks(ifTrue)->lir()->label());
    jumpToBlock(ifFalse);
  }
  void testZeroEmitBranch(Assembler::Condition cond, Register reg,
                          MBasicBlock* ifTrue, MBasicBlock* ifFalse) {
    masm.branchPtr(cond, reg, ImmWord(0),
                   skipTrivialBlocks(ifTrue)->lir()->label());
    jumpToBlock(ifFalse);
  }

  ValueOperand ToValue(LInstruction* ins, size_t pos);
  ValueOperand ToTempValue(LInstruction* ins, size_t pos);

  void splitTagForTest(const ValueOperand& value, ScratchTagScope& tag);

  void generateInvalidateEpilogue();

  template <typename T>
  void emitWasmLoad(T* lir);
  template <typename T>
  void emitWasmStore(T* lir);

 public:
  void visitOutOfLineBailout(OutOfLineBailout* ool);
  void visitOutOfLineTableSwitch(OutOfLineTableSwitch* ool);
  void visitOutOfLineWasmTruncateCheck(OutOfLineWasmTruncateCheck* ool);
};

typedef CodeGeneratorPPC64 CodeGeneratorSpecific;

class OutOfLineBailout : public OutOfLineCodeBase<CodeGeneratorPPC64> {
  LSnapshot* snapshot_;

 public:
  explicit OutOfLineBailout(LSnapshot* snapshot) : snapshot_(snapshot) {}

  void accept(CodeGeneratorPPC64* codegen) override;

  LSnapshot* snapshot() const { return snapshot_; }
};

}  // namespace jit
}  // namespace js

#endif /* jit_ppc64_CodeGenerator_ppc64_h */
