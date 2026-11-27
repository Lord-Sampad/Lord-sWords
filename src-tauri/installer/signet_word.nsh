; =============================================================================
; Signet Word – NSIS Installer Hooks
; File: src-tauri/installer/signet_word.nsh
; =============================================================================
; Uses Tauri 2.x installerHooks API.
;
; The installer UI includes:
;   - Directory Selection Page: Allows the user to choose custom install folder
;   - Start Menu Page: Allows user to choose folder name or check "Do not create shortcuts"
;   - Finish Page: Allows user to check/uncheck desktop shortcut creation
;
; These hooks handle deep Windows Shell integration:
;   - ProgID registration for .docx / .dotx / .odt / .rtf
;   - Setting Signet Word as DEFAULT handler for .docx (requires HKLM write)
;   - Adding "Open with Signet Word" to the shell "Open with" context menu
;   - Registering with Windows "Default Programs" (SetDefaultProgrammable)
;   - Uninstaller shortcut inside chosen Start Menu folder (only if shortcuts enabled)
;   - Issuing SHChangeNotify so Explorer immediately refreshes icons/associations
; =============================================================================

; Customize Start Menu page checkbox label
!define MUI_STARTMENUPAGE_TEXT_CHECKBOX "Do not create shortcuts in the Start Menu"

; -------------------------------------------------------------------------
; POST-INSTALL HOOK
; Runs after Tauri has copied files, created chosen shortcuts, and written base registry keys.
; -------------------------------------------------------------------------
!macro NSIS_HOOK_POSTINSTALL

  ; ===== Optional Start Menu Uninstaller Shortcut ===========================
  ; Only create if user did NOT select "Do not create shortcuts"
  !insertmacro MUI_STARTMENU_WRITE_BEGIN Application
    CreateShortcut "$SMPROGRAMS\$AppStartMenuFolder\Uninstall Signet Word.lnk" "$INSTDIR\uninstall.exe" "" "$INSTDIR\uninstall.exe" 0
  !insertmacro MUI_STARTMENU_WRITE_END

  ; ===== DOCX ProgID ========================================================
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordDocument" "" "Signet Word Document"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordDocument" "FriendlyTypeName" "Signet Word Document"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordDocument\DefaultIcon" "" "$INSTDIR\Signet Word.exe,0"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordDocument\shell" "" "open"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordDocument\shell\open" "" "&Open with Signet Word"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordDocument\shell\open\command" "" '"$INSTDIR\Signet Word.exe" "%1"'

  ; Set as the default handler for .docx
  WriteRegStr HKLM "SOFTWARE\Classes\.docx" "" "SignetWordDocument"
  WriteRegStr HKLM "SOFTWARE\Classes\.docx" "Content Type" "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  WriteRegStr HKLM "SOFTWARE\Classes\.docx" "PerceivedType" "document"
  WriteRegStr HKLM "SOFTWARE\Classes\.docx\OpenWithProgids" "SignetWordDocument" ""

  ; ===== DOTX ProgID ========================================================
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordTemplate" "" "Signet Word Template"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordTemplate" "FriendlyTypeName" "Signet Word Template"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordTemplate\DefaultIcon" "" "$INSTDIR\Signet Word.exe,0"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordTemplate\shell\open\command" "" '"$INSTDIR\Signet Word.exe" "%1"'
  WriteRegStr HKLM "SOFTWARE\Classes\.dotx" "" "SignetWordTemplate"
  WriteRegStr HKLM "SOFTWARE\Classes\.dotx\OpenWithProgids" "SignetWordTemplate" ""

  ; ===== ODT ProgID =========================================================
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordOdt" "" "Signet Word OpenDocument Text"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordOdt" "FriendlyTypeName" "Signet Word OpenDocument Text"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordOdt\DefaultIcon" "" "$INSTDIR\Signet Word.exe,0"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordOdt\shell\open\command" "" '"$INSTDIR\Signet Word.exe" "%1"'
  WriteRegStr HKLM "SOFTWARE\Classes\.odt\OpenWithProgids" "SignetWordOdt" ""

  ; ===== RTF ProgID =========================================================
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordRtf" "" "Signet Word Rich Text Document"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordRtf" "FriendlyTypeName" "Signet Word Rich Text Document"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordRtf\DefaultIcon" "" "$INSTDIR\Signet Word.exe,0"
  WriteRegStr HKLM "SOFTWARE\Classes\SignetWordRtf\shell\open\command" "" '"$INSTDIR\Signet Word.exe" "%1"'
  WriteRegStr HKLM "SOFTWARE\Classes\.rtf\OpenWithProgids" "SignetWordRtf" ""

  ; ===== "Open With" Application Registration ==============================
  WriteRegStr HKLM "SOFTWARE\Classes\Applications\Signet Word.exe" "" "Signet Word"
  WriteRegStr HKLM "SOFTWARE\Classes\Applications\Signet Word.exe" "FriendlyAppName" "Signet Word"
  WriteRegStr HKLM "SOFTWARE\Classes\Applications\Signet Word.exe\shell\open\command" "" '"$INSTDIR\Signet Word.exe" "%1"'
  WriteRegStr HKLM "SOFTWARE\Classes\Applications\Signet Word.exe\SupportedTypes" ".docx" ""
  WriteRegStr HKLM "SOFTWARE\Classes\Applications\Signet Word.exe\SupportedTypes" ".dotx" ""
  WriteRegStr HKLM "SOFTWARE\Classes\Applications\Signet Word.exe\SupportedTypes" ".odt"  ""
  WriteRegStr HKLM "SOFTWARE\Classes\Applications\Signet Word.exe\SupportedTypes" ".rtf"  ""
  WriteRegStr HKLM "SOFTWARE\Classes\Applications\Signet Word.exe\SupportedTypes" ".txt"  ""

  ; ===== OpenWithList (shows in right-click "Open with" menu) ==============
  WriteRegStr HKLM "SOFTWARE\Classes\.docx\OpenWithList\Signet Word.exe" "" ""
  WriteRegStr HKLM "SOFTWARE\Classes\.dotx\OpenWithList\Signet Word.exe" "" ""
  WriteRegStr HKLM "SOFTWARE\Classes\.odt\OpenWithList\Signet Word.exe"  "" ""
  WriteRegStr HKLM "SOFTWARE\Classes\.rtf\OpenWithList\Signet Word.exe"  "" ""

  ; ===== Windows "Default Programs" / Registered Applications ==============
  WriteRegStr HKLM "SOFTWARE\RegisteredApplications" "Signet Word" "SOFTWARE\Signet Word\Capabilities"
  WriteRegStr HKLM "SOFTWARE\Signet Word\Capabilities" "ApplicationName"        "Signet Word"
  WriteRegStr HKLM "SOFTWARE\Signet Word\Capabilities" "ApplicationDescription" "Signet Word - Microsoft Word-compatible document editor"
  WriteRegStr HKLM "SOFTWARE\Signet Word\Capabilities" "ApplicationIcon"        "$INSTDIR\Signet Word.exe,0"
  WriteRegStr HKLM "SOFTWARE\Signet Word\Capabilities\FileAssociations" ".docx" "SignetWordDocument"
  WriteRegStr HKLM "SOFTWARE\Signet Word\Capabilities\FileAssociations" ".dotx" "SignetWordTemplate"
  WriteRegStr HKLM "SOFTWARE\Signet Word\Capabilities\FileAssociations" ".odt"  "SignetWordOdt"
  WriteRegStr HKLM "SOFTWARE\Signet Word\Capabilities\FileAssociations" ".rtf"  "SignetWordRtf"

  ; ===== App Paths – lets users type "Signet Word" in Run/Explorer =========
  WriteRegStr HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\Signet Word.exe" "" "$INSTDIR\Signet Word.exe"
  WriteRegStr HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\Signet Word.exe" "Path" "$INSTDIR"

  ; ===== Notify Windows Shell of association changes =======================
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0x0000, i 0, i 0)'

