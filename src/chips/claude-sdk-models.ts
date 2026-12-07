/**
 * Model IDs for the Messages API (sdk backend) call sites.
 *
 * The Messages API takes full model IDs, not the Claude Code CLI aliases
 * ('sonnet', 'haiku') that the claude-cli backend of the same call sites
 * passes to `claude -p`. Keep one constant per tier here so the sdk route of
 * every call site moves together when a model is retired.
 *
 * @module chips/claude-sdk-models
 */

/** Sonnet tier for the sdk backend (the CLI side uses the 'sonnet' alias). */
export const SDK_SONNET_MODEL = 'claude-sonnet-5';

/** Haiku tier for the sdk backend (the CLI side uses the 'haiku' alias). */
export const SDK_HAIKU_MODEL = 'claude-haiku-5-5';
