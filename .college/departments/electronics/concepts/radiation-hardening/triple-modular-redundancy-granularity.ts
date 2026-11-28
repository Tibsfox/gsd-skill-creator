/**
 * Triple Modular Redundancy Granularity -- electronics concept (August-2026 arXiv scan, radiation-hardening wing).
 *
 * Source: arXiv:2608.21288 (2026).
 *
 * @module departments/electronics/concepts/radiation-hardening/triple-modular-redundancy-granularity
 */

import type { RosettaConcept } from '../../../../rosetta-core/types.js';

const theta = 97 * 2 * Math.PI / 61;
const radius = 0.75;
const real = radius * Math.cos(theta);
const imaginary = radius * Math.sin(theta);

export const tripleModularRedundancyGranularity: RosettaConcept = {
  id: "elec-triple-modular-redundancy-granularity",
  name: "Triple Modular Redundancy Granularity",
  domain: 'electronics',
  description:
    "Triple modular redundancy majority-votes three copies of a circuit, V = AB + BC + CA; with independent copies of reliability R and an ideal voter, R_TMR = 3*R^2 - 2*R^3. A fault is outvoted only if it reaches one copy, so what is triplicated decides what is protected. Triplicating only flip-flops masks an upset (SEU, a flipped bit) but not a transient (SET, a pulse in shared combinational logic) that reaches all three copies; voting only at block outputs leaves a corrupted copy wrong until a second hit defeats the vote. On a router with 512-bit wide links, state-only and coarse-grained TMR do not provide sufficient protection against single-event effects, whereas full TMR eliminates all observed failures across more than one million injected faults per experiment; the standalone full-TMR router incurs a 7.04x area overhead, but the same design adds only 16.8% area and 15.2% power consumption under a GEMM benchmark at the system level, with the critical path entirely unaffected (arXiv 2608.21288, 2026). Distinct from the redundant-pair thruster driver, two OR-summed driver channels surviving one open-circuit failure, this concept adds triplicate-and-vote masking in digital logic and its granularity. TMR is standard in space, avionics and safety-critical logic.",
  panels: new Map(),
  relationships: [
    {
      type: "analogy",
      targetId: "elc-1.39-redundant-pair-thruster-driver-reliability",
      description: "Both buy fault tolerance with duplicated hardware and both are capped by faults common to every copy; the pair's beta-factor budget corresponds to a transient in logic shared by three flip-flops.",
    },
    {
      type: "dependency",
      targetId: "elc-1.10-radiation-hardening-germanium",
      description: "That concept models how a particle strike deposits charge and disturbs a circuit node; TMR is the mitigation that masks the resulting upset or transient after it has occurred.",
    },
    {
      type: "dependency",
      targetId: "elec-sequential-logic-design",
      description: "Setup and hold times define the window in which a flip-flop captures a transient as a stored error, and D flip-flops are the state elements that state-only TMR triplicates.",
    },
    {
      type: "analogy",
      targetId: "agent-correlated-failure-reliability-composition",
      description: "Redundancy is over-credited whenever copies fail together: agents sharing one model and flip-flops sharing combinational logic both break the independence assumed by multiplied reliabilities or by 3*R^2 - 2*R^3.",
    },
  ],
  complexPlanePosition: {
    real,
    imaginary,
    magnitude: Math.sqrt(real * real + imaginary * imaginary),
    angle: Math.atan2(imaginary, real),
  },
};