!macroend

; -------------------------------------------------------------------------
; POST-UNINSTALL HOOK
; Clean up uninstaller shortcut and all supplemental registry entries.
; -------------------------------------------------------------------------
!macro NSIS_HOOK_POSTUNINSTALL

  ; Remove Start Menu uninstaller shortcut if created
  !insertmacro MUI_STARTMENU_GETFOLDER Application $AppStartMenuFolder
  ${If} $AppStartMenuFolder != ""
    Delete "$SMPROGRAMS\$AppStartMenuFolder\Uninstall Signet Word.lnk"
  ${EndIf}

  ; Remove ProgIDs
  DeleteRegKey HKLM "SOFTWARE\Classes\SignetWordDocument"
  DeleteRegKey HKLM "SOFTWARE\Classes\SignetWordTemplate"
  DeleteRegKey HKLM "SOFTWARE\Classes\SignetWordOdt"
  DeleteRegKey HKLM "SOFTWARE\Classes\SignetWordRtf"

  ; Clean .docx default only if WE set it
  ReadRegStr $0 HKLM "SOFTWARE\Classes\.docx" ""
  ${If} $0 == "SignetWordDocument"
    DeleteRegValue HKLM "SOFTWARE\Classes\.docx" ""
  ${EndIf}

  ; Remove OpenWithProgids entries
  DeleteRegValue HKLM "SOFTWARE\Classes\.docx\OpenWithProgids" "SignetWordDocument"
  DeleteRegValue HKLM "SOFTWARE\Classes\.dotx\OpenWithProgids" "SignetWordTemplate"
  DeleteRegValue HKLM "SOFTWARE\Classes\.odt\OpenWithProgids"  "SignetWordOdt"
  DeleteRegValue HKLM "SOFTWARE\Classes\.rtf\OpenWithProgids"  "SignetWordRtf"

  ; Remove OpenWithList entries
  DeleteRegKey HKLM "SOFTWARE\Classes\.docx\OpenWithList\Signet Word.exe"
  DeleteRegKey HKLM "SOFTWARE\Classes\.dotx\OpenWithList\Signet Word.exe"
  DeleteRegKey HKLM "SOFTWARE\Classes\.odt\OpenWithList\Signet Word.exe"
  DeleteRegKey HKLM "SOFTWARE\Classes\.rtf\OpenWithList\Signet Word.exe"

  ; Remove Application registration
  DeleteRegKey HKLM "SOFTWARE\Classes\Applications\Signet Word.exe"

  ; Remove Default Programs registration
  DeleteRegValue HKLM "SOFTWARE\RegisteredApplications" "Signet Word"
  DeleteRegKey   HKLM "SOFTWARE\Signet Word"

  ; Remove App Paths entry
  DeleteRegKey HKLM "SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\Signet Word.exe"

  ; Notify Windows Shell
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0x0000, i 0, i 0)'

!macroend
