# TIC-80 TypeScript starter

Write a [TIC-80](https://tic80.com/) game in TypeScript. [TypeScriptToLua](https://typescripttolua.github.io/) compiles the project to one Lua text cartridge.

[Use this template](https://github.com/drewbitt/typescript-to-lua-tic80/generate) to create a repository.

## Get started

Use Node.js 22 or newer, the pnpm version pinned in `package.json`, and [TIC-80 Pro](https://github.com/nesbox/TIC-80/wiki/PRO-Version) or a source build with `BUILD_PRO=On`.

```sh
pnpm install
pnpm start
```

`pnpm start` builds `index.lua` and opens **Cell Run**. Use the arrows to collect five power cells in 15 seconds. Press Z to restart. For a custom TIC-80 executable path, edit the `play` script in `package.json`.

## Develop

- Write game code in `index.ts` and import modules as needed. Declare TIC-80 callbacks on `globalThis`, as in `globalThis.TIC`.
- Run `pnpm dev` to rebuild when TypeScript changes, or `pnpm play` to open the current cart.
- In the TIC-80 console, enter `load assets.lua` to edit sprites, maps, or sound. Save the asset file and run `pnpm build` to include your edits.

If you edit resources in `index.lua`, pause the watcher, save, then run `pnpm sync-assets`. [TIC-80 text project format](https://github.com/nesbox/TIC-80/wiki/External-Editor)

## Export a cartridge

```sh
pnpm build
tic80 --cli --skip --fs=. --cmd "load index.lua & save game.tic & exit"
```

The free TIC-80 player can open `game.tic`.

## Checks

`pnpm test` runs the asset tests and builds the cart. TypeScriptToLua uses the TypeScript 6 compiler API. `pnpm typecheck` runs the separate native TypeScript 7 check.
