# Notes inventory

One row per item of the lecture notes (`dist/Lecture_Notes.pdf`, built from `notes/src/cN.js`). A deck is complete when every row of its chapter has at least one slide. Written by `inventory.py`; rerun it after the notes change.

Page is the PDF page. Line is the line in `notes/src/cN.js`. Steps is the number of rows of a worked example or derivation. A page marked `?` was not found automatically and repeats the previous item's page: check it by hand.

## Chapter 1

| # | Kind | Item | Page | Line | Steps |
| --- | --- | --- | --- | --- | --- |
| 1.1 | Chapter | 1 The mathematics of quantum states | 9 | c1:206 |  |
| 1.2 | Box (ok) | The four constructions | 9 | c1:212 |  |
| 1.3 | Section | 1.1 Vectors, dual vectors and the inner product | 9 | c1:215 |  |
| 1.4 | Formula | a qubit state | 9 | c1:219 |  |
| 1.5 | Example | Example 1.1 · normalising a ket | 9 | c1:222 | 7 |
| 1.6 | Box (warn) | What a superposition is not | 10 | c1:231 |  |
| 1.7 | Formula | the inner product | 10 | c1:235 |  |
| 1.8 | Example | Derivation 1.1 · swapping the arguments conjugates the inner product | 10 | c1:238 | 3 |
| 1.9 | Example | Example 1.2 · an overlap, with the conjugate in the right place | 11 | c1:243 | 6 |
| 1.10 | Box (err) | The mistake this section exists to stop | 11 | c1:251 |  |
| 1.11 | Example | Derivation 1.1 · the Cauchy–Schwarz inequality | 12 | c1:255 | 3 |
| 1.12 | Figure | The squared overlap of $\|0\rangle$ with the family $\|\psi(\theta)\rangle=\cos(\theta/2)… | 12 | c1:260 |  |
| 1.13 | Example | Example 1.3 · a change of basis | 13 | c1:268 | 7 |
| 1.14 | Section | 1.2 Amplitude, phase and interference | 13 | c1:278 |  |
| 1.15 | Formula | modulus and phase | 14 | c1:282 |  |
| 1.16 | Example | Derivation 1.2 · the squared modulus, and a product in polar form | 14 | c1:285 | 3 |
| 1.17 | Figure | A complex number and its conjugate. Conjugation is a reflection in the real axis. It is n… | 15 | c1:291 |  |
| 1.18 | Figure | After one Hadamard, $\|+\rangle$ and $\|-\rangle$ give opposite certain answers. Before t… | 15 | c1:292 |  |
| 1.19 | Box (err) | Where the phase gets lost | 15 | c1:294 |  |
| 1.20 | Formula | a global phase is not physical | 15 | c1:298 |  |
| 1.21 | Example | Example 1.4 · a relative phase through a Hadamard | 16 | c1:304 | 7 |
| 1.22 | Box (ok) | The rule to carry forward | 16 | c1:313 |  |
| 1.23 | Section | 1.3 Outer products and projectors | 16 | c1:316 |  |
| 1.24 | Formula | the outer product | 16 | c1:320 |  |
| 1.25 | Example | Derivation 1.3 · how an outer product acts on a vector | 17 | c1:323 | 3 |
| 1.26 | Table | Written / Shape / What it is | 17 | c1:328 | 3 |
| 1.27 | Example | Derivation 1.3 · what a projector does to a vector | 17 | c1:339 | 3 |
| 1.28 | Formula | the resolution of the identity | 18 | c1:346 |  |
| 1.29 | Example | Derivation 1.3 · the resolution of the identity | 18 | c1:349 | 3 |
| 1.30 | Section | 1.4 Building an orthonormal basis | 19 | c1:355 |  |
| 1.31 | Formula | Gram–Schmidt | 19 | c1:359 |  |
| 1.32 | Figure | One step of the procedure. The amber arrow is the part of $v_2$ that already lies along $… | 19 | c1:362 |  |
| 1.33 | Figure | How many digits of orthogonality survive three vectors in space, against how nearly paral… | 19 | c1:363 |  |
| 1.34 | Example | Example 1.5 · two vectors in the plane | 19 | c1:365 | 7 |
| 1.35 | Example | Example 1.6 · Gram–Schmidt in three dimensions | 20 | c1:374 | 9 |
| 1.36 | Box (warn) | Where it breaks on a computer | 21 | c1:385 |  |
| 1.37 | Section | 1.5 The tensor product | 21 | c1:388 |  |
| 1.38 | Formula | the tensor product of two columns | 21 | c1:392 |  |
| 1.39 | Box (err) | The convention that fails silently | 21 | c1:395 |  |
| 1.40 | Example | Derivation 1.5 · inner products and operators on product states | 21 | c1:397 | 3 |
| 1.41 | Figure | Why the count doubles. Each new qubit gives every basis string of the register two contin… | 22 | c1:404 |  |
| 1.42 | Example | Example 1.7 · storing a register | 22 | c1:406 | 7 |
| 1.43 | Box (ok) | And what the size does not buy | 23 | c1:415 |  |
| 1.44 | Section | 1.6 Hermitian and unitary operators | 23 | c1:418 |  |
| 1.45 | Example | Derivation 1.6 · the adjoint | 23 | c1:422 | 3 |
| 1.46 | Example | Example 1.8 · a Hermitian matrix diagonalised | 24 | c1:433 | 9 |
| 1.47 | Formula | unitary | 25 | c1:446 |  |
| 1.48 | Box (warn) | A determinant of modulus one is not enough | 25 | c1:449 |  |
| 1.49 | Example | Derivation 1.6 · the column test and the eigenvalues of a unitary | 25 | c1:451 | 3 |
| 1.50 | Formula | a Pauli rotation | 26 | c1:458 |  |
| 1.51 | Example | Derivation 1.6 · the closed form of a Pauli exponential | 26 | c1:460 | 3 |
| 1.52 | Figure | The two factors $\cos(\theta/2)$ and $\sin(\theta/2)$ over two full turns. At $\theta=2\p… | 27 | c1:465 |  |
| 1.53 | Example | Derivation 1.6 · the half angle | 27 | c1:467 | 3 |
| 1.54 | Section | 1.7 The spectral theorem and functions of an operator | 28 | c1:475 |  |
| 1.55 | Example | Derivation 1.7 · why an eigenvalue makes the determinant vanish | 28 | c1:479 | 2 |
| 1.56 | Formula | the spectral decomposition | 28 | c1:485 |  |
| 1.57 | Example | Derivation 1.7 · the spectral decomposition | 29 | c1:488 | 3 |
| 1.58 | Formula | a function of an operator | 29 | c1:495 |  |
| 1.59 | Example | Derivation 1.7 · a function of an operator | 29 | c1:498 | 3 |
| 1.60 | Example | Example 1.9 · a spectral decomposition end to end | 30 | c1:503 | 8 |
| 1.61 | Box (err) | A function of an operator is never applied entry by entry | 31 | c1:513 |  |
| 1.62 | Section | 1.8 Dirac notation | 31 | c1:516 |  |
| 1.63 | Table | Written / Once a basis is chosen / What it is | 31 | c1:520 | 6 |
| 1.64 | Example | Example 1.10 · an operator in Dirac notation | 32 | c1:530 | 7 |
| 1.65 | Section | 1.9 Functions as vectors | 32 | c1:540 |  |
| 1.66 | Formula | the function-space inner product | 32 | c1:544 |  |
| 1.67 | Example | Derivation 1.9 · inner products of functions | 33 | c1:547 | 3 |
| 1.68 | Formula | completeness, Parseval and truncation | 33 | c1:554 |  |
| 1.69 | Example | Derivation 1.9 · Parseval and the truncation error | 33 | c1:557 | 3 |
| 1.70 | Box (err) | Two tests that a plot cannot replace | 34 | c1:562 |  |
| 1.71 | Section | 1.10 Summary | 34 | c1:565 |  |
| 1.72 | Box (ok) | Six lines to be able to write without looking | 34 | c1:577 |  |
| 1.73 | Box (err) | Four errors that cost a whole question | 35 | c1:579 |  |

