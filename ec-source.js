/*
Agda excerpts from EquaCert v1.0.0, https://doi.org/10.5281/zenodo.24562505
MIT License
Copyright (c) 2026 Xiaoning Bian, Yuan Feng, Sarah Meng Li, and John van de Wetering.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
const EC_CODE = {
  "qubit": {
    "path": "Examples/Independence/Clifford/Syntactics.agda",
    "rows": {
      "ω⁸": [
        75,
        "  ω⁸  : 0 SRel, ω ^ 8            === ε"
      ],
      "H²": [
        76,
        "  H²  : 1 SRel, H • H            === ε"
      ],
      "S⁴": [
        77,
        "  S⁴  : 1 SRel, S ^ 4            === ε"
      ],
      "E": [
        78,
        "  E   : 1 SRel, H • S • H        === ω • S ^ 3 • H • S ^ 3"
      ],
      "CPh": [
        79,
        "  CPh : 2 SRel, CX • S ↑ • CX    === S ↑"
      ],
      "B": [
        80,
        "  B   : 2 SRel, CX • CX↓         === σ • CX"
      ],
      "CZ": [
        81,
        "  CZ  : 2 SRel, H • CX • H       === S ↑ • S • CX • S ^ 3 • CX"
      ],
      "I": [
        82,
        "  I   : 3 SRel, CX • CX ↑ • CX₂₀ === CX ↑ • CX"
      ]
    },
    "mod": "MainTheorems.agda",
    "statement": [
      639,
      "    minimal-complete : ∀ {n} → (n ⊢_===_) IsMinimal × (n ⊢_===_) IsComplete\n    minimal-complete = M.minimal-complete"
    ]
  },
  "qutrit": {
    "path": "Examples/Independence/Qutrit-Clifford/Syntactics.agda",
    "rows": {
      "ω¹²": [
        75,
        "  ω¹² : 0 SRel, ω ^ 12            === ε"
      ],
      "H⁴": [
        76,
        "  H⁴  : 1 SRel, H ^ 4             === ε"
      ],
      "S³": [
        77,
        "  S³  : 1 SRel, S ^ 3             === ε"
      ],
      "E": [
        78,
        "  E   : 1 SRel, S • H • S         === H ^ 3 • S ^ 2 • H ^ 3 • ω"
      ],
      "SS′": [
        79,
        "  SS′ : 1 SRel, S • K • S • K     === K • S • K • S"
      ],
      "CPh": [
        80,
        "  CPh : 2 SRel, CX • S ↑ • K • CX === S ↑ • K"
      ],
      "KC": [
        81,
        "  KC  : 2 SRel, K ↑ • CX          === CX • CX • K ↑"
      ],
      "CZ": [
        82,
        "  CZ  : 2 SRel, H • CX • H ^ 3    === S ↑ • S • CX • S ^ 2 • CX • CX"
      ],
      "B": [
        83,
        "  B   : 2 SRel, σ • CX            === CX • CX↓ • CX↓ • K ↑"
      ],
      "I": [
        84,
        "  I   : 3 SRel, CX • CX ↑ • CX₂₀  === CX ↑ • CX"
      ]
    },
    "mod": "MainTheorems.agda",
    "statement": [
      658,
      "    minimal-complete : ∀ {n} → (n ≤ 2 → (n ⊢_===_) IsMinimal) × (n ⊢_===_) IsComplete\n    minimal-complete = M.minimal-complete"
    ]
  },
  "real": {
    "path": "Examples/Independence/Real-Clifford/Syntactics.agda",
    "rows": {
      "−²": [
        63,
        "  −²  : 0 SRel, neg ^ 2                === ε"
      ],
      "H²": [
        64,
        "  H²  : 1 SRel, H • H                  === ε"
      ],
      "Z²": [
        65,
        "  Z²  : 1 SRel, Z • Z                  === ε"
      ],
      "F": [
        66,
        "  F   : 1 SRel, Z • H • Z • H          === neg • H • Z • H • Z"
      ],
      "CX²": [
        67,
        "  CX² : 2 SRel, CX • CX                === ε"
      ],
      "B": [
        68,
        "  B   : 2 SRel, CX • CX↓               === σ • CX"
      ],
      "ZC": [
        69,
        "  ZC  : 2 SRel, Z • CX • Z             === CX • Z ↑"
      ],
      "CZr": [
        70,
        "  CZr : 2 SRel, H ↑ • H • CX • H ↑ • H === CX↓"
      ],
      "CF": [
        71,
        "  CF  : 2 SRel, CX • H • CX • Z • H    === H • Z • CX • H • CX"
      ],
      "I": [
        72,
        "  I   : 3 SRel, CX • CX ↑ • CX₂₀       === CX ↑ • CX"
      ]
    },
    "mod": "MainTheorems.agda",
    "statement": [
      648,
      "    minimal-complete : ∀ {n} → (n ⊢_===_) IsMinimal × (n ⊢_===_) IsComplete\n    minimal-complete = M.minimal-complete"
    ]
  },
  "ct": {
    "path": "Examples/Independence/Clifford+T/Syntactics.agda",
    "rows": {
      "ω⁸": [
        77,
        "  ω⁸  : 0 SRel, ω ^ 8             === ε"
      ],
      "T⁸": [
        78,
        "  T⁸  : 1 SRel, T ^ 8             === ε"
      ],
      "H²": [
        79,
        "  H²  : 1 SRel, H • H             === ε"
      ],
      "E": [
        80,
        "  E   : 1 SRel, H • S • H         === ω • S ^ 3 • H • S ^ 3"
      ],
      "TX": [
        81,
        "  TX  : 1 SRel, ω • T† • X        === X • T"
      ],
      "CPh": [
        82,
        "  CPh : 2 SRel, CX • T ↑ • CX     === T ↑"
      ],
      "B": [
        83,
        "  B   : 2 SRel, CX • CX↓          === σ • CX"
      ],
      "CZ": [
        84,
        "  CZ  : 2 SRel, H • CX • H        === S ↑ • S • CX • S ^ 3 • CX"
      ],
      "CSH": [
        85,
        "  CSH : 2 SRel, CS • CH₀          === CH₀ • CS"
      ],
      "HT²": [
        86,
        "  HT² : 2 SRel, CH • T • CH₀ • T† === T • CH₀ • T† • CH"
      ],
      "HTH": [
        87,
        "  HTH : 2 SRel, CH₀ • T • CH • CH₀↓ • T ↑ • CH↓ ===\n                CH₀↓ • T ↑ • CH↓ • CH₀ • T • CH"
      ]
    },
    "mod": "MainTheorems.agda",
    "statement": [
      667,
      "    minimal-complete : ∀ {n} → (n ≤ 1 → (n ⊢_===_) IsMinimal) × (n ≤ 2 → (n ⊢_===_) IsComplete)\n    minimal-complete = M.minimal-complete"
    ]
  },
  "cs": {
    "path": "Examples/Independence/Clifford+CS/Syntactics.agda",
    "rows": {
      "ω⁸": [
        75,
        "  ω⁸  : 0 SRel, ω ^ 8                     === ε"
      ],
      "H²": [
        76,
        "  H²  : 1 SRel, H • H                     === ε"
      ],
      "S⁴": [
        77,
        "  S⁴  : 1 SRel, S ^ 4                     === ε"
      ],
      "E": [
        78,
        "  E   : 1 SRel, H • S • H                 === ω • S ^ 3 • H • S ^ 3"
      ],
      "CPh": [
        79,
        "  CPh : 2 SRel, CS • S ↑ • CS • CS • CS   === S ↑"
      ],
      "CSr": [
        80,
        "  CSr : 2 SRel, CS                        === σ • CS • σ"
      ],
      "B": [
        81,
        "  B   : 2 SRel, CX • CX↓                  === σ • CX"
      ],
      "XCS": [
        82,
        "  XCS : 2 SRel, X ↑ • CS                  === CS • CS • CS • X ↑ • S"
      ],
      "CE": [
        83,
        "  CE  : 2 SRel, S ↑ • H ↑ • CS • H ↑ • CS === CS • H ↑ • CS • H ↑ • S ↑"
      ],
      "I": [
        84,
        "  I   : 3 SRel, CX • CX ↑ • CX₂₀          === CX ↑ • CX"
      ],
      "SH₀": [
        85,
        "  SH₀ : 3 SRel, SHˡ 0                     === SHʳ 0"
      ],
      "SH₁": [
        86,
        "  SH₁ : 3 SRel, SHˡ 1                     === SHʳ 1"
      ],
      "SH₂": [
        87,
        "  SH₂ : 3 SRel, SHˡ 2                     === SHʳ 2"
      ],
      "SH₃": [
        88,
        "  SH₃ : 3 SRel, SHˡ 3                     === SHʳ 3"
      ]
    },
    "mod": "MainTheorems.agda",
    "statement": [
      677,
      "    minimal-complete : ∀ {n} → (n ≤ 2 → (n ⊢_===_) IsMinimal) × (n ≤ 3 → (n ⊢_===_) IsComplete)\n    minimal-complete = M.minimal-complete"
    ]
  },
  "cnot": {
    "path": "Examples/Independence/CNOT-Dihedral/Syntactics.agda",
    "rows": {
      "ω⁸": [
        98,
        "  ω⁸  : 0 SRel, ω ^ 8                 === ε"
      ],
      "X²": [
        99,
        "  X²  : 1 SRel, X • X                 === ε"
      ],
      "T⁸": [
        100,
        "  T⁸  : 1 SRel, T ^ 8                 === ε"
      ],
      "TX": [
        101,
        "  TX  : 1 SRel, ω • T† • X            === X • T"
      ],
      "XC": [
        102,
        "  XC  : 2 SRel, CX • X                === X ↑ • CX • X ↑"
      ],
      "B": [
        103,
        "  B   : 2 SRel, CX • CX↓              === σ • CX"
      ],
      "ZC": [
        104,
        "  ZC  : 2 SRel, CX • Z ↑              === Z • CX • Z"
      ],
      "CPh": [
        105,
        "  CPh : 2 SRel, CX • T ↑ • CX         === T ↑"
      ],
      "I": [
        106,
        "  I   : 3 SRel, CX₂₀                  === CX • CX ↑ • CX • CX ↑"
      ],
      "C²T": [
        107,
        "  C²T : 3 SRel, CCT • CCT ===\n                T³ʷ 6 • CT₂₁ ^ 2 • CT₂₀ ^ 2 • CT₁₀ ^ 2"
      ],
      "C³T": [
        109,
        "  C³T : 4 SRel, CX ↑ ↑ • CCT • CX ↑ ↑ ===\n                T⁴ʷ 5 • CT₃₂ ^ 3 • CT₃₁ ^ 3 • CT₃₀ ^ 3 • CT₂₁ ^ 3 •\n                CT₂₀ ^ 3 • CT₁₀ ^ 3 • CCT₃₂₁ • CCT₃₂₀ • CCT₃₁₀ • CCT₂₁₀"
      ]
    },
    "mod": "MainTheorems.agda",
    "statement": [
      686,
      "    minimal-complete : ∀ {n} → (n ⊢_===_) IsMinimal × (n ⊢_===_) IsComplete\n    minimal-complete = M.minimal-complete"
    ]
  },
  "rev": {
    "path": "Examples/Groups/Alt16-RevCir/Theory.agda",
    "rows": {
      "R1": [
        68,
        "  r1 : 1 TRel, X • X                       === ε"
      ],
      "R2": [
        69,
        "  r2 : 2 TRel, CX • X ↑ • CX • X ↑         === X"
      ],
      "R3": [
        70,
        "  r3 : 2 TRel, CX • CX↓ • CX               === Ex"
      ],
      "R4": [
        71,
        "  r4 : 3 TRel, CCX • X ↑ ↑ • CCX • X ↑ ↑   === CX"
      ],
      "R5": [
        72,
        "  r5 : 3 TRel, Ex ↑ • CCX • Ex ↑           === CCX"
      ],
      "R6": [
        73,
        "  r6 : 3 TRel, CX↓ • CCX • CX↓             === CCX↓ • CCX • CCX↓"
      ],
      "R7": [
        74,
        "  r7 : 4 TRel, CCX ↑ • CX • CCX ↑          === CCX₃₂₀ • CX"
      ]
    },
    "mod": "Examples/Groups/Alt16-RevCir/MainTheorem.agda",
    "statement": [
      196,
      "soundᴿ : ∀ {n} {w v : Circuit n} → ⊢ᴿ w ≈ v → ⟦ w ⟧ ≐ ⟦ v ⟧\nsoundᴿ = Th.T-sound\n\ncompleteᴿ : ∀ {w v : Circuit 4} → ⟦ w ⟧ ≐ ⟦ v ⟧ → ⊢ᴿ w ≈ v\ncompleteᴿ = E.completeᵀ"
    ]
  },
  "li": {
    "path": "Examples/Groups/Qutrit-Clifford/Syntactics.agda",
    "rows": {
      "C1": [
        110,
        "  C₁  : n QRel, ν ^ 6 === ε"
      ],
      "C2": [
        113,
        "  C₂  : (₁₊ n) QRel, H ^ 4 === ε"
      ],
      "C3": [
        114,
        "  C₃  : (₁₊ n) QRel, S ^ 3 === ε"
      ],
      "C4": [
        115,
        "  C₄  : (₁₊ n) QRel, H • S • S • H • S • S • H • S • S === ν"
      ],
      "C5": [
        116,
        "  C₅  : (₁₊ n) QRel, S′ • S === S • S′"
      ],
      "C6": [
        119,
        "  C₆  : (₂₊ n) QRel, CZ ^ 3 === ε"
      ],
      "C7": [
        120,
        "  C₇  : (₂₊ n) QRel, SWAP • SWAP === ε"
      ],
      "C8": [
        121,
        "  C₈  : (₂₊ n) QRel, CZ • S ↑ === S ↑ • CZ"
      ],
      "C9": [
        122,
        "  C₉  : (₂₊ n) QRel, CZ • CZ • H ↑ • H ↑ === H ↑ • H ↑ • CZ"
      ],
      "C10": [
        123,
        "  C₁₀ : (₂₊ n) QRel, SWAP • S ↑ === S • SWAP"
      ],
      "C11": [
        124,
        "  C₁₁ : (₂₊ n) QRel, SWAP • H ↑ === H • SWAP"
      ],
      "C12": [
        125,
        "  C₁₂ : (₂₊ n) QRel, SWAP • CZ === CZ • SWAP"
      ],
      "C13": [
        126,
        "  C₁₃ : (₂₊ n) QRel, XC • S ↑ === ωˢ • ωˢ • S′ • S ↑ • CZ • XC"
      ],
      "C14": [
        127,
        "  C₁₄ : (₂₊ n) QRel, XC • CZ === ωˢ • S • S′ • CZ • XC"
      ],
      "C15": [
        130,
        "  C₁₅ : (₃₊ n) QRel, CZ ↑ • CZ === CZ • CZ ↑"
      ],
      "C16": [
        131,
        "  C₁₆ : (₃₊ n) QRel, SWAP ↑ • SWAP • SWAP ↑ === SWAP • SWAP ↑ • SWAP"
      ],
      "C17": [
        132,
        "  C₁₇ : (₃₊ n) QRel, SWAP • SWAP ↑ • CZ === CZ ↑ • SWAP • SWAP ↑"
      ],
      "C18": [
        133,
        "  C₁₈ : (₃₊ n) QRel, CZ • CX ↑ === CZ₀₂ • CX ↑ • CZ"
      ]
    },
    "mod": "MainTheorems.agda",
    "statement": [
      607,
      "  complete : ∀ {n} {w v : Circuit n} → ⟦ w ⟧ ≈ˢ ⟦ v ⟧ → ⊢ w ≈ v\n  complete = M.complete\n\n  sound : ∀ {n} {w v : Circuit n} → ⊢ w ≈ v → ⟦ w ⟧ ≈ˢ ⟦ v ⟧\n  sound = M.sound"
    ]
  },
  "prime": {
    "path": "Examples/Groups/Clifford+MinusOne/Qupit/Figure1/Syntactics.agda",
    "rows": {
      "C0": [
        261,
        "  c0  : n Fig1,  ν ^ (p Nat.+ p) === ε"
      ],
      "C1": [
        264,
        "  c1  : (₁₊ n) Fig1,  S ^ p === ε"
      ],
      "C2": [
        265,
        "  c2  : (₁₊ n) Fig1,  H ^ 2 === M₋₁ • -1ˢ ^ p-1/2"
      ],
      "C3": [
        266,
        "  c3  : ∀ (k : ℤ ₚ) → (₁₊ n) Fig1,  Mg ^ toℕ k === M (g^ k)"
      ],
      "C4": [
        267,
        "  c4  : (₁₊ n) Fig1,\n          Mg • S === Z^ ((₁ + - g) * 1/2 * (g⁻¹ * g⁻¹)) • S^ (g⁻¹ * g⁻¹) • Mg"
      ],
      "C5": [
        269,
        "  c5  : (₁₊ n) Fig1,  S • H • H • S • H • H === H • H • S • H • H • S"
      ],
      "C6": [
        272,
        "  c6  : (₂₊ n) Fig1,  CZ ^ p === ε"
      ],
      "C7": [
        273,
        "  c7  : (₂₊ n) Fig1,  SWAP • SWAP === ε"
      ],
      "C8": [
        274,
        "  c8  : (₂₊ n) Fig1,  CZ • S ↑ === S ↑ • CZ"
      ],
      "C9": [
        275,
        "  c9  : (₂₊ n) Fig1,  CZ • Mg ↑ === Mg ↑ • CZ^ g"
      ],
      "C10": [
        276,
        "  c10 : (₂₊ n) Fig1,  SWAP • S ↑ === S ↓ • SWAP"
      ],
      "C11": [
        277,
        "  c11 : (₂₊ n) Fig1,  SWAP • H ↑ === H ↓ • SWAP"
      ],
      "C12": [
        278,
        "  c12 : (₂₊ n) Fig1,\n          (S ^ p-1) ↑ • (S ^ p-1) ↓ • CX ^ p-1 • S ↓ • CX === CZ"
      ],
      "C13": [
        282,
        "  c13 : (₃₊ n) Fig1,\n          SWAP ↑ • SWAP ↓ • SWAP ↑ === SWAP ↓ • SWAP ↑ • SWAP ↓"
      ],
      "C14": [
        284,
        "  c14 : (₃₊ n) Fig1,  SWAP ↓ • SWAP ↑ • CZ ↓ === CZ ↑ • SWAP ↓ • SWAP ↑"
      ],
      "C15": [
        285,
        "  c15 : (₃₊ n) Fig1,  CZ ↓ • CX ↑ === CIZ • CX ↑ • CZ ↓"
      ]
    },
    "mod": "MainTheorems.agda",
    "statement": [
      281,
      "  complete : ∀ {n} {w v : Circuit n} → ⟦ w ⟧ ≈ᶜ ⟦ v ⟧ → ⊢ w ≈ v\n  complete = M.complete\n\n  sound : ∀ {n} {w v : Circuit n} → ⊢ w ≈ v → ⟦ w ⟧ ≈ᶜ ⟦ v ⟧\n  sound = M.sound"
    ]
  }
};

// Standalone Zoo exercise available offline, including file:// previews.
const EC_PROOF = "{-# OPTIONS --safe --without-K #-}\n\n-- Can we replace R2 without losing completeness?\n-- From this directory run   agda --safe --no-libraries ReplaceR2.agda\n-- Reference: EquaCert, arXiv:2612.27300, Theorem 6.1 and Figure 7.\n--\n-- This standalone exercise checks a rule change. It uses only Agda\n-- builtins. The final two functions TAKE the old soundness and\n-- completeness proofs as arguments. They do not recheck the paper.\n-- Begin at deriveD and recoverR2. Read time from left to right.\n\nmodule ReplaceR2 where\n\nopen import Agda.Builtin.Bool using (Bool; false; true)\nopen import Agda.Builtin.Equality using (_≡_; refl)\nopen import Agda.Builtin.List using (List; []; _∷_)\nopen import Agda.Builtin.Nat using (Nat; suc)\n\n-- 1. Check the two-bit semantics of D. The equation says that a\n-- controlled NOT, an X on its control and a second controlled NOT\n-- act like an X on the target followed by an X on the control.\n\ndata Input : Set where\n  bits : (control target : Bool) → Input\n\nflip : Bool → Bool\nflip false = true\nflip true  = false\n\ncx xc xt : Input → Input\ncx (bits false t) = bits false t\ncx (bits true  t) = bits true (flip t)\nxc (bits c t) = bits (flip c) t\nxt (bits c t) = bits c (flip t)\n\ntruthTable : (s : Input) → cx (xc (cx s)) ≡ xc (xt s)\ntruthTable (bits false false) = refl\ntruthTable (bits false true)  = refl\ntruthTable (bits true  false) = refl\ntruthTable (bits true  true)  = refl\n\n-- 2. At any fixed width, gates refer to wires within that width.\n-- The empty type is used to exclude identical control and target.\n\ndata Empty : Set where\n\ndata Wire : Nat → Set where\n  bottom : ∀ {n} → Wire (suc n)\n  above  : ∀ {n} → Wire n → Wire (suc n)\n\nrecord Placement (n : Nat) : Set where\n  constructor place\n  field\n    control target : Wire n\n    distinct : control ≡ target → Empty\n\nopen Placement\n\n-- Extra n represents any other valid gates, e.g. swaps and Toffoli.\n-- Shared contains all unchanged rules apart from R1, including the\n-- structural equations and every legal instance of R3 through R7.\n-- Rules R1, R2 and D below are also schemas over all legal placements.\n\ndata Version : Set where\n  original replacement : Version\n\nmodule AtWidth (n : Nat) (Extra : Set) where\n  data Gate : Set where\n    X     : Wire n → Gate\n    C     : Placement n → Gate\n    extra : Extra → Gate\n\n  Word = List Gate\n  Rule = Word → Word → Set\n\n  infixr 5 _++_\n  _++_ : Word → Word → Word\n  []       ++ v = v\n  (g ∷ gs) ++ v = g ∷ (gs ++ v)\n\n  -- Expand the hollow control as Xc C Xc.\n  -- R2: C Xc C Xc = Xt.     D: C Xc C = Xt Xc.\n  lhs rhs : Version → Placement n → Word\n  lhs original    p = C p ∷ X (control p) ∷ C p ∷ X (control p) ∷ []\n  lhs replacement p = C p ∷ X (control p) ∷ C p ∷ []\n  rhs original    p = X (target p) ∷ []\n  rhs replacement p = X (target p) ∷ X (control p) ∷ []\n\n  module Proof (Shared : Rule) where\n    infix 4 _⊢_≈_\n    data _⊢_≈_ (r : Version) : Rule where\n      shared : ∀ {u v} → Shared u v → r ⊢ u ≈ v\n      cancel : (i : Wire n) → r ⊢ (X i ∷ X i ∷ []) ≈ []  -- R1\n      use    : (p : Placement n) → r ⊢ lhs r p ≈ rhs r p\n      same   : ∀ {u} → r ⊢ u ≈ u\n      reverse : ∀ {u v} → r ⊢ u ≈ v → r ⊢ v ≈ u\n      chain  : ∀ {u v w} → r ⊢ u ≈ v → r ⊢ v ≈ w → r ⊢ u ≈ w\n      before : ∀ {u v} (g : Gate) → r ⊢ u ≈ v → r ⊢ (g ∷ u) ≈ (g ∷ v)\n      after  : ∀ {u v} → r ⊢ u ≈ v → (w : Word) → r ⊢ (u ++ w) ≈ (v ++ w)\n\n    -- 3. Start here. Insert Xc Xc after C Xc C using R1 backwards,\n    -- then apply R2 to the first four gates, leaving Xc untouched.\n    deriveD : (p : Placement n) →\n      original ⊢ lhs replacement p ≈ rhs replacement p\n    deriveD p =\n      chain (before (C p) (before (X (control p)) (before (C p)\n              (reverse (cancel (control p))))))\n            (after (use p) (X (control p) ∷ []))\n\n    -- Now only D is available. Replace C Xc C, then cancel Xc Xc.\n    -- Try replacing \"control\" in the final line with \"target\".\n    -- Agda will reject that proof because it cancels the wrong gates.\n    recoverR2 : (p : Placement n) →\n      replacement ⊢ lhs original p ≈ rhs original p\n    recoverR2 p =\n      chain (after (use p) (X (control p) ∷ []))\n            (before (X (target p)) (cancel (control p)))\n\n    -- 4. Translate an entire derivation, including rewrites inside\n    -- larger circuits. Only a use of the changed rule needs new work.\n    translate : ∀ {r s} →\n      ((p : Placement n) → s ⊢ lhs r p ≈ rhs r p) →\n      ∀ {u v} → r ⊢ u ≈ v → s ⊢ u ≈ v\n    translate f (shared e)   = shared e\n    translate f (cancel i)   = cancel i\n    translate f (use p)      = f p\n    translate f same         = same\n    translate f (reverse d)  = reverse (translate f d)\n    translate f (chain d e)  = chain (translate f d) (translate f e)\n    translate f (before g d) = before g (translate f d)\n    translate f (after d w)  = after (translate f d) w\n\n    -- Fix the same semantic equality for both presentations.\n    -- For reversible circuits, read Equal u v as equal permutations.\n    -- Any width restriction on the original theorem remains in force.\n    module Transfer (Equal : Rule) where\n      Complete Sound : Version → Set\n      Complete r = ∀ {u v} → Equal u v → r ⊢ u ≈ v\n      Sound    r = ∀ {u v} → r ⊢ u ≈ v → Equal u v\n\n      transferComplete : Complete original → Complete replacement\n      transferComplete old e = translate recoverR2 (old e)\n\n      transferSound : Sound original → Sound replacement\n      transferSound old d = old (translate deriveD d)\n";
