import { useEffect, useRef } from 'react';
import { invoke } from '@tauri-apps/api/core';
import { listen, UnlistenFn } from '@tauri-apps/api/event';
import { useDocumentStore } from '../store/documentStore';
import { importDocumentFile } from '../lib/importEngine';

/**
 * Hook to handle Windows file association and "Open with..." file loading
 * in DocuWord Pro (React + Tauri v2).
 *
 * Supports:
 * - Cold Start: Double-clicking a .docx/.odt file when app is closed.
 * - Warm Start: Double-clicking another file while app is running (single-instance).
 * - Smart Tab reuse: Replaces untouched initial blank document; otherwise opens a new tab.
 * - Automatic Backstage dismissal so user immediately sees the opened document.
 */
export function useDocxOpener() {
  const isOpeningRef = useRef(false);
  const lastProcessedFileRef = useRef<{ path: string; time: number } | null>(null);

  useEffect(() => {
    // Only execute if running within Tauri desktop environment
    const isTauri =
      typeof window !== 'undefined' &&
      ('__TAURI_INTERNALS__' in window || '__TAURI__' in window);

    if (!isTauri) {
      return;
    }

    let unlisten: UnlistenFn | null = null;
    let isCancelled = false;

    const handleOpenFile = async (filePath: string) => {
      if (!filePath || typeof filePath !== 'string') return;

      const trimmedPath = filePath.trim();
      if (!trimmedPath) return;

      // Deduplicate rapid duplicate events (within 800ms for same path)
      const now = Date.now();
      if (
        lastProcessedFileRef.current &&
        lastProcessedFileRef.current.path === trimmedPath &&
        now - lastProcessedFileRef.current.time < 800
      ) {
        return;
      }
      lastProcessedFileRef.current = { path: trimmedPath, time: now };

      if (isOpeningRef.current) {
        // Queue slightly if another file is actively decoding
        setTimeout(() => handleOpenFile(trimmedPath), 200);
        return;
      }

      isOpeningRef.current = true;
      const store = useDocumentStore.getState();

      try {
        // 1. Read binary content from native disk via Rust command
        const rawBytes = await invoke<number[] | Uint8Array>('read_file_bytes', {
          path: trimmedPath,
        });

        const uint8 = rawBytes instanceof Uint8Array ? rawBytes : new Uint8Array(rawBytes);

        if (uint8.length === 0) {
          throw new Error('The selected file is empty (0 bytes).');
        }

        // 2. Extract clean file name
        const cleanName = trimmedPath.replace(/\\/g, '/').split('/').pop() || 'Document.docx';
        const lowerName = cleanName.toLowerCase();

        let mimeType = 'application/octet-stream';
        if (lowerName.endsWith('.docx')) {
          mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        } else if (lowerName.endsWith('.odt')) {
          mimeType = 'application/vnd.oasis.opendocument.text';
        } else if (lowerName.endsWith('.txt')) {
          mimeType = 'text/plain';
        } else if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) {
          mimeType = 'text/html';
        }

        const file = new File([uint8.buffer as ArrayBuffer], cleanName, { type: mimeType });

        // 3. Parse via high-fidelity OpenXML parser / universal import engine
        const result = await importDocumentFile(file);

        if (!result || !result.htmlContent || !result.htmlContent.trim()) {
          throw new Error('Could not parse document content or file is empty.');
        }

        if (isCancelled) return;

        // 4. Dismiss Backstage view if open so the document is immediately visible
        if (store.isBackstageOpen) {
          store.setBackstageOpen(false);
        }

        // 5. Load document into store (smart tab reuse: replaces untouched blank doc or opens in a new tab)
        store.loadDocument(result.title, result.htmlContent, {
          ...(result.metadata?.margins ? { margins: result.metadata.margins } : {}),
          ...(result.metadata?.orientation ? { orientation: result.metadata.orientation } : {}),
          ...(result.metadata?.pageSize ? { pageSize: result.metadata.pageSize as any } : {}),
          ...(result.metadata?.columns ? { columns: result.metadata.columns } : {}),
          ...(result.metadata?.columnLineBetween !== undefined ? { columnLineBetween: result.metadata.columnLineBetween } : {}),
          ...(result.metadata?.headerText !== undefined ? { headerText: result.metadata.headerText, showHeader: true } : {}),
          ...(result.metadata?.footerText !== undefined ? { footerText: result.metadata.footerText, showFooter: true } : {}),
          ...(result.metadata?.pageNumberFormat ? { pageNumberFormat: result.metadata.pageNumberFormat } : {}),
          ...(result.metadata?.pageNumberPosition ? { pageNumberPosition: result.metadata.pageNumberPosition } : {}),
          ...(result.metadata?.pageBorder ? { pageBorder: result.metadata.pageBorder } : {}),
          filePath: trimmedPath,
        });
        if (result.metadata?.isProtected) {
          store.setDocumentProtected(true);
        }
      } catch (err: any) {
        console.error('Failed to open document file:', err);
        const fileName = trimmedPath.replace(/\\/g, '/').split('/').pop() || trimmedPath;
        store.showMessageBox({
          title: 'Cannot Open File',
          message: `Could not open "${fileName}". The file may be corrupt, inaccessible, or in an unsupported format: ${
            err?.message || err
          }`,
          type: 'error',
        });
      } finally {
        isOpeningRef.current = false;
      }
    };

    // 1. Establish event listener for warm-start file drops/double-clicks first (prevents race condition)
    listen<string>('open-file', (event) => {
      if (event.payload) {
        handleOpenFile(event.payload);
      }
    })
      .then((fn) => {
        if (isCancelled) {
          fn();
        } else {
          unlisten = fn;
        }
      })
      .catch((err) => {
        console.warn('Failed to register open-file event listener:', err);
      });

    // 2. Query cold-start startup file from Rust managed state
    invoke<string | null>('get_startup_file')
      .then(async (startupPath) => {
        if (!isCancelled && startupPath) {
          // Immediately prevent Backstage from showing and keep splash screen active
          useDocumentStore.setState({
            isOpeningStartupFile: true,
            isBackstageOpen: false,
          });
          await handleOpenFile(startupPath);
        }
      })
      .catch((err) => {
        console.warn('Failed to retrieve startup file from native backend:', err);
      })
      .finally(() => {
        // Double RAF ensures React has rendered and DocumentCanvas has painted
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            useDocumentStore.setState({ isOpeningStartupFile: false });
          });
        });
      });

    return () => {
      isCancelled = true;
      if (unlisten) {
        unlisten();
      }
    };
  }, []);
}
