// Read-Only & Create-New-Only Google Workspace helpers (Drive, Sheets, Picker)
// Strict project policy: NEVER delete, move to trash, or overwrite existing user files/sheets.

declare global {
  interface Window {
    gapi?: {
      load: (api: string, callback: () => void) => void;
    };
    google?: {
      picker?: {
        PickerBuilder: new () => PickerBuilderInstance;
        DocsView: new (viewId?: string) => DocsViewInstance;
        ViewId: {
          DOCS: string;
          SPREADSHEETS: string;
          FOLDERS: string;
        };
        Action: {
          PICKED: string;
          CANCEL: string;
        };
      };
    };
  }
}

interface DocsViewInstance {
  setIncludeFolders: (include: boolean) => DocsViewInstance;
  setSelectFolderEnabled: (enabled: boolean) => DocsViewInstance;
  setMimeTypes: (mimeTypes: string) => DocsViewInstance;
}

interface PickerBuilderInstance {
  addView: (view: DocsViewInstance | string) => PickerBuilderInstance;
  setOAuthToken: (token: string) => PickerBuilderInstance;
  setCallback: (cb: (data: PickerCallbackData) => void) => PickerBuilderInstance;
  setOrigin: (origin: string) => PickerBuilderInstance;
  setTitle: (title: string) => PickerBuilderInstance;
  build: () => { setVisible: (visible: boolean) => void };
}

export interface PickedDriveItem {
  id: string;
  name: string;
  mimeType: string;
  url?: string;
}

interface PickerCallbackData {
  action: string;
  docs?: Array<{
    id: string;
    name: string;
    mimeType: string;
    url?: string;
  }>;
}

let pickerLoaderPromise: Promise<void> | null = null;

function ensureGooglePickerLoaded(): Promise<void> {
  if (window.google?.picker) {
    return Promise.resolve();
  }
  if (pickerLoaderPromise) {
    return pickerLoaderPromise;
  }
  pickerLoaderPromise = new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://apis.google.com/js/api.js"]'
    );

    const loadPickerModule = () => {
      if (!window.gapi) {
        reject(new Error('Google API loader unavailable.'));
        return;
      }
      window.gapi.load('picker', () => {
        if (window.google?.picker) {
          resolve();
        } else {
          reject(new Error('Google Picker library failed to initialize.'));
        }
      });
    };

    if (existingScript) {
      if (window.gapi) {
        loadPickerModule();
      } else {
        existingScript.addEventListener('load', loadPickerModule, { once: true });
      }
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.async = true;
    script.onload = loadPickerModule;
    script.onerror = () => reject(new Error('Failed to load Google Picker script.'));
    document.head.appendChild(script);
  });

  return pickerLoaderPromise;
}

export async function openGooglePicker(
  accessToken: string,
  mode: 'spreadsheet' | 'folder' | 'all',
  title: string
): Promise<PickedDriveItem | null> {
  await ensureGooglePickerLoaded();

  const pickerApi = window.google?.picker;
  if (!pickerApi) {
    throw new Error('Google Picker is not available.');
  }

  const pickerOrigin =
    window.location.ancestorOrigins && window.location.ancestorOrigins.length > 0
      ? window.location.ancestorOrigins[window.location.ancestorOrigins.length - 1]
      : window.location.origin;

  return new Promise((resolve) => {
    const builder = new pickerApi.PickerBuilder()
      .setOAuthToken(accessToken)
      .setOrigin(pickerOrigin)
      .setTitle(title);

    if (mode === 'folder') {
      const folderView = new pickerApi.DocsView(pickerApi.ViewId.FOLDERS)
        .setIncludeFolders(true)
        .setSelectFolderEnabled(true);
      builder.addView(folderView);
    } else if (mode === 'spreadsheet') {
      const sheetsView = new pickerApi.DocsView(pickerApi.ViewId.SPREADSHEETS);
      builder.addView(sheetsView);
    } else {
      builder.addView(pickerApi.ViewId.DOCS);
    }

    builder
      .setCallback((data) => {
        if (data.action === pickerApi.Action.PICKED && data.docs && data.docs.length > 0) {
          const doc = data.docs[0];
          resolve({
            id: doc.id,
            name: doc.name,
            mimeType: doc.mimeType,
            url: doc.url,
          });
        } else if (data.action === pickerApi.Action.CANCEL) {
          resolve(null);
        }
      })
      .build()
      .setVisible(true);
  });
}

export interface SheetPreviewData {
  spreadsheetId: string;
  title: string;
  sheetNames: string[];
  activeSheet: string;
  rows: string[][];
}