## Chapter 2

| # | Kind | Item | Page | Line | Steps |
| --- | --- | --- | --- | --- | --- |
| 2.1 | Chapter | 2 States, measurement and dynamics | 36 | c2:108 |  |
| 2.2 | Box (ok) | Evolution and measurement | 36 | c2:114 |  |
| 2.3 | Section | 2.1 The Born rule | 36 | c2:117 |  |
| 2.4 | Formula | the Born rule | 36 | c2:121 |  |
| 2.5 | Example | Derivation 2.1 · Born probabilities are a distribution | 36 | c2:124 | 3 |
| 2.6 | Box (err) | The modulus, not the square | 37 | c2:129 |  |
| 2.7 | Example | Example 2.1 · Born probabilities | 37 | c2:131 | 6 |
| 2.8 | Formula | passive coordinates against an active transformation | 38 | c2:141 |  |
| 2.9 | Figure | The state of Example 2.2, read by three different instruments. The three groups are the e… | 38 | c2:144 |  |
| 2.10 | Example | Example 2.2 · one state, three bases | 38 | c2:146 | 7 |
| 2.11 | Box (warn) | And what a change of basis costs | 39 | c2:155 |  |
| 2.12 | Example | Derivation 2.1 · the best guess between two states | 39 | c2:159 | 4 |
| 2.13 | Section | 2.2 Projective measurement | 40 | c2:166 |  |
| 2.14 | Formula | a projective measurement | 40 | c2:170 |  |
| 2.15 | Example | Derivation 2.2 · projector probabilities are a distribution | 40 | c2:173 | 3 |
| 2.16 | Formula | the update rule | 41 | c2:180 |  |
| 2.17 | Example | Example 2.3 · a degenerate reading | 41 | c2:183 | 7 |
| 2.18 | Example | Example 2.4 · three measurements in a row | 41 | c2:192 | 7 |
| 2.19 | Formula | a POVM gives probabilities and an instrument gives the state | 42 | c2:203 |  |
| 2.20 | Example | Example 2.5 · a readout that sometimes lies | 42 | c2:206 | 7 |
| 2.21 | Box (warn) | Inverting the calibration is not free | 43 | c2:215 |  |
| 2.22 | Section | 2.3 Observables | 43 | c2:218 |  |
| 2.23 | Formula | expectation and variance | 43 | c2:222 |  |
| 2.24 | Example | Derivation 2.3 · the sandwich is the mean | 44 | c2:225 | 3 |
| 2.25 | Figure | A qubit observable with outcomes $-1$ and $+1$, and the mean of many readings. The instru… | 44 | c2:231 |  |
| 2.26 | Figure | The mean and the spread of $Z$ over the family $\cos(\theta/2)\|0\rangle+\sin(\theta/2)\|… | 44 | c2:232 |  |
| 2.27 | Example | Example 2.6 · a spread computed two ways | 44 | c2:234 | 7 |
| 2.28 | Box (err) | An expectation value is not a reading | 45 | c2:243 |  |
| 2.29 | Section | 2.4 Compatibility and uncertainty | 45 | c2:246 |  |
| 2.30 | Example | Derivation 2.4 · a shared eigenbasis means the commutator vanishes | 45 | c2:250 | 3 |
| 2.31 | Formula | the Robertson relation | 46 | c2:257 |  |
| 2.32 | Example | Derivation 2.4 · the Robertson relation | 46 | c2:260 | 4 |
| 2.33 | Example | Example 2.7 · checking the bound | 47 | c2:266 | 7 |
| 2.34 | Box (err) | It is not about clumsy instruments | 47 | c2:275 |  |
| 2.35 | Section | 2.5 The Pauli algebra | 48 | c2:278 |  |
| 2.36 | Table | Observable / $+1$ eigenstate / $-1$ eigenstate | 48? | c2:282 | 3 |
| 2.37 | Example | Derivation 2.5 · the eigenvalues of a Pauli operator | 48 | c2:289 | 3 |
| 2.38 | Formula | the Pauli product rule | 49 | c2:296 |  |
| 2.39 | Example | Example 2.8 · products without matrices | 49 | c2:299 | 7 |
| 2.40 | Formula | a measurement along a direction | 50 | c2:310 |  |
| 2.41 | Example | Derivation 2.5 · a measurement along a direction | 50 | c2:313 | 3 |
| 2.42 | Example | Example 2.9 · a tilted instrument | 50 | c2:318 | 7 |
| 2.43 | Section | 2.6 Dynamics | 51 | c2:328 |  |
| 2.44 | Formula | coordinate representation and a free particle | 51 | c2:332 |  |
| 2.45 | Example | Derivation 2.6 · the commutator of position and momentum | 51 | c2:335 | 3 |
| 2.46 | Formula | the infinite square well | 52 | c2:342 |  |
| 2.47 | Example | Derivation 2.6 · the infinite square well | 52 | c2:345 | 4 |
| 2.48 | Formula | closed-system evolution | 53 | c2:353 |  |
| 2.49 | Example | Derivation 2.6 · the exponential solves the equation and keeps the length | 53 | c2:356 | 3 |
| 2.50 | Figure | A qubit started in $\|+\rangle$ under $H=\tfrac{\omega}{2}Z$, watched in the $X$ basis. T… | 54 | c2:363 |  |
| 2.51 | Example | Example 2.10 · a beat in the X basis | 54 | c2:365 | 7 |
| 2.52 | Formula | a driven qubit | 55 | c2:376 |  |
| 2.53 | Example | Example 2.11 · a detuned pulse | 55 | c2:379 | 7 |
| 2.54 | Figure | The axis the drive turns the qubit about, for four detunings at one drive strength. On re… | 56 | c2:389 |  |
| 2.55 | Figure | The standard error of an estimated probability against the shot count, on decade axes. Th… | 56 | c2:390 |  |
| 2.56 | Box (warn) | Where a gate error comes from | 56 | c2:392 |  |
| 2.57 | Section | 2.7 Finite shots | 56 | c2:395 |  |
| 2.58 | Formula | the cost of a measurement | 56 | c2:399 |  |
| 2.59 | Example | Derivation 2.7 · the standard error of a shot fraction | 56 | c2:402 | 3 |
| 2.60 | Example | Example 2.12 · planning the shot count | 57 | c2:407 | 7 |
| 2.61 | Box (err) | Sampling error is not noise | 58 | c2:416 |  |
| 2.62 | Section | 2.8 Summary | 58 | c2:419 |  |
| 2.63 | Box (err) | Four errors that cost a whole question | 58 | c2:430 |  |
| 2.64 | Box (ok) | What comes next | 58 | c2:432 |  |

