#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."

publish=false
if [[ ${1:-} == --publish ]]; then
    if (( $# != 1 )); then
        echo 'Usage: bash ./deploy/build_prod.sh --publish' >&2
        exit 2
    fi
    publish=true
    shift
fi

npm run build -- "$@"

if [[ $publish == true ]]; then
    exec ./node_modules/.bin/gh-pages --dist dist --remote origin --branch gh-pages --nojekyll
fi
