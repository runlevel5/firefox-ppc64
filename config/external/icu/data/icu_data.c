/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/. */

/* For assemblers without .incbin, such as the AIX system assembler. */
__attribute__((aligned(16))) const unsigned char ICU_DATA_SYMBOL[] = {
#embed ICU_DATA_FILE
};