## Chapter 3

| # | Kind | Item | Page | Line | Steps |
| --- | --- | --- | --- | --- | --- |
| 3.1 | Chapter | 3 Mixed states and entanglement | 59 | c3:146 |  |
| 3.2 | Section | 3.1 The density operator | 59 | c3:153 |  |
| 3.3 | Formula | the density operator | 59 | c3:157 |  |
| 3.4 | Example | Derivation 3.1 · the density matrix of a pure state | 59 | c3:160 | 3 |
| 3.5 | Formula | which matrices are physical | 60 | c3:167 |  |
| 3.6 | Example | Derivation 3.1 · positivity of a qubit matrix | 60 | c3:170 | 4 |
| 3.7 | Figure | Every one-qubit matrix with a real coherence, drawn as a point. The shaded half disc is t… | 61 | c3:176 |  |
| 3.8 | Box (err) | Two tests are not three | 62 | c3:178 |  |
| 3.9 | Formula | every prediction, from one trace | 62 | c3:182 |  |
| 3.10 | Example | Derivation 3.1 · the trace formula for a mean | 62 | c3:185 | 4 |
| 3.11 | Example | Example 3.1 · one matrix, three preparations | 63 | c3:191 | 8 |
| 3.12 | Box (warn) | Where this is misread | 64 | c3:201 |  |
| 3.13 | Section | 3.2 Purity and the ball of states | 64 | c3:204 |  |
| 3.14 | Formula | purity | 64 | c3:208 |  |
| 3.15 | Example | Derivation 3.2 · the entry formula and the two bounds | 64 | c3:211 | 3 |
| 3.16 | Formula | a qubit state as a vector | 65 | c3:218 |  |
| 3.17 | Example | Derivation 3.2 · purity and eigenvalues from the Bloch vector | 65 | c3:221 | 3 |
| 3.18 | Figure | A flat cross-section through the ball of qubit states. A pure state reaches the rim, a mi… | 66 | c3:226 |  |
| 3.19 | Box (err) | The centre is not half way between $\|0\rangle$ and $\|1\rangle$ | 66 | c3:228 |  |
| 3.20 | Section | 3.3 Quantum channels | 66 | c3:231 |  |
| 3.21 | Formula | a channel in Kraus form | 66 | c3:235 |  |
| 3.22 | Example | Derivation 3.3 · the trace is kept, and a bit flip term by term | 67 | c3:238 | 4 |
| 3.23 | Formula | amplitude damping | 67 | c3:246 |  |
| 3.24 | Example | Derivation 3.3 · amplitude damping entry by entry | 68 | c3:249 | 3 |
| 3.25 | Example | Example 3.2 · damping a superposition | 68 | c3:254 | 7 |
| 3.26 | Formula | the phase-flip channel | 69 | c3:263 |  |
| 3.27 | Example | Derivation 3.3 · dephasing entry by entry | 69 | c3:266 | 3 |
| 3.28 | Figure | The upper population and the coherence of $\|{+}\rangle$ under amplitude damping. The pop… | 70 | c3:272 |  |
| 3.29 | Figure | The same two quantities under the phase-flip channel. The populations are a flat line at … | 70 | c3:273 |  |
| 3.30 | Box (warn) | Decoherence is basis-dependent and often misstated | 70 | c3:275 |  |
| 3.31 | Section | 3.4 Relaxation and dephasing | 70 | c3:278 |  |
| 3.32 | Formula | the two decays, and the inequality between them | 70 | c3:282 |  |
| 3.33 | Example | Derivation 3.4 · the rate formula for T2 | 70 | c3:285 | 4 |
| 3.34 | Figure | The population $\rho_{11}$ and the coherence $\|\rho_{01}\|$ against time, in units of $T… | 71 | c3:291 |  |
| 3.35 | Box (warn) | $T_{2}$ and $T_{2}^{*}$ are different measurements | 71? | c3:293 |  |
| 3.36 | Section | 3.5 Composite systems and the partial trace | 72 | c3:296 |  |
| 3.37 | Formula | the ordering this course fixes | 72 | c3:300 |  |
| 3.38 | Example | Derivation 3.5 · the product of two qubit states | 72 | c3:303 | 3 |
| 3.39 | Formula | the partial trace | 72 | c3:310 |  |
| 3.40 | Example | Example 3.3 · one qubit of a Bell pair | 73 | c3:313 | 9 |
| 3.41 | Example | Derivation 3.5 · the purity of a pure pair and of its halves | 74 | c3:324 | 4 |
| 3.42 | Box (ok) | A working definition of entanglement | 75 | c3:330 |  |
| 3.43 | Box (warn) | A partial trace cannot be undone | 75 | c3:332 |  |
| 3.44 | Section | 3.6 Separability and the Schmidt decomposition | 75 | c3:335 |  |
| 3.45 | Formula | the amplitude test, and the general form | 75 | c3:339 |  |
| 3.46 | Example | Derivation 3.6 · the product test | 75 | c3:342 | 3 |
| 3.47 | Example | Derivation 3.6 · the reduced states from the Schmidt form | 76 | c3:347 | 3 |
| 3.48 | Example | Example 3.4 · a Schmidt decomposition by hand | 77 | c3:354 | 8 |
| 3.49 | Box (err) | Two things to state before reshaping | 77 | c3:364 |  |
| 3.50 | Section | 3.7 Entropy | 78 | c3:367 |  |
| 3.51 | Formula | entanglement entropy | 78 | c3:371 |  |
| 3.52 | Example | Derivation 3.6 · the entropy at its two ends, and one value between | 78 | c3:374 | 3 |
| 3.53 | Figure | The squared Schmidt coefficients $\lambda_{1}=\cos^{2}\theta$ and $\lambda_{2}=\sin^{2}\t… | 79 | c3:380 |  |
| 3.54 | Figure | The entanglement entropy of a two-term Schmidt spectrum, against $\lambda_{1}$, with $\la… | 79 | c3:381 |  |
| 3.55 | Section | 3.8 Bell correlations | 79 | c3:384 |  |
| 3.56 | Formula | the Bell states, and the correlations of one of them | 79 | c3:388 |  |
| 3.57 | Example | Derivation 3.7 · the three correlations of a Bell state | 79 | c3:391 | 3 |
| 3.58 | Formula | the CHSH combination and its classical bound | 80 | c3:398 |  |
| 3.59 | Example | Derivation 3.7 · the classical bound | 80 | c3:401 | 3 |
| 3.60 | Example | Derivation 3.7 · the correlation for two measurement directions | 81 | c3:406 | 3 |
| 3.61 | Example | Example 3.5 · reaching 2√2 | 81 | c3:411 | 7 |
| 3.62 | Figure | The CHSH value for $\|\Phi^{+}\rangle$ with $A_{0}=Z$, $A_{1}=X$, and the other party\u20… | 82 | c3:420 |  |
| 3.63 | Box (err) | What is refuted, exactly | 82 | c3:422 |  |
| 3.64 | Example | Example 3.6 · a measurement nobody hears about | 83 | c3:426 | 7 |
| 3.65 | Box (ok) | Where the correlation actually appears | 83 | c3:435 |  |
| 3.66 | Section | 3.9 Summary | 83 | c3:438 |  |
| 3.67 | Box (err) | Four errors that cost a whole question | 84 | c3:448 |  |
| 3.68 | Box (ok) | What comes next | 84 | c3:450 |  |

