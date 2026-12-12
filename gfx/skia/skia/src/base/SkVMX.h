/*
 * Use of this source code is governed by a BSD-style license that can be
 * found in the LICENSE file.
 */

#ifndef SkVMX_DEFINED
#define SkVMX_DEFINED

// Loads and stores shared by the PowerPC vector kernels. They use the VSX
// instructions whenever the target has them, and fall back to plain AltiVec
// (VMX) for a pre-VSX baseline such as the PowerPC 970. Nothing is chosen at
// run time: the baseline is whatever the build's -mcpu allows.

#include "include/private/base/SkFeatures.h"

#if defined(SK_CPU_PPC_VMX)

#include <altivec.h>
#include <cstdint>
#include <cstring>

// Load 16 bytes from any address.
static inline __vector unsigned char sk_vmx_loadu(const void* ptr) {
#if defined(__VSX__)
    return vec_xl(0, (const unsigned char*)ptr);
#else
    // The second load takes the block that holds the last byte, so it never
    // touches a page the 16 bytes are not on. (lvsl gives the big-endian
    // permute; SK_CPU_PPC_VMX is only set without VSX on big-endian.)
    const unsigned char* p = (const unsigned char*)ptr;
    return vec_perm(vec_ld(0, p), vec_ld(15, p), vec_lvsl(0, p));
#endif
}

// Store 16 bytes to any address. AltiVec has no unaligned store, and the usual
// emulation rewrites the neighbouring bytes, which another thread may own, so
// go through an aligned temporary. Prefer sk_vmx_store_dst() in a loop.
static inline void sk_vmx_storeu(__vector unsigned char v, void* ptr) {
#if defined(__VSX__)
    vec_xst(v, 0, (unsigned char*)ptr);
#else
    alignas(16) unsigned char tmp[16];
    vec_st(v, 0, tmp);
    memcpy(ptr, tmp, 16);
#endif
}

// Store 16 bytes to a destination that SK_VMX_ALIGN_DST() has walked up to a
// 16-byte boundary. With VSX the address may be anything.
static inline void sk_vmx_store_dst(__vector unsigned char v, void* ptr) {
#if defined(__VSX__)
    vec_xst(v, 0, (unsigned char*)ptr);
#else
    vec_st(v, 0, (unsigned char*)ptr);
#endif
}

// Without VSX, run `step` (which must advance dst and decrement count) until
// dst is 16-byte aligned, so the vector loop that follows can store with
// sk_vmx_store_dst(). Expands to nothing when the target has VSX.
#if defined(__VSX__)
    #define SK_VMX_ALIGN_DST(dst, count, step)
#else
    #define SK_VMX_ALIGN_DST(dst, count, step) \
        while ((count) > 0 && ((uintptr_t)(dst) & 15) != 0) { step; }
#endif

#endif  // SK_CPU_PPC_VMX
#endif  // SkVMX_DEFINED
