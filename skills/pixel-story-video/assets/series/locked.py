# -*- coding: utf-8 -*-
"""Run a command while holding a named lock, so the episodes being built side by side take turns at the heavy steps.
  python3 ../locked.py gpu    ../tts/.venv/bin/python scripts/gen_voice_v2.py     (voice: one at a time)
  python3 ../locked.py render npx hyperframes@0.8.168 render ...                  (snapshot / check / render: one at a time)"""
import sys, os, fcntl, subprocess
f = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '.lock-' + sys.argv[1]), 'w')
fcntl.flock(f, fcntl.LOCK_EX)
sys.exit(subprocess.run(sys.argv[2:]).returncode)
