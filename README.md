# TIC-80 TypeScript starter

Write a [TIC-80](https://tic80.com/) game in TypeScript. [TypeScriptToLua](https://typescripttolua.github.io/) compiles the project to one Lua text cartridge.

[Use this template](https://github.com/drewbitt/typescript-to-lua-tic80/generate) to create a repository.

## Before you start

- Node.js 22 or newer
- pnpm, using the version pinned in `package.json`
- [TIC-80 Pro](https://github.com/nesbox/TIC-80/wiki/PRO-Version), or a source build made with `BUILD_PRO=On`, to open and save Lua text cartridges

Run `npx get-pnpm` if pnpm isn't installed.

## Get started

```sh
pnpm install --frozen-lockfile
pnpm start
```

`pnpm start` builds `index.lua` and opens it in TIC-80. Set `TIC80_BIN` to the path of your TIC-80 Pro executable if you launch it with a different command.

## Night Relay

Steer a skiff through two storm-flooded sectors. Recover three amber power cells in each sector and bring them back to the relay. Contact with a patrol drone damages the hull. Dashing lets you pass through a drone and takes a moment to recharge. The cartridge keeps your best score between runs.

Use the arrow keys to steer, Z to launch or dash, and X to pause. On the results screen, Z starts another run and X returns to the title.

## Project files

| File | Contents |
| --- | --- |
| `index.ts` | TIC-80 callbacks and the game loop |
| `game/` | Sector data, simulation, and rendering |
| `assets.lua` | Cartridge metadata, sprites, maps, sound, and music |
| `index.lua` | Generated Lua project |
| `dist/` | Exported cartridges and players |

TIC-80 expects its callbacks in Lua's global table. Define them with `globalThis`:

```ts
globalThis.TIC = function TIC() {
	// Runs once per frame.
};
```

TypeScriptToLua emits this as `_G.TIC`. `tic.d.ts` also declares `BOOT`, `OVR`, `SCN`, `MENU`, and `BDR`.

## Editing cartridge resources

Run `pnpm edit:assets` to open `assets.lua` in the TIC-80 editors. Save sprites, maps, sounds, and palette changes there. While `pnpm dev` is running, a save rebuilds `index.lua` and you can restart the game to see the changes.

To recover resources from a saved text project, run `pnpm sync-assets path/to/cart.lua`. With no path, this command imports from `index.lua`. Generated projects and exports are ignored by Git.

The [cartridge metadata](https://github.com/nesbox/TIC-80/wiki/Cartridge-Metadata) and [external editor](https://github.com/nesbox/TIC-80/wiki/External-Editor) pages document the text format.

## Commands

| Command | Purpose |
| --- | --- |
| `pnpm build` | Type-check, bundle the TypeScript modules, and add `assets.lua` to `index.lua` |
| `pnpm dev` | Rebuild `index.lua` when TypeScript, assets, or build configuration changes |
| `pnpm edit:assets` | Open the asset source in TIC-80 |
| `pnpm export` | Build and export the binary cartridge to `dist/` |
| `pnpm start` | Build and open the cartridge in TIC-80 |
| `pnpm play` | Open the existing cartridge without rebuilding |
| `pnpm sync-assets [cart.lua]` | Import metadata and resource comments from a saved Lua text project |
| `pnpm test` | Test cartridge-data handling and run a complete build |
| `pnpm typecheck` | Check the project with native TypeScript 7 |

## Export Night Relay

Use TIC-80 Pro 1.4.1 to build the binary cartridge. Free TIC-80 players can run the exported `.tic`.

```sh
pnpm export
```

Pass any of `linux`, `windows`, or `web` to also export editorless Linux x64, Windows x64, or browser players. TIC-80 downloads the player templates for these targets, so use a network-enabled TIC-80 Pro build.

```sh
pnpm export linux windows web
```

Outputs use the cartridge title and go to `dist/`. The exporter verifies the cart embedded in each player and fixes the browser ZIP's file modes. Extract the browser ZIP and host its contents over HTTP.

GitHub Actions builds a pinned TIC-80 Pro runtime, runs 12 frames of the exported cart, and uploads it as the `tic80-cartridge` workflow artifact.

## Why two TypeScript packages?

TypeScriptToLua uses the TypeScript 6 compiler API. The build keeps Microsoft's TypeScript 6 compatibility package for Lua output and runs native TypeScript 7 as a separate type check. The Lua bundle includes the runtime helpers the game uses.
