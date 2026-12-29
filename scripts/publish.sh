#!/bin/sh
# Tests and builds the app, then puts the finished files on the gh-pages branch, which is what
# GitHub Pages serves. The branch holds only those files, one commit per release.
set -eu
cd "$(dirname "$0")/.."

# What goes out has to be in the history, or nobody can tell later what a release was made of.
if [ -n "$(git status --porcelain)" ]; then
  echo "Uncommitted changes: commit them first." >&2
  exit 1
fi

npx ng test --watch=false
npx ng build

out=dist/feedme-mobile/browser
# Pages would otherwise run the files through Jekyll.
touch "$out/.nojekyll"

git fetch -q origin
parent=$(git rev-parse -q --verify refs/remotes/origin/gh-pages || true)

# A separate index, so the working copy and what is staged in it are left alone.
index=$(mktemp -d)/index
tree=$(
  export GIT_INDEX_FILE="$index"
  git --work-tree="$out" add -A -f .
  git write-tree
)
commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "Release $(git rev-parse --short HEAD)")

# Sent in one piece: above the default 1 MB git streams it, and GitHub answered that with a 408.
git -c http.postBuffer=52428800 push origin "$commit:refs/heads/gh-pages"
