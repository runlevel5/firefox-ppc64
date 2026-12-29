/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

#ifndef util_PortableMath_h
#define util_PortableMath_h

#include "mozilla/Casting.h"
#include "mozilla/FloatingPoint.h"

#include <math.h>

#include "js/Value.h"
#include "vm/JSContext.h"

namespace js {

inline double NumberDiv(double a, double b) {
  AutoUnsafeCallWithABI unsafe;
  if (b == 0) {
    if (a == 0 || std::isnan(a)) {
      return JS::GenericNaN();
    }
    if (mozilla::IsNegative(a) != mozilla::IsNegative(b)) {
      return mozilla::NegativeInfinity<double>();
    }
    return mozilla::PositiveInfinity<double>();
  }

  return a / b;
}

#if defined(XP_AIX)
// AIX libm's fmod is slow when the quotient is large and inexact when |a| is
// subnormal and |b| is huge, so compute the remainder on the integer
// significands instead. Both operands must be finite and |b| non-zero.
inline double ExactFmod(double a, double b) {
  constexpr uint64_t SignBit = uint64_t(1) << 63;
  constexpr uint64_t ImplicitBit = uint64_t(1) << 52;
  uint64_t ua = mozilla::BitwiseCast<uint64_t>(a) & ~SignBit;
  uint64_t ub = mozilla::BitwiseCast<uint64_t>(b) & ~SignBit;
  if (ua < ub) {
    return a;
  }
  int ea = int(ua >> 52);
  int eb = int(ub >> 52);
  uint64_t ma = ua & (ImplicitBit - 1);
  uint64_t mb = ub & (ImplicitBit - 1);
  if (ea) {
    ma |= ImplicitBit;
  } else {
    ea = 1;
  }
  if (eb) {
    mb |= ImplicitBit;
  } else {
    eb = 1;
  }
  uint64_t r = ma % mb;
  for (int d = ea - eb; d > 0 && r; d -= 11) {
    r = (r << (d < 11 ? d : 11)) % mb;
  }
  int e = eb - 1075;
  uint64_t scaleBits = e >= -1022 ? uint64_t(e + 1023) << 52
                                  : uint64_t(1) << (e + 1074);
  return std::copysign(double(r) * mozilla::BitwiseCast<double>(scaleBits), a);
}
#endif

inline double NumberMod(double a, double b) {
  AutoUnsafeCallWithABI unsafe;
  if (b == 0) {
    return JS::GenericNaN();
  }
#if defined(XP_AIX)
  if (std::isfinite(a) && !std::isnan(b)) {
    return std::isinf(b) ? a : ExactFmod(a, b);
  }
#endif
  double r = fmod(a, b);
#if defined(XP_WIN)
  // Some versions of Windows (Win 10 v1803, v1809) miscompute the sign of zero
  // results from fmod. The sign should match the sign of the LHS. This bug
  // only affects 64-bit builds. See bug 1527007.
  if (mozilla::IsPositiveZero(r) && mozilla::IsNegative(a)) {
    return -0.0;
  }
#endif
  return r;
}

template <typename T>
inline T GetBiggestNumberLessThan(T x) {
  MOZ_ASSERT(!mozilla::IsNegative(x));
  MOZ_ASSERT(std::isfinite(x));
  using Bits = typename mozilla::FloatingPoint<T>::Bits;
  Bits bits = mozilla::BitwiseCast<Bits>(x);
  MOZ_ASSERT(bits > 0, "will underflow");
  return mozilla::BitwiseCast<T>(bits - 1);
}

}  // namespace js

#endif /* util_PortableMath_h */
