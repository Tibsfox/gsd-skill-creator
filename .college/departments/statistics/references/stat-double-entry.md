# Double-Entry Bookkeeping -- Deep Reference

Deep tier for `stat-double-entry`, the entry point of the Accounting & Statistics department. `CollegeLoader.loadDeep('statistics', 'stat-double-entry')` returns this file. It is built only from material already in the College; the worked example and the cross-reference list name the concepts they draw on.

## The idea

Double-entry bookkeeping records every financial transaction as both a debit and a credit of equal value. Luca Pacioli codified the system in 1494, and it has not changed since.

Recording both sides is what keeps the accounting equation in balance: Assets = Liabilities + Equity. The books must balance, and that requirement is the system's built-in check. The balance catches errors such as a one-sided entry or unequal amounts. It does not catch every error: an omitted transaction, a posting to the wrong account, or two errors that cancel each other still balance.

The idea matters beyond the bookkeeper's desk. Understanding double entry is foundational for reading any financial statement. The balance sheet, for one, reports the accounting equation that double entry keeps in balance.

## Worked example: one period through the accounting cycle (`stat-accounting-cycle`)

The accounting cycle is the sequence of steps performed each accounting period to record and report financial data. It is built on double-entry transactions recorded throughout the period. Follow the double entry through each step:

1. **Identify transactions.** Each one will need both a debit and a credit.
2. **Record in the journal.** Each transaction is written down as a debit and a credit of equal value.
3. **Post to the ledger.** Each debit and each credit is posted to an account in the chart of accounts.
4. **Prepare a trial balance.**
5. **Make adjusting entries.**
6. **Prepare financial statements.**
7. **Close the books.**

The order matters. The trial balance and the adjusting entries come before the financial statements. The cycle description says that understanding the sequence shows why accounting is systematic and how errors are caught before reporting. Double entry supplies the means: books that must balance.

## Where the same reasoning reappears

- **`stat-chart-of-accounts`**: the chart of accounts defines the accounts that receive debits and credits, and each debit and credit is posted to one of them. Accounts are grouped by type (assets, liabilities, equity, revenues and expenses) and each has a unique number. Its structure determines what information can be extracted and reported.
- **`stat-balance-sheet`**: the balance sheet reports the accounting equation that double entry keeps in balance. It is a snapshot of assets, liabilities and equity at a specific point in time. It answers three questions: what does the company own, what does it owe, and what is left for owners?
- **`stat-accounting-cycle`**: the accounting cycle is built on double-entry transactions recorded throughout the period. Understanding the cycle reveals why accounting is systematic and how errors are caught before reporting.

## Common mistakes

- **Recording only one side.** Every transaction is both a debit and a credit of equal value. A one-sided entry breaks the balance, which is how the books expose it.
- **Reading the balance sheet as a record of a period.** It is a snapshot at a specific point in time.
- **Reading statements without checking the basis.** Cash basis records a transaction when cash changes hands; accrual basis records it when the economic event occurs. That distinction, covered in `stat-accrual-cash-basis`, explains why a profitable business can run out of cash, and why financial statements must be read in the context of the accounting method used.

## Cross-References

- stat-accounting-cycle
- stat-chart-of-accounts
- stat-balance-sheet
- stat-accrual-cash-basis
