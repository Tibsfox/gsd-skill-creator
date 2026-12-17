import type { RosettaConcept } from '../../../../rosetta-core/types.js';

export const journalLedgers: RosettaConcept = {
  id: 'stat-journal-ledgers',
  name: 'Journals and Ledgers',
  domain: 'statistics',
  description:
    'The journal is the book of original entry: every transaction is recorded there first, in date order, as a journal entry. ' +
    'A journal entry gives the date, the account or accounts debited (written first, at the left), the account or accounts credited (indented below), the amounts and a short explanation; total debits must equal total credits, and an entry touching more than two accounts is a compound entry. ' +
    'Example: buying $500 of supplies on credit is a debit to Supplies and a credit to Accounts Payable. ' +
    'Posting copies each debit and credit from the journal to its account in the general ledger, which keeps one account for each line of the chart of accounts. A posting reference written in both books links them, so any amount can be traced either way. ' +
    'A T-account is the teaching form of a ledger account: debits on the left, credits on the right, and the balance on the larger side. ' +
    'Normal balances follow the accounting equation: assets and expenses normally carry debit balances; liabilities, equity and revenues carry credit balances. ' +
    'Busy businesses add special journals (sales, purchases, cash receipts, cash payments) and subsidiary ledgers for individual customers and suppliers, summarized in a control account. ' +
    'After posting, the ledger balances are listed in a trial balance to check that debits equal credits.',
  panels: new Map(),
  relationships: [
    {
      type: 'dependency',
      targetId: 'stat-double-entry',
      description: 'Every journal entry is one double-entry transaction, with equal debits and credits, recorded before it is posted to the ledger.',
    },
    {
      type: 'dependency',
      targetId: 'stat-chart-of-accounts',
      description: 'Journal entries name accounts from the chart of accounts, and the general ledger keeps one account for each line of the chart.',
    },
    {
      type: 'cross-reference',
      targetId: 'stat-accounting-cycle',
      description: 'Recording in the journal and posting to the ledger are the second and third steps of the accounting cycle; the trial balance that follows is drawn from the ledger.',
    },
  ],
  // Position: concrete bookkeeping procedure, between double entry and the full cycle
  complexPlanePosition: {
    real: 0.8,
    imaginary: 0.2,
    magnitude: Math.sqrt(0.8 ** 2 + 0.2 ** 2),
    angle: Math.atan2(0.2, 0.8),
  },
};
