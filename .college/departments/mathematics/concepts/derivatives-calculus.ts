import type { RosettaConcept } from '../../../rosetta-core/types.js';

export const derivativesCalculus: RosettaConcept = {
  id: 'math-derivatives-calculus',
  name: 'Derivatives and Rates of Change',
  domain: 'mathematics',
  description: 'The derivative measures how fast a function is changing at a single point. ' +
    'The average rate of change of f between x and x + h is the difference quotient (f(x + h) - f(x))/h, the slope of a secant line; the derivative f\'(x) is its limit as h approaches 0, the slope of the tangent line at x. ' +
    'Newton and Leibniz developed calculus independently in the late seventeenth century, and Leibniz\'s notation dy/dx is still standard. ' +
    'Rules replace the limit in everyday work: the power rule d/dx x^n = n x^(n-1), the sum, product and quotient rules, and the chain rule, (f(g(x)))\' = f\'(g(x)) g\'(x). ' +
    'At a maximum or minimum inside its domain a differentiable function has derivative zero, so solving f\'(x) = 0 locates candidates for optimisation, and the second derivative tells a valley from a peak. ' +
    'In physics velocity is the derivative of position and acceleration the derivative of velocity. ' +
    'In economics marginal cost, marginal revenue and marginal benefit are the derivatives of the cost, revenue and benefit functions, and profit is greatest where marginal cost equals marginal revenue and marginal cost is rising faster than marginal revenue. ' +
    'The rate equation dy/dt = ky, where a quantity changes in proportion to its size, has the solution y = y0 e^(kt): exponential growth for k > 0 and decay for k < 0.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'math-functions',
      description: 'A derivative turns a function into a new function giving its rate of change at each input, extending the constant rate of change of linear functions.',
    },
    {
      type: 'cross-reference',
      targetId: 'econ-marginal-thinking',
      description: 'Marginal cost and marginal benefit are derivatives of cost and benefit functions, and the MB = MC rule is the first-order condition for an optimum.',
    },
    {
      type: 'cross-reference',
      targetId: 'math-exponential-decay',
      description: 'Exponential decay solves the rate equation dy/dt = -ky, in which a quantity\'s derivative is proportional to its current value.',
    },
  ],
  // Position: introductory calculus, more abstract than exponential decay but still computational
  complexPlanePosition: {
    real: 0.45,
    imaginary: 0.55,
    magnitude: Math.sqrt(0.45 ** 2 + 0.55 ** 2),
    angle: Math.atan2(0.55, 0.45),
  },
};
