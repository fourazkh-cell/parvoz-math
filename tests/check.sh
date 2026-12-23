#!/usr/bin/env bash
# bash tests/check.sh p3 [--n 350] : avval tez tekshiruv, keyin to'liq mustaqil tekshiruv
export PYTHONUTF8=1; PY="${PY:-python}"
"$PY" tests/smoke.py "$1" | tail -8 && "$PY" tests/verify.py "$@" 2>&1 | tail -70 | cut -c1-${W:-360}