// Read-Only inspection of a user-picked spreadsheet (never hardcodes "Sheet1")
export async function readGoogleSheetPreview(
  accessToken: string,
  spreadsheetId: string,
  requestedSheetName?: string
): Promise<SheetPreviewData> {
  const metaRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}?fields=properties.title,sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!metaRes.ok) {
    const errText = await metaRes.text();
    throw new Error(`Unable to read spreadsheet metadata (${metaRes.status}): ${errText}`);
  }

  const metaJson = (await metaRes.json()) as {
    properties?: { title?: string };
    sheets?: Array<{ properties?: { title?: string } }>;
  };

  const sheetNames =
    metaJson.sheets?.map((s) => s.properties?.title).filter((t): t is string => Boolean(t)) ?? [];
  const activeSheet =
    requestedSheetName && sheetNames.includes(requestedSheetName)
      ? requestedSheetName
      : sheetNames[0];

  if (!activeSheet) {
    return {
      spreadsheetId,
      title: metaJson.properties?.title || 'Untitled Spreadsheet',
      sheetNames: [],
      activeSheet: '',
      rows: [],
    };
  }

  const range = `${activeSheet}!A1:K30`;
  const valRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values/${encodeURIComponent(range)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!valRes.ok) {
    const errText = await valRes.text();
    throw new Error(`Unable to read sheet values (${valRes.status}): ${errText}`);
  }

  const valJson = (await valRes.json()) as { values?: string[][] };
  return {
    spreadsheetId,
    title: metaJson.properties?.title || 'Untitled Spreadsheet',
    sheetNames,
    activeSheet,
    rows: valJson.values ?? [],
  };
}

export interface CreateAuditSheetPayload {
  title: string;
  passportsRows: (string | number)[][];
  blocksRows: (string | number)[][];
  conflictsRows: (string | number)[][];
  forbiddenRows: (string | number)[][];
}

// Create-Only: creates a brand new Google Spreadsheet and populates the 4 newly created tabs
export async function createNewAuditSpreadsheet(
  accessToken: string,
  payload: CreateAuditSheetPayload
): Promise<{ spreadsheetId: string; spreadsheetUrl: string; title: string }> {
  const tabs = [
    'Audit_Passports',
    'Blocks_2024_2026',
    'Conflict_Log',
    'Forbidden_Literals',
  ];

  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: { title: payload.title },
      sheets: tabs.map((tabName) => ({ properties: { title: tabName } })),
    }),
  });

  if (!createRes.ok) {
    const errText = await createRes.text();
    throw new Error(`Unable to create Google Sheet (${createRes.status}): ${errText}`);
  }

  const created = (await createRes.json()) as {
    spreadsheetId: string;
    spreadsheetUrl: string;
    properties?: { title?: string };
  };

  const batchRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(created.spreadsheetId)}/values:batchUpdate`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        valueInputOption: 'USER_ENTERED',
        data: [
          { range: `'Audit_Passports'!A1`, values: payload.passportsRows },
          { range: `'Blocks_2024_2026'!A1`, values: payload.blocksRows },
          { range: `'Conflict_Log'!A1`, values: payload.conflictsRows },
          { range: `'Forbidden_Literals'!A1`, values: payload.forbiddenRows },
        ],
      }),
    }
  );

  if (!batchRes.ok) {
    const errText = await batchRes.text();
    throw new Error(`Created sheet but failed to populate rows (${batchRes.status}): ${errText}`);
  }

  return {
    spreadsheetId: created.spreadsheetId,
    spreadsheetUrl: created.spreadsheetUrl,
    title: created.properties?.title || payload.title,
  };
}

// Create-Only: uploads a brand new file into Google Drive (never overwrites or deletes existing files)
export async function createNewDriveFile(
  accessToken: string,
  options: {
    fileName: string;
    mimeType: string;
    content: string;
    parentFolderId?: string | null;
  }
): Promise<{ id: string; name: string; webViewLink: string }> {
  const metadata: Record<string, unknown> = {
    name: options.fileName,
    mimeType: options.mimeType,
  };
  if (options.parentFolderId) {
    metadata.parents = [options.parentFolderId];
  }

  const boundary = `mhpss_audit_boundary_${Date.now()}`;
  const multipartBody =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: ${options.mimeType}; charset=UTF-8\r\n\r\n` +
    `${options.content}\r\n` +
    `--${boundary}--`;

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body: multipartBody,
    }
  );

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Unable to create file in Google Drive (${res.status}): ${errText}`);
  }

  return (await res.json()) as { id: string; name: string; webViewLink: string };
}

// Read-Only listing of recent Audit files in Drive
export async function listRecentAuditDriveFiles(
  accessToken: string
): Promise<Array<{ id: string; name: string; mimeType: string; webViewLink?: string; modifiedTime?: string }>> {
  const query = encodeURIComponent("trashed = false and name contains 'MHPSS_Audit'");
  const fields = encodeURIComponent('files(id,name,mimeType,webViewLink,modifiedTime)');
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files?q=${query}&orderBy=modifiedTime desc&pageSize=8&fields=${fields}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Unable to list Drive files (${res.status}): ${errText}`);
  }
  const data = (await res.json()) as {
    files?: Array<{ id: string; name: string; mimeType: string; webViewLink?: string; modifiedTime?: string }>;
  };
  return data.files ?? [];
}
