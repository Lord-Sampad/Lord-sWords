# Project Guardrails & Guidelines

## System Execution & Power-State Safety
- **No Autonomous Shutdowns**: Never run system shutdown, restart, logoff, or sleep commands (e.g., `shutdown`, `Stop-Computer`, `Restart-Computer`) autonomously or as part of automated task completion.
- **Immediate User Instruction Only**: Only execute a system shutdown or reboot when the user explicitly and specifically instructs to do so in the immediate current turn.
- **No Stale Carry-Over**: Never carry over shutdown instructions from earlier turns or backlog goals into subsequent turns.

## OpenXML & DOCX Compatibility Invariants
- **OpenXML Standard Compliance**: Always implement new document features and modify existing features adhering to the Office Open XML standard (ECMA-376 / ISO/IEC 29500 / WordprocessingML).
- **Bi-directional DOCX Parity**: Any formatting, structural element, style, annotation, or layout capability added to the editor canvas or document state must be fully compatible with `.docx`. Ensure corresponding serialization into valid OpenXML during export and accurate parsing during import.
- **Clean Microsoft Word Round-tripping**: Avoid introducing proprietary canvas structures or ad-hoc styling that break `.docx` schema validation, corrupt documents, or fail to render cleanly in native Microsoft Word.
- **Reference Implementation**: When implementing complex OpenXML features, align with standard WordprocessingML tags (`w:p`, `w:r`, `w:rPr`, `w:pPr`, `w:tbl`, `w:tc`, `w:comment`, `w:sdt`, `w:numPr`, etc.) and the codebase's `docxReferenceEngine` / `tauriDocxService`.
