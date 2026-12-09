#!/usr/bin/env bash
# Builds Storybook as it was before this branch's change: at the commit where the branch left origin/main.
# Usage, from the worktree being shown: build-before.sh [commit]
# Pass a commit to build that instead, such as the one a merged pull request started from.
# Prints the folder of the built Storybook, tmp/screenshots/before-<commit>/storybook-static. A build that's already
# there is reused. The temporary worktree it builds in is removed afterwards.
set -euo pipefail

root="$(git rev-parse --show-toplevel)"
git -C "$root" fetch --quiet origin main
base="$(git -C "$root" rev-parse "${1:-$(git -C "$root" merge-base origin/main HEAD)}")"
short="$(git -C "$root" rev-parse --short "$base")"
target="$root/tmp/screenshots/before-$short"

if [[ -f "$target/storybook-static/index.json" ]]; then
  echo "$target/storybook-static"
  exit 0
fi

# The common git folder's parent is the main checkout, where CLAUDE.md keeps worktrees.
main_checkout="$(cd "$(git -C "$root" rev-parse --git-common-dir)/.." && pwd)"
tree="$main_checkout/.claude/worktrees/before-$short-$$"
git -C "$root" worktree add --quiet --detach "$tree" "$base"
trap 'git -C "$root" worktree remove --force "$tree" >/dev/null 2>&1 || true' EXIT

(cd "$tree" && pnpm install --frozen-lockfile --silent >&2 && pnpm build-storybook >&2)
mkdir -p "$target"
rm -rf "$target/storybook-static"
cp -R "$tree/storybook-static" "$target/storybook-static"
echo "$target/storybook-static"
