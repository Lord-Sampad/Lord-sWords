import React, { useEffect } from 'react';
import { usePluginStore } from '../../store/pluginStore';
import { useBanglaTypingStore } from '../../store/banglaTypingStore';
import { BanglaKeyboardDialog } from './BanglaKeyboardDialog';
import { BanglaConjunctsDialog, BanglaConverterDialog } from './BanglaToolsDialogs';

interface BanglaTypingHostProps {
  selectedText?: string;
  onInsertText: (text: string, applyFont?: string) => void;
  onReplaceSelectionText?: (text: string, applyFont?: string) => void;
}

export const BanglaTypingHost: React.FC<BanglaTypingHostProps> = ({
  selectedText,
  onInsertText,
  onReplaceSelectionText,
}) => {
  const settings = usePluginStore((s) => s.installedPlugins['bangla-typing']?.settings);
  const hydrateFromSettings = useBanglaTypingStore((s) => s.hydrateFromSettings);
  const setFontsLoaded = useBanglaTypingStore((s) => s.setFontsLoaded);
  const closeAllBanglaDialogs = useBanglaTypingStore((s) => s.closeAllBanglaDialogs);

  // Dynamically load offline @fontsource Bangla font bundle when plugin is active
  useEffect(() => {
    let cancelled = false;
    import('./banglaFontsBundle')
      .then((mod) => mod.ensureBanglaFontsReady())
      .then(() => {
        if (!cancelled) {
          setFontsLoaded(true);
          window.dispatchEvent(new CustomEvent('native-docx-undo-redo'));
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [setFontsLoaded]);

  useEffect(() => {
    if (settings) {
      hydrateFromSettings(settings);
    }
  }, [settings, hydrateFromSettings]);

  useEffect(() => {
    return () => {
      closeAllBanglaDialogs();
    };
  }, [closeAllBanglaDialogs]);

  return (
    <>
      <BanglaKeyboardDialog onInsertText={(txt) => onInsertText(txt)} />
      <BanglaConjunctsDialog selectedText={selectedText} onInsertText={onInsertText} />
      <BanglaConverterDialog
        selectedText={selectedText}
        onInsertText={onInsertText}
        onReplaceSelectionText={onReplaceSelectionText}
      />
    </>
  );
};
