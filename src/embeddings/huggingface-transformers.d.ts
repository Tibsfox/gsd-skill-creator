/**
 * Type shim for the optional `@huggingface/transformers` package.
 *
 * The package is an optional dependency: npm drops it, without failing the
 * install, when a package under it cannot be installed. `embedding-service.ts`
 * loads it with a dynamic `import()` inside a try/catch and falls back to the
 * heuristic embedder when the import throws, and it carries its own local type
 * stubs for what it uses. The runtime therefore never needed the package, but
 * `tsc` still had to resolve the import specifier, so the build failed with
 * TS2307 on any machine where the package was absent.
 *
 * This shorthand declaration lets the build pass with or without the package.
 * It types the module as `any`; the call site casts the import to the shape it
 * uses.
 */

declare module '@huggingface/transformers';
