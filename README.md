# Vertex Extensions (archived)

The signed extension registry for **older Vertex builds**. This repository is
archived: nothing is published here any more, and the registry stays frozen as
it is. Newer Vertex versions have ad blocking and the proxy built in and do not
need it.

Older builds still read the registry from this repository, which is why it is
kept online rather than deleted. Downloads and release notes are at
<https://kvlsx.github.io/vertex-site/>.

> **Security:** extensions are **data only** — signed JSON that describes a
> capability the app already has. No executable code is fetched or run.

## How older builds consume this repo

Vertex fetches the registry index and the individual manifests via raw GitHub
URLs, without authentication:

- Registry index:
  `https://raw.githubusercontent.com/kvlsx/vertex-extensions/main/registry.json`
- A manifest, e.g.:
  `https://raw.githubusercontent.com/kvlsx/vertex-extensions/main/extensions/ublock-origin/manifest.json`

Every file comes with a detached Ed25519 signature next to it (`registry.json.sig`,
`manifest.json.sig`). The app checks it against the public key compiled into it
(also in [`keys/public.pem`](keys/public.pem)) and rejects anything that does not
verify.

## Registry format (`registry.json`)

```json
{
  "schemaVersion": 1,
  "name": "Vertex Extensions Registry",
  "updated": "2026-09-23",
  "extensions": [
    {
      "id": "ublock-origin",
      "name": "uBlock Origin",
      "version": "1.2.0",
      "description": "...",
      "author": "...",
      "type": "adblocker",
      "manifest": "extensions/ublock-origin/manifest.json",
      "icon": "https://raw.githubusercontent.com/kvlsx/vertex-extensions/main/icons/ublock-origin.svg"
    }
  ]
}
```

## Plugin types

The manifest schema ([`schema/manifest.schema.json`](schema/manifest.schema.json))
knows three types. There is no fourth: nothing downloaded can execute.

- **`adblocker`** — activates the app's built-in content blocker with the filter
  list URLs from the manifest. Examples: [`ublock-origin`](extensions/ublock-origin/manifest.json),
  [`idcac`](extensions/idcac/manifest.json).
- **`proxy`** — routes all or selected services through an HTTP or SOCKS5 proxy
  the user configures. Example: [`foxyproxy`](extensions/foxyproxy/manifest.json).
- **`service-pack`** — adds web services to the hub. Since Vertex 0.0.88
  services live in the app's own catalog and the registry carries no service
  packs; the type stays readable so packs installed earlier keep working and
  can still be removed.

## Repository layout

```
registry.json(.sig)               # index of the extensions, signed
schema/manifest.schema.json       # JSON Schema for manifests
extensions/<id>/manifest.json     # one folder per extension, each with a .sig
icons/                            # extension icons referenced by the registry
keys/public.pem                   # public half of the signing key
tools/validate.js                 # checks signatures, ids and paths
```
