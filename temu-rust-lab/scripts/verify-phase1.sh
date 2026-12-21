#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if [ -f "$HOME/.cargo/env" ]; then
  # shellcheck disable=SC1091
  source "$HOME/.cargo/env"
fi

echo "=== [1/6] Podman Compose config ==="
if command -v podman-compose >/dev/null 2>&1; then
  podman-compose -f infra/podman/compose.yaml config >/dev/null
  echo "OK: podman-compose config"
elif [ "${SKIP_PODMAN:-0}" = "1" ]; then
  echo "SKIP: podman-compose no instalado (SKIP_PODMAN=1)."
  echo "Pendiente: sudo apt update && sudo apt install -y podman podman-compose uidmap passt dbus-user-session aardvark-dns catatonit"
else
  echo "ERROR: podman-compose no instalado. Ejecuta el comando sudo apt o usa SKIP_PODMAN=1."
  exit 1
fi

echo "=== [2/6] cargo test -p core-domain ==="
cargo test -p core-domain

echo "=== [3/6] cargo check --target wasm32-unknown-unknown -p core-wasm ==="
cargo check --target wasm32-unknown-unknown -p core-wasm

echo "=== [4/6] cargo check -p api-server ==="
cargo check -p api-server

echo "=== [5/6] cargo test -p api-server ==="
cargo test -p api-server

echo "=== [6/6] TypeScript strict check (docs/ai-studio-pack/) ==="
pnpm --package=typescript dlx tsc --noEmit --strict --target ES2022 --module ESNext --moduleResolution Bundler \
  docs/ai-studio-pack/types.ts \
  docs/ai-studio-pack/catalog.mock.ts \
  docs/ai-studio-pack/repositories.ts

echo "=== PHASE 1 VERIFICATION PASSED ==="
