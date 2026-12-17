# Phoneme Inventories -- Deep Reference

Deep tier for `lang-phoneme-inventory`, the Languages department's entry point. `CollegeLoader.loadDeep('languages', 'lang-phoneme-inventory')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

A phoneme is the smallest sound unit that distinguishes meaning in a language. A language's phoneme inventory is the set of these units it uses, and inventories vary dramatically: Hawaiian has only 13, while some languages have 80 or more. English has about 44 phonemes but only 26 letters, so spelling and sound diverge significantly. Counting letters tells you little about a sound system.

Not every audible difference is a phoneme. Allophones are variants of the same phoneme that do not change meaning, such as aspirated and unaspirated /p/. The test for a real contrast is the minimal pair: two words that differ in only one phoneme, such as bit/pit or tip/dip.

The inventory you grew up with also shapes what you can hear. Sounds that do not exist in your native language are hard to perceive. Japanese has one phoneme where English has two, /r/ and /l/, so Japanese speakers often do not distinguish them. Before puberty the brain is most flexible for acquiring new phoneme contrasts; this is the critical period.

## Worked example: testing contrasts with minimal pairs (`lang-phoneme-inventory`)

To decide whether two sounds are separate phonemes, find words that differ only in those sounds and ask whether the meaning changes.

| Comparison                    | Sounds that differ | Meaning changes? | Conclusion                |
|-------------------------------|--------------------|------------------|---------------------------|
| bit / pit                     | /b/ and /p/        | Yes              | two phonemes              |
| tip / dip                     | /t/ and /d/        | Yes              | two phonemes              |
| aspirated vs. unaspirated /p/ | aspiration only    | No               | allophones of one phoneme |

The same pair of sounds can be two phonemes in one language and one in another. English treats /r/ and /l/ as two phonemes; Japanese has a single phoneme in their place. A Japanese speaker learning English therefore has to learn to hear a contrast that the native inventory does not draw.

Spelling cannot settle these questions. English writes both the voiced /ð/ in "the" and the voiceless /θ/ in "think" as "th". They are two sounds, so the IPA gives them two symbols.

## Where the same reasoning reappears

- **`lang-ipa-notation`**: the notation for writing inventories down. Every IPA symbol represents exactly one sound, and every sound has exactly one symbol. Consonants are charted by place and manner of articulation, vowels by tongue height and backness.
- **`lang-ear-training`**: targets the contrasts your native inventory lacks, through minimal-pair discrimination; 200+ exposures improve perception. The brain perceives phonemes categorically: sounds between /b/ and /p/ are heard as one or the other, never as intermediate.
- **`lang-suprasegmentals`**: segmental phonemes and suprasegmental features together make up a language's sound system. In tonal languages pitch determines lexical meaning (Mandarin has 4 tones, Vietnamese 6, Yoruba 3), so the syllable "ma" means mother, hemp, horse or scold in Mandarin depending on tone.
- **`lang-linguistic-relativity`**: the inventory determines which sound distinctions speakers habitually attend to, a form of perceptual relativity. It fits the weak version of the Sapir-Whorf hypothesis (language influences habitual thought), which is well supported, not the discredited strong version.
- **`psych-developmental-stages`**: the critical period is a developmental phenomenon. Developmental stages explain why second-language phonology is harder after puberty.
- **`writ-sound-devices`**: alliteration and consonance are repetitions of consonant sounds ("Peter Piper picked"), built from the same phoneme units.

## Common mistakes

- **Counting letters instead of sounds.** English has about 44 phonemes and 26 letters, and one spelling such as "th" can cover two phonemes. Describe sounds in IPA, not in spelling.
- **Treating every sound difference as a phoneme.** Aspirated and unaspirated /p/ differ but do not change meaning, so they are allophones. Only a minimal pair shows a contrast.
- **Expecting to hear a non-native contrast without training.** Perception is categorical and filtered by the native inventory. A missing contrast has to be trained, through repeated minimal-pair discrimination.

## Cross-References

- lang-ipa-notation
- lang-ear-training
- lang-suprasegmentals
- lang-linguistic-relativity
- psych-developmental-stages
- writ-sound-devices
