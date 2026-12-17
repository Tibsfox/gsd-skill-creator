# Rhythm -- Deep Reference

Deep tier for `music-rhythm`, the Music department's entry point. `CollegeLoader.loadDeep('music', 'music-rhythm')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Rhythm is the pattern of sounds and silences organized in time. Two layers have to be kept apart. The pulse, or beat, is the steady underlying unit. Rhythm is the pattern of sounds placed against that pulse. Meter groups pulses into recurring patterns with accents: duple meter (2/4) accents beat 1, triple meter (3/4) accents beat 1 of 3, and quadruple meter (4/4) accents beats 1 and 3.

Durations are written as note values, and each value is half of the one above it. A whole note lasts 4 beats, a half note 2, a quarter note 1, an eighth note 1/2 and a sixteenth note 1/4. Rests have the same time values as notes, so silence is counted exactly like sound. A dot extends a note by half its value. The relationship between note values is a direct application of fractions: rhythm is mathematics made audible.

Once the grid is in place, interest comes from working against it. Syncopation accents what is normally unaccented; jazz, funk and Afro-Cuban music rely on it. Polyrhythm layers two or more conflicting rhythms at once, and 3 against 2 is the common case.

## Worked example: filling a measure (`music-meter`)

A time signature has two numbers. The top number gives the beats per measure. The bottom number gives the note value that equals one beat. In 4/4 (common time) there are 4 quarter-note beats per measure, so with the quarter note as the beat, every measure must add up to 4.

| Note value   | Beats | Running total |
|--------------|-------|---------------|
| Half note    | 2     | 2             |
| Quarter note | 1     | 3             |
| Eighth note  | 1/2   | 3 1/2         |
| Eighth note  | 1/2   | 4             |

The measure is full at 4. A quarter rest could replace the quarter note without changing the total, because rests carry the same values.

The same arithmetic handles dots and other meters. A dotted half note is 2 + 1 = 3 beats, exactly one measure of 3/4, the waltz time with its strong-weak-weak feel. A dotted quarter note is 1 + 1/2 = 1 1/2 beats.

Compound meter changes how the total is felt, not how it is counted. 6/8 has 6 eighth-note beats per measure but is felt as 2 compound beats, each worth 3 eighth notes. Simple meters (2/4, 3/4, 4/4) divide each beat into 2; compound meters (6/8, 9/8, 12/8) divide it into 3.

## Where the same reasoning reappears

- **`music-syncopation`**: syncopation only makes sense against the metric pattern. In 4/4 the strong beats are 1 and 3, so stressing 2 and 4 gives the backbeat of rock and jazz. Stressing the "and" between beats gives eighth-note syncopation, and ties across barlines displace the metric accent.
- **`mus-1.7-pulse-time-entrainment-hard-bop`**: treats the pulse alone, before grouping or ornament, as the foundational case of rhythm. A listener can phase-lock to a pulse only when the interval between pulses falls within a 100 ms to 2 s window.
- **`mus-1.6-even-subdivision-pulse-abbreviated-bloom-cycle`**: extends rhythm to the even subdivision of the pulse. The eighth-note grid, with an inter-onset ratio near 1:1, is the baseline that uneven figures depart from; heavily swung eighths sit at 1.7-2.0:1.
- **`mus-1.30-polyrhythm-terminal-accelerando`**: the multi-stratum case. Two metrical strata run in deliberate non-coincidence, such as a 4/4 backbone under a 3+3+2 accent group.
- **`mus-1.11-dormancy-modulated-pulse`**: takes counted silence to its limit. A long silent interior stays part of the metric grid, and the next active phase resumes at the same metric phase.
- **`mus-1.51-information-theoretic-pulse-count-encoding`**: the integer count of repeated identical units carries meaning. The channel's capacity scales as log_2(N) bits for N reliably distinguishable counts.

## Common mistakes

- **Confusing pulse with rhythm.** The pulse is the steady unit underneath. Rhythm is the pattern of sounds relative to that pulse, so the pulse has to be found before a rhythm can be read against it.
- **Leaving rests out of the count.** Rests have the same time values as notes. A measure that contains a quarter rest still needs that rest's beat to reach its total.
- **Feeling 6/8 as six beats.** The top number says 6, but each felt beat holds 3 eighth notes, so the meter is felt in 2. That grouping is what separates compound meter from simple meter.

## Cross-References

- music-meter
- music-syncopation
- mus-1.7-pulse-time-entrainment-hard-bop
- mus-1.6-even-subdivision-pulse-abbreviated-bloom-cycle
- mus-1.30-polyrhythm-terminal-accelerando
- mus-1.11-dormancy-modulated-pulse
- mus-1.51-information-theoretic-pulse-count-encoding