## Chapter 4

| # | Kind | Item | Page | Line | Steps |
| --- | --- | --- | --- | --- | --- |
| 4.1 | Chapter | 4 The Bloch sphere and quantum gates | 85 | c4:211 |  |
| 4.2 | Box (warn) | The picture is for one qubit and stops there | 85 | c4:217 |  |
| 4.3 | Section | 4.1 The Bloch sphere | 85 | c4:220 |  |
| 4.4 | Formula | a pure qubit state, and the point it names | 85 | c4:224 |  |
| 4.5 | Example | Derivation 4.1 · the Bloch vector from the two angles | 86 | c4:227 | 3 |
| 4.6 | Figure | One state on the sphere. The plane of the page is the $x$–$z$ plane and is drawn undistor… | 87 | c4:234 |  |
| 4.7 | Figure | The six states. The frame is isotropic, so the $x$ and $z$ axes really are at right angle… | 87 | c4:238 |  |
| 4.8 | Formula | the overlap of two pure states, from the angle between their vectors | 88 | c4:242 |  |
| 4.9 | Example | Derivation 4.1 · the overlap from the angle between two vectors | 88 | c4:245 | 3 |
| 4.10 | Box (err) | Right angles on the sphere are not orthogonality | 88 | c4:250 |  |
| 4.11 | Figure | The overlap against the angle on the sphere. It is one half at a right angle and reaches … | 89 | c4:252 |  |
| 4.12 | Example | Example 4.1 · from angles to numbers | 89 | c4:254 | 7 |
| 4.13 | Example | Example 4.2 · placing a state on the sphere | 90 | c4:263 | 7 |
| 4.14 | Subsection | Global phase, relative phase and the double cover | 90 | c4:273 |  |
| 4.15 | Formula | the two phases, drawn apart | 90 | c4:277 |  |
| 4.16 | Example | Derivation 4.2 · what each phase does to the Bloch vector | 91 | c4:280 | 3 |
| 4.17 | Formula | a full turn is not the identity | 91 | c4:287 |  |
| 4.18 | Figure | A turn about the state's own axis. For $\|0\rangle$ the overlap is $\langle0\|R_{z}(\alph… | 92 | c4:290 |  |
| 4.19 | Box (err) | "A rotation by $2\pi$ does nothing" is false for a gate | 92 | c4:292 |  |
| 4.20 | Example | Example 4.3 · a controlled full turn | 92 | c4:294 | 7 |
| 4.21 | Section | 4.2 Single-qubit gates as rotations | 93 | c4:304 |  |
| 4.22 | Formula | the rotation operator | 93 | c4:308 |  |
| 4.23 | Box (warn) | The angle in the matrix is half the angle on the sphere | 93 | c4:311 |  |
| 4.24 | Example | Example 4.4 · a quarter turn about x | 93 | c4:313 | 6 |
| 4.25 | Figure | A rotation about a tilted axis. The vector is carried round the amber circle keeping its … | 94 | c4:321 |  |
| 4.26 | Formula | the Pauli gates | 94 | c4:325 |  |
| 4.27 | Formula | the Hadamard, and what a half turn about a diagonal does | 95 | c4:330 |  |
| 4.28 | Example | Derivation 4.3 · how the Hadamard conjugates the Paulis | 95 | c4:333 | 3 |
| 4.29 | Example | Example 4.5 · a Hadamard on a Y state | 95 | c4:338 | 7 |
| 4.30 | Box (err) | The Hadamard does not create superpositions | 96 | c4:347 |  |
| 4.31 | Figure | The axis of the Hadamard sits at $45^{\circ}$ between $x$ and $z$, and the half turn abou… | 96 | c4:350 |  |
| 4.32 | Figure | The equator seen from above, with $\|{+}\rangle$ carried round by $T$, by $S$ and by $Z$.… | 96 | c4:351 |  |
| 4.33 | Formula | the phase gates | 97 | c4:355 |  |
| 4.34 | Example | Derivation 4.3 · the phase gates as turns about z | 97 | c4:358 | 3 |
| 4.35 | Box (warn) | A phase gate does nothing to a computational-basis state | 97 | c4:363 |  |
| 4.36 | Section | 4.3 Composing gates | 97 | c4:366 |  |
| 4.37 | Formula | the order a circuit multiplies in | 98 | c4:370 |  |
| 4.38 | Example | Example 4.6 · three gates in a row | 98 | c4:373 | 8 |
| 4.39 | Formula | the Euler decomposition, and the same gate as one matrix | 99 | c4:385 |  |
| 4.40 | Example | Derivation 4.4 · the U gate from the ZYZ product | 99 | c4:388 | 3 |
| 4.41 | Example | Example 4.7 · the Euler form of the Hadamard | 100 | c4:395 | 7 |
| 4.42 | Example | Example 4.8 · the Y gate as a U gate | 100 | c4:404 | 6 |
| 4.43 | Box (err) | The phase is not optional when the gate is controlled | 101 | c4:412 |  |
| 4.44 | Section | 4.4 Reversible embeddings | 101 | c4:415 |  |
| 4.45 | Formula | the reversible embeddings | 101 | c4:419 |  |
| 4.46 | Example | Example 4.9 · a reversible half adder | 101 | c4:422 | 7 |
| 4.47 | Box (def) | Erasing a bit costs energy, and that is not a metaphor | 102 | c4:431 |  |
| 4.48 | Formula | compute, copy out, uncompute | 102 | c4:435 |  |
| 4.49 | Example | Example 4.10 · a dirty ancilla | 102 | c4:438 | 7 |
| 4.50 | Box (err) | A dirty ancilla destroys an algorithm silently | 103 | c4:447 |  |
| 4.51 | Section | 4.5 Two-qubit gates | 103 | c4:450 |  |
| 4.52 | Formula | a one-qubit gate on a named qubit of a pair | 104 | c4:454 |  |
| 4.53 | Formula | the two CNOT matrices, in the basis order $\|00\rangle,\|01\rangle,\|10\rangle,\|11\rangl… | 104 | c4:459 |  |
| 4.54 | Example | Derivation 4.6 · the CNOT in branch form, and phase kickback | 104 | c4:462 | 3 |
| 4.55 | Box (ok) | The control is not a spectator | 105 | c4:467 |  |
| 4.56 | Formula | CZ and SWAP, and what each costs | 105 | c4:471 |  |
| 4.57 | Example | Derivation 4.6 · CZ from a CNOT, and why it has no preferred control | 105 | c4:474 | 3 |
| 4.58 | Example | Derivation 4.6 · SWAP from three CNOTs | 106 | c4:479 | 3 |
| 4.59 | Box (warn) | A diagonal gate is not a harmless gate | 106 | c4:484 |  |
| 4.60 | Section | 4.6 Entanglement from a gate | 106 | c4:487 |  |
| 4.61 | Formula | one CNOT, and how much it makes | 107 | c4:491 |  |
| 4.62 | Figure | How much entanglement one CNOT produces, against the tilt it is handed. Zero at both ends… | 107 | c4:494 |  |
| 4.63 | Example | Example 4.11 · entanglement from a tilted control | 107 | c4:496 | 7 |
| 4.64 | Box (err) | A circuit diagram is not a proof of entanglement | 108 | c4:505 |  |
| 4.65 | Section | 4.7 Universality | 108 | c4:508 |  |
| 4.66 | Formula | two universal sets | 108 | c4:512 |  |
| 4.67 | Box (def) | Why $T$ is singled out, and what "universal" does not promise | 109 | c4:515 |  |
| 4.68 | Example | Derivation 4.7 · S keeps X a Pauli and T does not | 109 | c4:517 | 3 |
| 4.69 | Example | Example 4.12 · one gate, two directions | 109 | c4:522 | 4 |
| 4.70 | Section | 4.8 Summary | 110 | c4:529 |  |
| 4.71 | Box (err) | Four errors that cost a whole question | 110 | c4:540 |  |
| 4.72 | Box (ok) | What comes next | 110 | c4:542 |  |

