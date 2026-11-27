/**
 * fileDialogService.ts
 * Unified file dialog and disk saving service for Signet Word.
 *
 * Provides native Windows File Explorer Save Dialog integration via Tauri,
 * with fallbacks for standard web File System Access API (showSaveFilePicker)
 * and legacy file-saver download.
 */

export interface SaveFileDialogOptions {
  defaultName: string;
  extension: string;
  filterDescription: string;
  mimeType?: string;
  data: Blob | Uint8Array | string;
}

export interface SaveFileDialogResult {
  saved: boolean;
  cancelled?: boolean;
  filePath?: string;
}

export function isTauriEnvironment(): boolean {
  return (
    typeof window !== 'undefined' &&
    ('__TAURI_INTERNALS__' in window || '__TAURI__' in window)
  );
}

/**
 * Prompts the user with the native Windows File Explorer Save Dialog (or web file picker)
 * to save data in the selected format and filename.
 */
export async function promptSaveFileDialog(
  options: SaveFileDialogOptions
): Promise<SaveFileDialogResult> {
  const { defaultName, extension, filterDescription, mimeType, data } = options;
  const cleanExt = extension.replace(/^\.+/, '');
  let fullDefaultName = (defaultName || 'Untitled document').trim();
  if (!fullDefaultName.toLowerCase().endsWith(`.${cleanExt.toLowerCase()}`)) {
    fullDefaultName += `.${cleanExt}`;
  }

  // 1. Tauri Native Windows Save Dialog (via Win32 GetSaveFileNameW)
  if (isTauriEnvironment()) {
    try {
      const { invoke } = await import('@tauri-apps/api/core');
      const chosenPath = await invoke<string | null>('show_save_file_dialog', {
        defaultName: fullDefaultName,
        extension: cleanExt,
        filterName: filterDescription,
      });

      if (!chosenPath) {
        return { saved: false, cancelled: true };
      }

      if (typeof data === 'string') {
        await invoke('save_local_file', {
          path: chosenPath,
          contents: data,
        });
      } else if (data instanceof Uint8Array) {
        await invoke('write_file_bytes', {
          path: chosenPath,
          bytes: Array.from(data),
        });
      } else if (data instanceof Blob) {
        const buffer = await data.arrayBuffer();
        await invoke('write_file_bytes', {
          path: chosenPath,
          bytes: Array.from(new Uint8Array(buffer)),
        });
      }

      return { saved: true, filePath: chosenPath };
    } catch (err) {
      console.error('Tauri promptSaveFileDialog error:', err);
    }
  }

  // 2. Web File System Access API (showSaveFilePicker)
  if (typeof window !== 'undefined' && 'showSaveFilePicker' in window) {
    try {
      const pickerOptions: any = {
        suggestedName: fullDefaultName,
        types: [
          {
            description: `${filterDescription} (*.${cleanExt})`,
            accept: {
              [mimeType || 'application/octet-stream']: [`.${cleanExt}`],
            },
          },
        ],
      };
      const handle = await (window as any).showSaveFilePicker(pickerOptions);
      const writable = await handle.createWritable();
      if (typeof data === 'string') {
        await writable.write(data);
      } else if (data instanceof Uint8Array) {
        await writable.write(data);
      } else if (data instanceof Blob) {
        await writable.write(data);
      }
      await writable.close();
      return { saved: true, filePath: handle.name };
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        return { saved: false, cancelled: true };
      }
      console.warn('showSaveFilePicker error, falling back to download:', err);
    }
  }

  // 3. Fallback file-saver download
  try {
    const saveAsModule = await import('file-saver');
    const saveAs = saveAsModule.default || saveAsModule.saveAs || saveAsModule;
    let blob: Blob;
    if (data instanceof Blob) {
      blob = data;
    } else if (typeof data === 'string') {
      blob = new Blob([data], { type: mimeType || 'text/plain;charset=utf-8' });
    } else {
      blob = new Blob([data as any], { type: mimeType || 'application/octet-stream' });
    }
    saveAs(blob, fullDefaultName);
    return { saved: true };
  } catch (downloadErr) {
    console.error('file-saver download error:', downloadErr);
    return { saved: false };
  }
}
