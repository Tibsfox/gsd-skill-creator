# Hardware Components & Functions -- Deep Reference

Deep tier for `diglit-hardware-components`, the Digital Literacy department's entry point. `CollegeLoader.loadDeep('digital-literacy', 'diglit-hardware-components')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

A computer is a set of physical parts, and each part has a job. The CPU (Central Processing Unit) executes instructions; it is the "brain", and its clock speed in GHz is instructions per second. RAM (Random Access Memory) is fast, temporary storage for the programs currently running. Storage (HDD or SSD) is permanent storage for files and programs, and an SSD is 10-100x faster than an HDD. The GPU (Graphics Processing Unit) is a parallel processor for graphics and machine learning. The motherboard connects all components. The power supply converts wall power to component voltages.

The key insight is that hardware is an abstraction stack. Each layer hides details from the layer above: the CPU hides transistors, the operating system hides CPU instructions, and Python hides machine code.

Knowing the parts is practical. When a computer is slow, the symptom points to a component.

## Worked example: diagnosing a slow computer (`diglit-hardware-components`)

| Symptom               | Component to suspect | What that component does                                                  |
|-----------------------|----------------------|---------------------------------------------------------------------------|
| Slow startup          | Storage              | Holds files and programs permanently; an SSD is 10-100x faster than an HDD |
| Sluggish multitasking | RAM                  | Holds the programs currently running                                      |
| Slow rendering        | GPU                  | Parallel processor for graphics                                           |

Read the table from left to right. You start from what the user sees and step down the stack to the part that hides the cause. The operating system is the layer that manages these parts: its memory management allocates RAM to each program and prevents conflicts, and its file system organizes persistent storage into directories and files (`diglit-operating-systems`).

## Where the same reasoning reappears

Other concepts in the College connect to `diglit-hardware-components`:

- **`diglit-operating-systems`**: operating systems manage hardware resources, so you need to know what hardware exists to understand what the OS manages. Device drivers, for example, translate generic I/O calls into hardware-specific commands.
- **`code-abstraction`** (coding): the hardware layers are abstractions in the coding sense, hiding complex implementation details behind a simple interface that exposes only what is necessary. A function call such as sort(array) works the same way: you use it without knowing whether it runs quicksort or mergesort.
- **`diglit-networks-internet`**: networking builds on hardware understanding, because network interface cards (NICs) are hardware. The internet itself is billions of devices connected by physical cables, fiber optic lines and wireless radio signals.

## Common mistakes

- **Confusing RAM with storage.** RAM is fast and temporary and holds the programs that are running. Storage is permanent and holds files and programs. Sluggish multitasking and slow startup point to different parts.
- **Treating every slowdown as one problem.** Slow startup points to storage, sluggish multitasking to RAM and slow rendering to the GPU. The diagnosis is the match between symptom and part.
- **Assuming the stack hides everything.** Good abstractions leak nothing, but the leaky abstraction law (Joel Spolsky) says all non-trivial abstractions leak eventually. The entry concept's own point is that understanding hardware helps diagnose performance problems.

## Cross-References

- diglit-operating-systems
- code-abstraction
- diglit-networks-internet
