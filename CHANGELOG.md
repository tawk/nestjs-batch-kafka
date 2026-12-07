# Changelog

## 11.0.0

- **Breaking Change** Requires NestJS 11: the `@nestjs/common` and `@nestjs/microservices` peer dependencies are `^11.0.0` (the previous `>=9.0.0 || < 11` ranges matched every version). NestJS 9 apps stay on 0.1.1
- **Breaking Change** `@nestjs/core`, `@nestjs/platform-express` and `reflect-metadata` are no longer peer dependencies; an app that uses them declares them itself
- **Breaking Change** Requires Node 20.19.0 or later
- **Breaking Change** The package ships only `dist`, the README, the CHANGELOG and the license; remove any import of a `lib/` or `test/` path and import from the package root
- `BatchKafkaOptionsConfig` carries the Kafka server options (`client`, `consumer`, `subscribe`, `deserializer`, …) under `strictNullChecks`; a cast such as `{ … } as BatchKafkaOptionsConfig` is no longer needed
- `KafkaBatchDeserializer#mapToSchema` types its options as `{ channel?: string }`
- `KafkaBatchServer#getMessageHandler` and `#handleMessage` take `EachBatchPayload | EachMessagePayload`, so the declarations compile with `skipLibCheck: false`; a per-message payload goes to `ServerKafka#handleMessage`
- `types` points at `dist/index.d.ts`
- `dist` is compiled to ES2022 (was ES2021)
- Dev: npm instead of yarn; `.nvmrc` 20.20.2; the peer dependencies are also dev dependencies; the Nest CLI and unused dev packages removed
- Dev: TypeScript 6 with `strict`, `@types/node` 20
- Dev: ESLint 10 flat config on the `@tawk.to/nx-generators` baseline (typescript-eslint 8, `eslint-plugin-import-x`, `eslint-config-prettier`)
- Dev: Prettier 3 with the `@tawk.to/nx-generators` `.prettierrc`, `.prettierignore` and `.editorconfig`
- Dev: Jest 30, ts-jest 29.4; `npm test` runs the Kafka integration tests
- Dev: husky 9 and lint-staged 16 with `.lintstagedrc.mjs`
- Dev: `typecheck`, `lint` (ESLint and the Prettier check), `lint:fix`, `prebuild`, `sanity` and `prepublishOnly` scripts
- Dev: `tsconfig.json` (IDE and typecheck, specs included) and `tsconfig.build.json` (build)
- Dev: scoped `glob` / `minimatch` overrides under Jest and typescript-eslint; `cross-spawn` 7.1.2 and `minimatch` 11.0.10 in the lockfile
- Dev: the publish workflow runs only on manual dispatch
