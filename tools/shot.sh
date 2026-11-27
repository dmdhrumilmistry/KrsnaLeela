#!/usr/bin/env bash
# Render a screenshot of the game under a virtual display (software GL).
# usage: tools/shot.sh <user args...>   e.g. tools/shot.sh --shot=gokula:morning
cd "$(dirname "$0")/.."
exec xvfb-run -a -s "-screen 0 1280x720x24" godot --rendering-driver opengl3 --resolution 1280x720 --path . -- "$@"
