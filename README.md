<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/inkeri-wordmark-dark.svg">
    <img src="docs/brand/inkeri-wordmark.svg" alt="Inkeri" height="64">
  </picture>
</h1>

<p align="center">
  A notes app for <a href="https://orgmode.org">org-mode</a> files, on Mac, iPad and iPhone.<br>
  You edit formatted text, and each note is kept as one plain org file.
</p>

<p align="center">
  <a href="https://hjkl.io/inkeri">Website</a> ·
  <a href="#getting-the-app">Get the app</a> ·
  <a href="#host-an-always-on-peer">Host an always-on peer</a> ·
  <a href="docs/sync.md">How sync works</a>
</p>

<p align="center">
  <a href="https://github.com/hjkl-io/inkeri/actions/workflows/ci.yml"><img src="https://github.com/hjkl-io/inkeri/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  &nbsp;
  <a href="LICENSE">MIT licence</a>
</p>

<p align="center">
  <img src="docs/images/source.webp" width="820" alt="A note in Inkeri with headings, checkboxes and due dates, next to a panel showing its org source.">
</p>

<p align="center">
  <img src="docs/images/shared.webp" width="400" alt="A shared page, with a cursor labelled Jonas at the end of a line.">
  &nbsp;
  <img src="docs/images/agenda.webp" width="400" alt="The agenda on an iPhone, with one overdue task and the first of the next 7 days.">
</p>

Org-mode is a fine way to keep notes, tasks and code in plain text, and it has
mostly lived inside Emacs. Inkeri gives the same files an editor that shows
them formatted, on the devices you carry. The file underneath stays an org file
that Emacs, or anything else, can open. Here is what you get:

- **Formatted text over a plain file.** A whole org file is one page you can
  scroll, with headings, TODO states, dates, folding and code blocks. Text you
  don't touch is never rewritten, and anything the editor doesn't know stays as
  you wrote it. The **Source** panel shows the file itself, and you can edit it
  there.
- **No account and no server.** Notes sync directly between your devices, and
  everything between them is encrypted. Scan a QR code once and every page,
  journal day and folder follows. Edits made at the same time, or while
  offline, merge.
- **Pages you can share.** Give someone a code and you both edit the page. You
  see who is there and where they are typing.
