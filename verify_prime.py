"""Finite numerical soundness checks for time-ordered odd-prime circuit equations.

Use verify(rows), where rows are [label, name, width, lhs, rhs]. Every matrix
column is evaluated on both sides, including global phase. This spot-check
does not establish the symbolic results or completeness.
"""
import cmath
import itertools
import math
import re


def _compile(word, width, p, g, k):
    """Compile each word independently into sparse single-column actions."""
    omega = cmath.exp(2j * math.pi / p)
    fourier_scale = cmath.exp(-1j * math.pi * (p - 1) / 4) / math.sqrt(p)
    ops = []
    for token in word.split():
        if token in ('np', 'sign'):
            scalar = (-omega) ** (2 * p) if token == 'np' else (-1) ** ((p - 1) // 2)
            ops.append(('phase', (), scalar))
            continue
        match = re.fullmatch(r'([A-Za-z]+)([0-9]{1,2})', token)
        if not match:
            raise ValueError(f'Unrecognised gate token {token!r}')
        gate, indices = match.groups()
        wires = tuple(map(int, indices))
        two = gate in ('W', 'CX', 'CXi', 'CZ', 'CZp', 'CZg')
        if len(set(wires)) != len(wires) or max(wires) >= width or len(wires) != 1 + two:
            raise ValueError(f'Invalid wire assignment {token!r} for {width} wires')
        if gate == 'H':
            ops.append(('H', wires, fourier_scale))
        elif gate == 'W':
            ops.append(('W', wires, None))
        elif gate in ('CX', 'CXi'):
            ops.append(('CX', wires, 1 if gate == 'CX' else -1))
        elif gate in ('CZ', 'CZp', 'CZg'):
            ops.append(('CZ', wires, {'CZ':1, 'CZp':p, 'CZg':g}[gate]))
        elif gate in ('S', 'Spow', 'Si', 'Sg'):
            ops.append(('S', wires, {'S':1, 'Spow':p, 'Si':-1, 'Sg':pow(g, -2, p)}[gate]))
        elif gate == 'Zg':
            ops.append(('Z', wires, (1 - g) * pow(2 * g * g, -1, p) % p))
        elif gate in ('Mg', 'Mneg', 'Mexp', 'Mgk'):
            if gate == 'Mgk':
                ops.extend([('M', wires, g)] * k)
            else:
                ops.append(('M', wires, {'Mg':g, 'Mneg':-1, 'Mexp':pow(g, k, p)}[gate]))
        else:
            raise ValueError(f'Unknown gate {token!r}')

    phases = tuple(omega ** j for j in range(p))

    def apply(basis):
        state = {basis: 1.0 + 0j}
        for op, wires, param in ops:
            out = {}
            for x, amp in state.items():
                if op == 'phase':
                    out[x] = amp * param
                    continue
                i = wires[0]
                u = x[i]
                if op == 'H':
                    for r in range(p):
                        key = x[:i] + (r,) + x[i+1:]
                        out[key] = out.get(key, 0j) + amp * param * phases[(r * u) % p]
                    continue
                y = list(x)
                if op == 'W':
                    j = wires[1]
                    y[i], y[j] = x[j], u
                elif op == 'CX':
                    j = wires[1]
                    y[j] = (x[j] + param * u) % p
                elif op == 'M':
                    y[i] = (param * u) % p
                elif op == 'S':
                    amp *= phases[(param * (u * (u - 1) // 2)) % p]
                elif op == 'Z':
                    amp *= phases[(param * u) % p]
                elif op == 'CZ':
                    amp *= phases[(param * u * x[wires[1]]) % p]
                out[tuple(y)] = amp
            state = out
        return state
    return apply


def verify(rows):
    """Check all columns for every primitive root and k for p in (3,5,7).

    Return a summary or raise AssertionError with a numerical counterexample.
    """
    rows = list(rows)
    if len(rows) != 16 or len({row[0] for row in rows}) != 16:
        raise AssertionError('Expected 16 rows with distinct rule labels')
    count, columns, worst = 0, 0, 0.0
    for p in (3, 5, 7):
        roots = [g for g in range(1, p) if len({pow(g, i, p) for i in range(p-1)}) == p-1]
        for g, k in itertools.product(roots, range(p)):
            for label, name, width, lhs, rhs in rows:
                info = f'{label} ({name}), p={p}, g={g}, k={k}: {lhs!r} = {rhs!r}'
                if not isinstance(width, int) or not 0 <= width <= 3:
                    raise AssertionError(f'{info}, invalid width {width!r}')
                try:
                    left = _compile(lhs, width, p, g, k)
                    right = _compile(rhs, width, p, g, k)
                except (ValueError, AttributeError) as err:
                    raise AssertionError(f'{info}: {err}') from err
                count += 1
                for x in itertools.product(range(p), repeat=width):
                    a, b = left(x), right(x)
                    columns += 1
                    for y in a.keys() | b.keys():
                        lval, rval = a.get(y, 0j), b.get(y, 0j)
                        err = abs(lval - rval)
                        if not err <= 1e-10:
                            raise AssertionError(
                                f'{info}, input {x}, output {y}, '
                                f'amplitudes {lval} vs {rval}, absolute error {err:.3g}')
                        worst = max(worst, err)
    return dict(rules=len(rows), primes=[3,5,7], instances=count, columns=columns, max_error=worst)
