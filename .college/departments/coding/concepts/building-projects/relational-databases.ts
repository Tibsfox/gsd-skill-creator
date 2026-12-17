import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const relationalDatabases: RosettaConcept = {
  id: 'code-relational-databases',
  name: 'Relational Databases and SQL',
  domain: 'coding',
  description: 'A relational database, following the model Edgar F. Codd proposed in 1970, stores data in tables (relations) whose rows are records and whose columns are typed attributes. ' +
    'A primary key identifies each row uniquely, and a foreign key in one table refers to the primary key of another, linking, for example, each order to its customer. ' +
    'SQL is declarative: a query states what result is wanted and the database\'s query planner decides how to compute it, using indexes to avoid scanning whole tables. ' +
    'SELECT chooses columns, WHERE keeps the rows for which a logical condition is true, JOIN combines tables on matching keys, and GROUP BY with aggregate functions such as COUNT, SUM and AVG summarises groups of rows. ' +
    'The model rests on relational algebra (selection, projection, join, union and difference) and on first-order predicate logic: a table is the set of tuples that make a predicate true, and a WHERE clause is a formula over the attributes of a row. ' +
    'Normalisation splits data across tables so that each fact is stored once, which prevents update anomalies in which two copies of a fact disagree. ' +
    'Transactions group statements so that they succeed or fail together, under the ACID guarantees of atomicity, consistency, isolation and durability.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'code-variables-data-types',
      description: 'Every column has a data type such as integer, text or boolean, so a row is a record of typed values much like a program object.',
    },
    {
      type: 'cross-reference',
      targetId: 'log-predicate-logic',
      description: 'A WHERE clause is a predicate over a row\'s attributes, and a query result is the set of tuples that satisfy a first-order formula.',
    },
    {
      type: 'cross-reference',
      targetId: 'code-searching-algorithms',
      description: 'Database indexes are search structures, usually B-trees or hash tables, that find matching rows without scanning the whole table.',
    },
  ],
  // Position: a concrete tool resting on an abstract logical model
  complexPlanePosition: {
    real: 0.65,
    imaginary: 0.5,
    magnitude: Math.sqrt(0.65 ** 2 + 0.5 ** 2),
    angle: Math.atan2(0.5, 0.65),
  },
};