- **A peer that stays on, if you want one.** Devices sync only while they are
  online together. A small service you can [host yourself](#host-an-always-on-peer)
  covers the gaps, and it cannot read your notes.
- **A journal, folders and an agenda.** There is a journal page for each day
  and ordinary pages in folders. You can search, link pages to each other, and
  see dated headings from every page in one agenda.
- **Your notes can leave.** Import and export everything as a zip of `.org`
  files.

> **Inkeri is experimental.** Formats may change, and the encryption has not
> been independently reviewed. Keep a copy of anything you care about. See
> [SECURITY.md](SECURITY.md).

## Getting the app

Inkeri is in testing, and you are welcome to try it. The builds go out through
TestFlight for Mac, iPad and iPhone. To join, write to me at
[rezmuh@hjkl.io](mailto:rezmuh@hjkl.io) with the email of your Apple Account,
so I can invite you.

You can also [build it from source](#build-it-from-source), as a desktop app
for Mac or Linux or in a browser.

## A closer look

**Editor.** Move a heading or a list item with Alt+Up and Alt+Down, or drag it
by the grip on its left. Headings you fold stay folded, on every device of
yours. Scheduling and deadlines go on headings, as they do in Emacs.

**Your devices.** One device shows a QR code and the other scans it. Both show
the same six digits, and you confirm on the first. Devices on the same network
find each other without the internet.

**Shared pages.** The **Live** button in a page's header gives you a code for
that page alone. Live editing is new and still being worked on. A journal day
can't be shared, but you can copy one to an ordinary page.

**Themes.** There are nine: Inkeri's own light and dark, three from Rosé Pine
and four from Catppuccin. Inkeri can also follow your device's setting.

<p align="center">
  <img src="docs/images/theme-light.webp" width="270" alt="A note with the Light theme.">
  &nbsp;
  <img src="docs/images/theme-dawn.webp" width="270" alt="A note with the Rosé Pine Dawn theme.">
  &nbsp;
  <img src="docs/images/theme-mocha.webp" width="270" alt="A note with the Catppuccin Mocha theme.">
</p>

### Before you use it

- **Share codes can't be taken back.** Anyone with the code to a page can read
  and edit it.
- **A paired device stays paired.** There is no button to remove a device, and
  no way to cut off its access.
- **An unpaired browser copy keeps only the last page you had open** when it is
  reloaded. Once paired, all pages are kept by the local sync service.

### Coming

A window for managing who a page is shared with, org tables in the editor, more
options in search and settings, and an assistant inside the app.

## Build it from source

You need the tools listed under [Development](#development). From a checkout:

```bash
cd crates/app
npm install
npm run tauri dev                    # the desktop app
```

It keeps your pages on this device and runs the sync service itself. To use a
browser instead, run that service next to it:

```bash
cargo run -p inkeri-p2p -- serve     # leave it running

# in a second terminal, in crates/app
npm run dev                          # then open http://127.0.0.1:1420
```

In a browser, the editor works without the service; you need it to pair devices,
share pages and keep more than one page. To try syncing on one machine, use a second
browser profile with its own service:
`cargo run -p inkeri-p2p -- serve --port 4456 --data /tmp/inkeri-second`, opened
at `http://127.0.0.1:1420/?live=4456`.

## How sync works

Devices talk to each other directly using [iroh](https://iroh.computer) and
merge edits with [Automerge](https://automerge.org).

- **My devices,** under Settings → Sync and devices. One device shows a QR code, and the
  other scans or pastes it. Both show the same number, and you confirm on the
  first one. The code works once, for five minutes. From then on every page and
  journal day syncs both ways, new pages included. Journal days match by date; a
  day written on both devices before they met becomes one page holding both
  texts.
- **Other people,** with the **Live** button in the page header. An ordinary
  page can be shared by code and edited by both sides at once. A journal day
  cannot be shared; the panel offers to copy the day to an ordinary page
  instead.

By default a device is found through the public relays run by n0, the makers of
iroh. They pass on encrypted traffic when two devices can't connect directly.
Devices on the same network also find each other without the internet.
`serve --lan` uses no relay and works on the local network only.

### Host an always-on peer

Devices sync only while they are online together. An always-on peer stays up for
them: each device leaves its changes there and picks up the others'.

```bash
cargo run -p inkeri-p2p -- peer                             # data in ~/.inkeri/peer

# or in Docker, on a machine that stays on
docker compose up -d
docker compose logs                                         # prints the peer's code
```

Enter the code it prints under **Always-on peer** in Settings → Sync and devices on one
paired device. The others learn of it by themselves. Anyone who has that code can store
notes on the peer, so treat it like a password for the peer's disk; it gives no
access to anyone's notes.

### What protects what

Notes are encrypted between devices, and relays only pass on ciphertext. What an
always-on peer stores is encrypted on your device first, with a key made from the
pairing secret, which the peer is never given. It sees how many notes there are,
how large and frequent their changes are, and which device sent them; not text,
titles, dates or page names.

On your own devices notes are plain files. Codes are the only access control:
anyone with a share code can read and edit that page. A pairing code gives
nothing until you confirm the device that used it; a device you let in gets
everything. A removed device keeps the secret it already has.

## Layout

```
crates/core      org parser, editor document and agenda
crates/core-wasm WebAssembly bridge to the core, used by the app
crates/app       the app: TypeScript editor and Tauri 2 shell for desktop and iPad
crates/store     the desktop app's pages in SQLite, with search and agenda
crates/p2p       peer-to-peer sync, live editing and the always-on peer
docs             how the parts work
scripts/apple    signing and building for TestFlight
```

Start with [docs/architecture.md](docs/architecture.md), then
[docs/sync.md](docs/sync.md) for sync and encryption or
[docs/editor.md](docs/editor.md) for the editor. Making a release is in
[docs/releasing.md](docs/releasing.md). `crates/app/src-tauri` is its own Cargo project
because it needs the platform's webview libraries.

## Development

With [Nix](https://nixos.org), `nix develop` (or `direnv` with `use flake`)
provides every tool on Linux and Apple silicon Macs. Without it, install the Rust
version in `rust-toolchain.toml` with the `wasm32-unknown-unknown` target, Node 24
and, for the desktop app, webkit2gtk 4.1 (Linux) or Xcode (macOS).

```bash
cargo fmt --all -- --check
cargo clippy --workspace --all-targets -- -D warnings
cargo test --workspace

cd crates/app
npm install
npm run build         # WASM bridge, type check and bundle
npm run dev           # browser version on 127.0.0.1:1420
npm run tauri dev     # desktop app
npm run test:doc      # editor and document loop, in Node
npm run test:live     # live editing; needs `cargo build -p inkeri-p2p`
npm run test:space    # pairing and the always-on peer; same
npm run test:browser  # the app in headless Chromium; also test:shell, test:live-app, test:space-app
```

In the Nix shell, `just` lists shortcuts; `just check` runs the Rust checks.

On Linux the Nix shell links Rust programs with `mold`. On macOS it provides only
the Docker command line, so start Docker Desktop or Colima yourself.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Please report security problems
[privately](SECURITY.md).

## License

[MIT](LICENSE)
