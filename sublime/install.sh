#!/bin/sh
# Copy Sublime config into place (copies, not symlinks: Sublime didn't pick up symlinked files).
# Re-run after editing the files in this directory.
D="$HOME/Library/Application Support/Sublime Text/Packages/User"
mkdir -p "$D"
for f in "Default (OSX).sublime-keymap" "Preferences.sublime-settings"; do
  rm -f "$D/$f"
  cp "$(dirname "$0")/$f" "$D/$f"
done
