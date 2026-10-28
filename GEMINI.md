# Project Guardrails & Guidelines

## System Execution & Power-State Safety
- **No Autonomous Shutdowns**: Never run system shutdown, restart, logoff, or sleep commands (e.g., `shutdown`, `Stop-Computer`, `Restart-Computer`) autonomously or as part of automated task completion.
- **Immediate User Instruction Only**: Only execute a system shutdown or reboot when the user explicitly and specifically instructs to do so in the immediate current turn.
- **No Stale Carry-Over**: Never carry over shutdown instructions from earlier turns or backlog goals into subsequent turns.
