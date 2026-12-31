// Copyright 2026 Google Inc. All Rights Reserved.
//
// Use of this source code is governed by a BSD-style license
// that can be found in the COPYING file in the root of the source
// tree. An additional intellectual property rights grant can be found
// in the file PATENTS. All contributing project authors may
// be found in the AUTHORS file in the root of the source tree.
// -----------------------------------------------------------------------------
//
// Unaligned access and 64-bit merge helpers shared by the VSX kernels, with
// AltiVec-only fallbacks for targets without VSX.

#ifndef WEBP_DSP_COMMON_VSX_H_
#define WEBP_DSP_COMMON_VSX_H_

#include "src/dsp/cpu.h"

#if defined(WEBP_USE_VSX)

#include <altivec.h>
#include <string.h>

#if defined(__VSX__)

#define VEC_LOADU(off, p) vec_xl((off), (p))
#define VEC_STOREU(v, off, p) vec_xst((v), (off), (p))
#define VEC_MERGEH64(a, b)                                         \
  ((__vector unsigned char)vec_mergeh((__vector signed long long)(a), \
                                      (__vector signed long long)(b)))
#define VEC_MERGEL64(a, b)                                         \
  ((__vector unsigned char)vec_mergel((__vector signed long long)(a), \
                                      (__vector signed long long)(b)))

#else  // AltiVec only

static WEBP_INLINE __vector unsigned char LoadU_VMX(const unsigned char* p) {
  return vec_perm(vec_ld(0, p), vec_ld(15, p), vec_lvsl(0, p));
}

static WEBP_INLINE void StoreU_VMX(__vector unsigned char v, void* p) {
  memcpy(p, &v, 16);
}

// The result takes the vector type matching the pointer, like vec_xl().
#define VEC_LOADU(off, p) \
  ((__typeof__(vec_ld(0, (p))))LoadU_VMX((const unsigned char*)(p) + (off)))
#define VEC_STOREU(v, off, p) \
  StoreU_VMX((__vector unsigned char)(v), (unsigned char*)(p) + (off))

static WEBP_INLINE __vector unsigned char MergeH64_VMX(
    __vector unsigned char a, __vector unsigned char b) {
  const __vector unsigned char k = {0, 1, 2,  3,  4,  5,  6,  7,
                                    16, 17, 18, 19, 20, 21, 22, 23};
  return vec_perm(a, b, k);
}

static WEBP_INLINE __vector unsigned char MergeL64_VMX(
    __vector unsigned char a, __vector unsigned char b) {
  const __vector unsigned char k = {8,  9,  10, 11, 12, 13, 14, 15,
                                    24, 25, 26, 27, 28, 29, 30, 31};
  return vec_perm(a, b, k);
}

#define VEC_MERGEH64(a, b) \
  MergeH64_VMX((__vector unsigned char)(a), (__vector unsigned char)(b))
#define VEC_MERGEL64(a, b) \
  MergeL64_VMX((__vector unsigned char)(a), (__vector unsigned char)(b))

#endif  // __VSX__

#endif  // WEBP_USE_VSX

#endif  // WEBP_DSP_COMMON_VSX_H_