## Chapter 5

| # | Kind | Item | Page | Line | Steps |
| --- | --- | --- | --- | --- | --- |
| 5.1 | Chapter | 5 Circuits and protocols | 111 | c5:217 |  |
| 5.2 | Box (ok) | The two halves | 111 | c5:223 |  |
| 5.3 | Section | 5.1 The circuit model | 111 | c5:226 |  |
| 5.4 | Figure | Three qubits and four gates. The vertical rules are the layer boundaries. Here every gate… | 111 | c5:230 |  |
| 5.5 | Formula | the circuit model, in one line | 112 | c5:234 |  |
| 5.6 | Formula | one state, named four ways | 112 | c5:239 |  |
| 5.7 | Example | Example 5.1 · following a circuit gate by gate | 112 | c5:242 | 7 |
| 5.8 | Figure | The same four-qubit GHZ state, two ways. Four gates in both. The chain waits for each CNO… | 113 | c5:253 |  |
| 5.9 | Example | Derivation 5.1 · the gate count and the depth of a GHZ circuit | 113 | c5:255 | 4 |
| 5.10 | Example | Example 5.2 · the same work, a third of the time | 114 | c5:261 | 7 |
| 5.11 | Box (err) | "Fewer gates" is not "faster" and not "more accurate" | 114 | c5:270 |  |
| 5.12 | Section | 5.2 Running a circuit | 114 | c5:273 |  |
| 5.13 | Formula | what an exact simulation costs | 115 | c5:277 |  |
| 5.14 | Figure | What one state vector costs, against the number of qubits. The vertical axis is logarithm… | 115 | c5:280 |  |
| 5.15 | Example | Example 5.3 · the memory of a simulation | 115 | c5:282 | 7 |
| 5.16 | Formula | the error bar on a probability read from a finite run | 116 | c5:293 |  |
| 5.17 | Box (err) | More shots never remove a bias | 116 | c5:296 |  |
| 5.18 | Formula | deferred measurement | 116 | c5:300 |  |
| 5.19 | Example | Derivation 5.2 · deferred measurement | 117 | c5:303 | 3 |
| 5.20 | Section | 5.3 Compiling for a machine | 117 | c5:311 |  |
| 5.21 | Formula | two exact rewrites | 118 | c5:315 |  |
| 5.22 | Example | Derivation 5.3 · the Hadamard from three native rotations | 118 | c5:318 | 3 |
| 5.23 | Example | Derivation 5.3 · the cost of a CNOT across a line | 119 | c5:327 | 3 |
| 5.24 | Box (warn) | Two runs of a compiler need not agree | 119 | c5:332 |  |
| 5.25 | Figure | The five. The last one is where most claims fail, and it fails in a particular way: the q… | 119 | c5:336 |  |
| 5.26 | Box (err) | A query count is not a runtime | 120 | c5:338 |  |
| 5.27 | Subsection | From physical qubits to logical qubits | 120 | c5:340 |  |
| 5.28 | Example | Derivation 5.3 · the three-copy majority code | 120? | c5:346 | 5 |
| 5.29 | Box (err) | Logical resources are not hardware resources | 121 | c5:353 |  |
| 5.30 | Section | 5.4 Interference in a circuit | 121 | c5:356 |  |
| 5.31 | Formula | a phase written between two Hadamards | 121 | c5:360 |  |
| 5.32 | Example | Example 5.4 · a phase from the counts | 121 | c5:363 | 7 |
| 5.33 | Example | Example 5.5 · one phase through the interferometer | 122 | c5:372 | 6 |
| 5.34 | Example | Example 5.6 · a field from the fringe | 123 | c5:380 | 6 |
| 5.35 | Section | 5.5 Teleportation | 123 | c5:389 |  |
| 5.36 | Example | Derivation 5.5 · the no-cloning theorem | 123 | c5:393 | 4 |
| 5.37 | Box (def) | What no-cloning does and does not forbid | 124 | c5:399 |  |
| 5.38 | Figure | The whole protocol. The double lines are classical bits, and everything to the right of t… | 124 | c5:403 |  |
| 5.39 | Formula | step one: the starting state, multiplied out | 125 | c5:407 |  |
| 5.40 | Formula | step two: the CNOT from $q_{0}$ to $q_{1}$ flips $q_{1}$ where $q_{0}=1$ | 125 | c5:409 |  |
| 5.41 | Formula | step three: the Hadamard on $q_{0}$ splits every term | 125 | c5:411 |  |
| 5.42 | Formula | step four: collect the terms by what Alice will read | 125 | c5:413 |  |
| 5.43 | Table | $m_{1}m_{0}$ / probability / what Bob holds / what Bob applies | 125 | c5:418 | 4 |
| 5.44 | Example | Example 5.7 · teleporting a state | 125 | c5:424 | 13 |
| 5.45 | Formula | what Bob holds before the bits arrive | 127 | c5:443 |  |
| 5.46 | Box (def) | Why this is a quantum-network primitive | 128 | c5:448 |  |
| 5.47 | Box (err) | A best-case fidelity is not a result | 128 | c5:450 |  |
| 5.48 | Example | Derivation 5.5 · the average fidelity of teleportation | 128 | c5:452 | 4 |
| 5.49 | Section | 5.6 Grover search | 128 | c5:459 |  |
| 5.50 | Formula | phase kickback | 129 | c5:465 |  |
| 5.51 | Example | Derivation 5.6 · phase kickback | 129 | c5:468 | 3 |
| 5.52 | Formula | the plane the algorithm lives in | 130 | c5:475 |  |
| 5.53 | Example | Derivation 5.6 · where the starting state lies in the plane | 130 | c5:478 | 4 |
| 5.54 | Figure | One iteration, drawn isotropically so the angles are the real ones. The oracle takes the … | 131 | c5:486 |  |
| 5.55 | Example | Derivation 5.6 · one iteration turns the state by two theta | 131 | c5:490 | 4 |
| 5.56 | Formula | the success probability, and where it peaks | 132 | c5:498 |  |
| 5.57 | Figure | The success probability against the iteration count, for a thousand candidates with one m… | 132 | c5:501 |  |
| 5.58 | Example | Example 5.8 · eight candidates, two marked | 132 | c5:503 | 7 |
| 5.59 | Example | Example 5.9 · choosing the iteration count | 133 | c5:512 | 7 |
| 5.60 | Box (err) | More iterations are not better | 134 | c5:521 |  |
| 5.61 | Subsection | The Grover speedup | 134 | c5:524 |  |
| 5.62 | Example | Example 5.10 · the query ratio and the time ratio point opposite ways | 134 | c5:533 | 6 |
| 5.63 | Example | Example 5.11 · where the speedup starts | 135 | c5:541 | 7 |
| 5.64 | Box (ok) | What the result does say, stated fairly | 135 | c5:550 |  |
| 5.65 | Section | 5.7 Summary | 135 | c5:553 |  |
| 5.66 | Box (err) | Four errors that cost a whole question | 136 | c5:565 |  |
| 5.67 | Box (ok) | What comes next | 136 | c5:567 |  |

