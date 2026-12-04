#!/usr/bin/env bash
# rexec: run a heavy command (screenshots, botplay sweeps, test suites, builds) on a remote build host in a synced copy of
# this repo, then pull outputs back. Offloads the local machine; several agents can run at once (one remote dir per slot).
#
#   tools/remote/rexec.sh [--slot NAME] [--pull PATH]... [--no-pull] [--local-fallback] -- <command...>
#
#   --slot NAME       remote work dir ~/work/<repo>-<NAME> (default: $REXEC_SLOT or "main"); give each agent its own slot
#   --pull PATH       repo-relative path to copy back after the run (repeatable; default: out/)
#   --no-pull         copy nothing back
#   --local-fallback  if the host is unreachable, run the command locally instead of failing (exit code 75 otherwise)
# Env: REXEC_HOST (default om1), REXEC_BASE (default work), REXEC_ENV (extra "K=V K=V" exported remotely).
# The local tree is canonical: rsync pushes it (minus .git, node_modules, dist, out, .tracker, skill installs) before every run.
# One persistent ssh ControlMaster connection is reused (opening many ssh connections in a burst got port 22 refused once).
set -euo pipefail
cd "$(dirname "$0")/../.."
ROOT=$PWD REPO=$(basename "$ROOT")
HOST=${REXEC_HOST:-om1} BASE=${REXEC_BASE:-work} SLOT=${REXEC_SLOT:-main}
PULLS=() NOPULL=0 FALLBACK=0
while [ $# -gt 0 ]; do
  case "$1" in
    --slot) SLOT=${2:?}; shift ;;
    --pull) PULLS+=("${2:?}"); shift ;;
    --no-pull) NOPULL=1 ;;
    --local-fallback) FALLBACK=1 ;;
    --) shift; break ;;
    -h|--help) sed -n 2,14p "$0"; exit 0 ;;
    *) break ;;
  esac
  shift
done
[ $# -gt 0 ] || { echo "rexec: no command (usage: tools/remote/rexec.sh [--slot S] -- cmd...)" >&2; exit 2; }
[[ "$SLOT" =~ ^[A-Za-z0-9_.-]+$ ]] || { echo "rexec: bad slot '$SLOT'" >&2; exit 2; }
[ ${#PULLS[@]} -gt 0 ] || PULLS=(out/)
mkdir -p "$HOME/.ssh/cm"
SSH=(ssh -o BatchMode=yes -o ConnectTimeout=8 -o ControlMaster=auto -o "ControlPath=$HOME/.ssh/cm/%r@%h:%p" -o ControlPersist=2h)
RDIR="$BASE/$REPO-$SLOT"

if ! "${SSH[@]}" "$HOST" true 2>/dev/null; then
  if [ "$FALLBACK" = 1 ]; then echo "rexec: $HOST unreachable, running locally" >&2; exec bash -c "$(printf '%q ' "$@")"; fi
  echo "rexec: $HOST unreachable (use --local-fallback to run here)" >&2; exit 75
fi
RS=(rsync -a --delete -e "${SSH[*]}"
  --exclude .git/ --exclude node_modules/ --exclude dist/ --exclude out/ --exclude .tracker/
  --exclude .claude/ --exclude .agents/ --exclude .cursor/ --exclude .opencode/ --exclude .pi/)
"${SSH[@]}" "$HOST" "mkdir -p $RDIR"
"${RS[@]}" ./ "$HOST:$RDIR/"
CMD=$(printf '%q ' "$@")
# Remote jobs show up on the swarm trackers (game-factory dashboard and metatrack read .tracker/events/<id>.jsonl) as lane "<host>-<slot>".
LANE="$HOST-$SLOT" T0=$(date +%s)
track() { # state pct msg
  [ "${REXEC_TRACK:-1}" = 1 ] || return 0
  mkdir -p .tracker/events
  python3 -c 'import json,sys,datetime;print(json.dumps({"t":datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="milliseconds").replace("+00:00","Z"),"agent":sys.argv[1],"state":sys.argv[2],"pct":int(sys.argv[3]),"msg":sys.argv[4],"host":sys.argv[5],"remote":True}))' \
    "$LANE" "$1" "$2" "$3" "$HOST" >> ".tracker/events/$LANE.jsonl" 2>/dev/null || true
}
SHOWN="$*"; track start 0 "$HOST: ${SHOWN:0:120}"
set +e
"${SSH[@]}" "$HOST" "cd $RDIR && export SCRATCH=\$HOME/$BASE/.scratch-$SLOT REXEC_REMOTE=1 ${REXEC_ENV:-} && mkdir -p \$SCRATCH && bash -lc $(printf '%q' "$CMD")"
CODE=$?
set -e
if [ "$CODE" = 0 ]; then track done 100 "$HOST ok in $(( $(date +%s) - T0 ))s: ${SHOWN:0:100}"; else track failed 100 "$HOST exit $CODE after $(( $(date +%s) - T0 ))s: ${SHOWN:0:100}"; fi
if [ "$NOPULL" = 0 ]; then
  for p in "${PULLS[@]}"; do
    [[ "$p" != /* && "$p" != *..* ]] || { echo "rexec: refusing pull path '$p'" >&2; continue; }
    mkdir -p "$(dirname "$p")"
    rsync -a -e "${SSH[*]}" "$HOST:$RDIR/$p" "$p" 2>/dev/null || true
  done
fi
exit $CODE
