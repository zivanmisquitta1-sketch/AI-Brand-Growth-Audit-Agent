---
trigger: always_on
---

---
description: Workspace rule to protect the SKILLS folder from being pushed to GitHub
alwaysApply: true
---

# SKILLS Folder Protection

## Rule

If a `SKILLS` folder exists anywhere in the workspace, **never push it — or any file inside it — to GitHub.**

This applies to:
- Direct `git push` commands
- Any automated or scripted push operations
- Staged commits that include files from `SKILLS/`

## Override

Only push the `SKILLS` folder or its contents if the user **explicitly instructs you to do so** in that session.

## Default Stance

> **When in doubt — do not push. Protect the folder.**