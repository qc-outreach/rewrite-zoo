#!/usr/bin/env python3
"""Check both sides of finite circuit equations on every basis vector.

Run python3 verify_rules.py [rules.js]. Gates are applied from left to right,
with wire 0 at the top. Scalars are retained. This numerical test catches
transcription errors. It cannot certify completeness or independence.
"""
from verify_prime import verify
import cmath
import itertools
import json
import math
import re
import sys
from collections import defaultdict
from pathlib import Path

TOLERANCE = 1e-10


def root(order, power=1):
    return cmath.exp(1j * math.tau * (power % order) / order)


def parse(token, width, d, li=False):
    # Li et al. (2025), Definition 2.4 and Figure 5, use different phases
    # from Blake's qutrit presentation, including a distinct scalar.
    if li:
        scalar = re.fullmatch(r"([wn])(\d*)", token)
        if scalar:
            phase = root(3) if scalar[1] == "w" else -root(3)
            return ("scalar", (), phase ** int(scalar[2] or 1))
        if not re.fullmatch(r"(H|S|Sp)[0-9]|(CZ|CX|W)[0-9]{2}", token):
            raise ValueError(f"unsupported Li et al. gate {token!r}")
    scalar = re.fullmatch(r"([wm])(\d*)", token)
    if scalar:
        order = 2 if scalar[1] == "m" else (12 if d == 3 else 8)
        return ("scalar", (), root(order, int(scalar[2] or 1)))

    match = re.fullmatch(r"([Co]*)(H|X|Z|S|Sd|Sp|T|Td|K|W|P)([0-9]+)", token)
    if not match:
        raise ValueError(f"unrecognised gate {token!r}")
    controls, gate, indices = match.groups()
    wires = tuple(map(int, indices))
    if gate == "P":
        if controls or len(wires) not in (2, 3):
            raise ValueError(f"invalid parity gate {token!r}")
    elif len(wires) != len(controls) + (2 if gate == "W" else 1):
        raise ValueError(f"wrong wire count for {token!r}")
    if len(wires) != len(set(wires)) or max(wires) >= width:
        raise ValueError(f"invalid wires for {token!r} in a {width}-wire circuit")
    if d == 3 and not li and not (token.startswith("CX") or (not controls and gate in "HSKW")):
        raise ValueError(f"unsupported qutrit gate {token!r}")
    if d == 2 and gate in ("K", "Sp"):
        raise ValueError(f"unsupported qubit gate {token!r}")
    if li and gate in ("H", "S", "Sp", "Z", "W"):
        gate = "li" + gate
    return (gate, wires, controls)


def apply_gate(state, operation, d):
    gate, wires, controls = operation
    if gate == "scalar":
        return {bits: amp * controls for bits, amp in state.items()}

    result = defaultdict(complex)
    target = wires[-1]
    for bits, amp in state.items():
        # A controlled qutrit addition uses the entire control value.
        if d == 2 and any(bits[i] != int(c == "C") for i, c in zip(wires, controls)):
            result[bits] += amp
            continue
        x = bits[target]
        if gate in ("W", "liW"):
            # With H = iF, the word in Li et al. Figure 5 (D6)
            # gives the negative of the ordinary wire permutation.
            if gate == "liW":
                amp = -amp
            other = wires[-2]
            out = list(bits)
            out[other], out[target] = x, bits[other]
            result[tuple(out)] += amp
        elif gate == "P":
            parity = sum(bits[i] for i in wires) % 2
            result[bits] += amp * root(8, parity)
        elif gate == "liZ":  # CZ acts by the phase ω^(xy).
            result[bits] += amp * root(3, bits[wires[0]] * x)
        elif gate in ("liS", "liSp"):
            fixed = 2 if gate == "liS" else 1
            result[bits] += amp * root(3, int(x != fixed))
        elif gate in ("H", "liH"):
            if gate == "liH":
                amp *= 1j
            for y in range(d):
                out = bits[:target] + (y,) + bits[target + 1:]
                result[out] += amp * root(d, x * y) / math.sqrt(d)
        elif gate in ("X", "K"):
            y = -x if gate == "K" else x + (bits[wires[0]] if d == 3 else 1)
            out = bits[:target] + (y % d,) + bits[target + 1:]
            result[out] += amp
        elif d == 3:  # S = diag(1, 1, exp(2πi/3))
            result[bits] += amp * root(3, x * (x - 1) // 2)
        else:
            power = {"T": 1, "Td": -1, "S": 2, "Sd": -2, "Z": 4}[gate]
            result[bits] += amp * root(8, power * x)
    return result


def column(basis, gates, d):
    state = {basis: 1.0}
    for operation in gates:
        state = apply_gate(state, operation, d)
    return state


def check(row, d, li=False):
    if not isinstance(row, list) or len(row) != 5:
        raise ValueError("expected [label, name, wire count, left side, right side]")
    label, name, width, left, right = row
    if not all(isinstance(s, str) for s in (label, name, left, right)):
        raise ValueError("label, name and both circuit words must be strings")
    if type(width) is not int or not 0 <= width <= 10:
        raise ValueError("wire count must be an integer from 0 to 10 (single-digit indices)")
    lhs = [parse(token, width, d, li) for token in left.split()]
    rhs = [parse(token, width, d, li) for token in right.split()]
    for basis in itertools.product(range(d), repeat=width):
        a, b = column(basis, lhs, d), column(basis, rhs, d)
        for out in sorted(a.keys() | b.keys()):
            x, y = a.get(out, 0), b.get(out, 0)
            if abs(x - y) > TOLERANCE:
                raise ValueError(f"input {basis}, output {out}: {x:.7g} != {y:.7g}")


def main(path):
    data = json.loads(path.read_text(encoding="utf-8").strip().removeprefix("const RULES = ").removesuffix(";"))
    if not isinstance(data, dict) or not data:
        raise ValueError("expected an object containing at least one family")
    total = failures = 0
    for family, rows in data.items():
        if not isinstance(rows, list) or not rows:
            raise ValueError(f"{family}: expected a nonempty array of equations")
        if family == "prime":
            print("Odd primes", verify(rows))
            continue
        d = 3 if family in ("qutrit", "li") else 2
        for index, row in enumerate(rows, start=1):
            total += 1
            try:
                check(row, d, family == "li")
            except ValueError as error:
                failures += 1
                label = row[0] if isinstance(row, list) and row else "?"
                print(f"{family} #{index} ({label}): {error}", file=sys.stderr)
    if failures:
        raise ValueError(f"{failures} of {total} equations failed")
    print(f"Checked {total} fixed-dimension equations on all basis inputs, including global phase.")


if __name__ == "__main__":
    try:
        main(Path(sys.argv[1] if len(sys.argv) > 1 else "rules.js"))
    except (OSError, ValueError) as error:
        sys.exit(f"Verification failed: {error}")