## Chapter 6

| # | Kind | Item | Page | Line | Steps |
| --- | --- | --- | --- | --- | --- |
| 6.1 | Chapter | 6 Quantum algorithms | 137 | c6:235 |  |
| 6.2 | Box (err) | The sentence every section here answers | 137 | c6:241 |  |
| 6.3 | Section | 6.1 The query model and complexity classes | 137 | c6:244 |  |
| 6.4 | Formula | the oracle, and what one query means | 137 | c6:248 |  |
| 6.5 | Example | Example 6.1 · where the query saving pays | 138 | c6:253 | 7 |
| 6.6 | Box (warn) | What is known, and what is not | 139 | c6:270 |  |
| 6.7 | Section | 6.2 Phase kickback | 139 | c6:273 |  |
| 6.8 | Formula | phase kickback | 139 | c6:277 |  |
| 6.9 | Example | Derivation 6.2 · phase kickback | 139 | c6:280 | 3 |
| 6.10 | Figure | The oracle acts, the target on the top wire comes out exactly as it went in, and the answ… | 140 | c6:285 |  |
| 6.11 | Formula | the general form | 140 | c6:289 |  |
| 6.12 | Example | Derivation 6.2 · phase kickback from an eigenstate | 140 | c6:292 | 4 |
| 6.13 | Formula | what the last layer of Hadamards is for | 141 | c6:300 |  |
| 6.14 | Box (err) | "It computes all the values in parallel" is true and useless | 141 | c6:303 |  |
| 6.15 | Section | 6.3 Deutsch and Deutsch\u2013Jozsa | 141 | c6:306 |  |
| 6.16 | Formula | Deutsch\u2019s algorithm, in one line | 141 | c6:310 |  |
| 6.17 | Example | Derivation 6.3 · Deutsch’s algorithm | 142 | c6:313 | 4 |
| 6.18 | Figure | Four promised functions on three bits and the average of their signs. The two balanced ro… | 142 | c6:321 |  |
| 6.19 | Example | Derivation 6.3 · the Deutsch\u2013Jozsa amplitudes | 143 | c6:323 | 4 |
| 6.20 | Example | Example 6.2 · Deutsch\u2013Jozsa on three qubits | 143 | c6:329 | 7 |
| 6.21 | Box (err) | The promise is not decoration | 144 | c6:338 |  |
| 6.22 | Example | Derivation 6.3 · the Deutsch–Jozsa separation | 144 | c6:342 | 3 |
| 6.23 | Example | Example 6.3 · the gap collapses against a randomised algorithm | 145 | c6:347 | 7 |
| 6.24 | Section | 6.4 The quantum Fourier transform | 145 | c6:357 |  |
| 6.25 | Formula | the transform | 145 | c6:361 |  |
| 6.26 | Figure | The eight amplitudes of the transform of the state three, drawn in the complex plane. All… | 146 | c6:364 |  |
| 6.27 | Example | Example 6.4 · the transform on two qubits | 146 | c6:366 | 7 |
| 6.28 | Formula | the circuit, and its size | 147 | c6:377 |  |
| 6.29 | Example | Derivation 6.4 · the transform as a circuit | 147 | c6:380 | 4 |
| 6.30 | Figure | Three qubits: three Hadamards, three controlled rotations and one swap. Six gates for a t… | 148 | c6:386 |  |
| 6.31 | Box (err) | The transform does not return a spectrum | 148 | c6:388 |  |
| 6.32 | Example | Example 6.5 · the transform of a periodic input | 149 | c6:390 | 7 |
| 6.33 | Section | 6.5 Phase estimation | 149 | c6:400 |  |
| 6.34 | Formula | what the counting register holds before the inverse transform | 149 | c6:404 |  |
| 6.35 | Example | Derivation 6.5 · the counting register | 150 | c6:407 | 3 |
| 6.36 | Figure | Three counting qubits, three controlled powers and the inverse transform. The eigenstate … | 150 | c6:412 |  |
| 6.37 | Example | Derivation 6.5 · exact phase estimation | 151 | c6:416 | 4 |
| 6.38 | Formula | the general case | 151 | c6:422 |  |
| 6.39 | Example | Derivation 6.5 · the floor on the nearest reading | 152 | c6:425 | 4 |
| 6.40 | Figure | The same phase read with three counting qubits and with six. The peak sharpens onto a fin… | 153 | c6:431 |  |
| 6.41 | Example | Example 6.6 · a phase that fits nothing | 153 | c6:433 | 7 |
| 6.42 | Box (warn) | Efficient only when the powers can be built directly | 154 | c6:444 |  |
| 6.43 | Example | Example 6.7 · counting, then searching | 154 | c6:448 | 7 |
| 6.44 | Section | 6.6 Order finding | 154 | c6:458 |  |
| 6.45 | Formula | the multiplier, and what its eigenphases carry | 155 | c6:462 |  |
| 6.46 | Example | Derivation 6.6 · the eigenphases of modular multiplication | 155 | c6:465 | 4 |
| 6.47 | Figure | Powers of two modulo fifteen. The sequence returns to one after four steps and then repea… | 156 | c6:471 |  |
| 6.48 | Figure | The two parts of the circuit against the size of the number being factored. A reversible … | 157 | c6:475 |  |
| 6.49 | Box (err) | "Shor\u2019s algorithm is the quantum Fourier transform" is the wrong summary | 157 | c6:477 |  |
| 6.50 | Formula | why the reading is enough | 157 | c6:481 |  |
| 6.51 | Example | Example 6.8 · one reading, one order | 158 | c6:484 | 7 |
| 6.52 | Box (ok) | A failure that announces itself is not a real problem | 158 | c6:495 |  |
| 6.53 | Section | 6.7 Factoring and period finding | 159 | c6:498 |  |
| 6.54 | Formula | the factors, from the order | 159 | c6:502 |  |
| 6.55 | Example | Derivation 6.7 · why the gcd gives a factor | 159 | c6:505 | 3 |
| 6.56 | Figure | The five steps, with the quantum one marked. Four of them run on a laptop in microseconds… | 160 | c6:510 |  |
| 6.57 | Example | Example 6.9 · factoring 35 | 160 | c6:512 | 7 |
| 6.58 | Example | Example 6.10 · fifteen, and the base that fails | 160 | c6:521 | 7 |
| 6.59 | Box (warn) | What a small demonstration shows | 161 | c6:530 |  |
| 6.60 | Box (err) | The migration deadline is set by the data, not by the machine | 161 | c6:534 |  |
| 6.61 | Subsection | The Shor speedup | 161 | c6:537 |  |
| 6.62 | Figure | The claim against the five. The two in the error tone are the ones usually left unstated,… | 162 | c6:541 |  |
| 6.63 | Box (ok) | What the result does say, stated fairly | 162 | c6:547 |  |
| 6.64 | Section | 6.8 Summary | 162 | c6:552 |  |
| 6.65 | Box (err) | Four errors that cost a whole question | 163 | c6:563 |  |
| 6.66 | Box (ok) | Where this leaves the three sentences of chapter 0 | 163 | c6:565 |  |
