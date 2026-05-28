# nf3 optional dependency realpath repro

Minimal reproduction for an `nf3` crash when `@vercel/nft` reports a missing platform optional package path that exists as a dangling symlink.

This does **not** use Spiceflow or any framework code.

## Reproduce

```sh
pnpm install
pnpm repro
```

The `pnpm repro` script creates a tiny package fixture directly in `node_modules`:

- `repro-native-loader` dynamically requires a platform package inside `try/catch`
- `repro-native-loader-linux-x64` exists and is the fallback package
- `repro-native-loader-win32-x64` is a dangling symlink that mimics a non-current-platform optional native package

## Actual output

```txt
Error: ENOENT: no such file or directory, realpath '/.../node_modules/repro-native-loader-win32-x64'
    at async Module.realpath (node:internal/fs/promises:1181:10)
    at async .../node_modules/nf3/dist/_chunks/trace.mjs:116:16
    at async Promise.all (index 3)
    at async traceNodeModules (.../node_modules/nf3/dist/_chunks/trace.mjs:114:41)
```

## Expected behavior

`traceNodeModules()` should not crash on missing optional dependency paths. Missing traced files should be skipped, and missing parent paths should be dropped when computing package parent relationships.

The optional dependency copy pass already resolves optional dependencies with `try: true`, so only optional dependencies that actually exist on disk should be copied.

## Why this matters

Real native packages often use this shape:

```txt
@scope/core
  ├─ optionalDependencies
  │  ├─ @scope/core-darwin-arm64
  │  ├─ @scope/core-linux-x64-gnu
  │  └─ @scope/core-win32-x64-msvc
  └─ runtime code dynamically requires the platform package
```

The crash was originally observed with `@takumi-rs/core`, where non-current-platform optional packages can appear as symlinks whose target package was not installed.
