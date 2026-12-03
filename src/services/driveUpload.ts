import { QUIZ_CONFIG } from '../data/quizData';

export interface DriveUploadResponse {
  ok: boolean;
  fileId: string;
  filename: string;
}

async function uploadDirectToAppsScript(params: {
  filename: string;
  pdfBase64: string;
  scriptUrl?: string;
}): Promise<DriveUploadResponse> {
  const targetUrl =
    (params.scriptUrl && params.scriptUrl.trim()) ||
    QUIZ_CONFIG.APPS_SCRIPT_URL.trim();

  if (!targetUrl) {
    throw new Error('Google Apps Script upload URL is not configured.');
  }

  const response = await fetch(targetUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      filename: params.filename,
      pdfBase64: params.pdfBase64,
    }),
    redirect: 'follow',
  });

  const text = await response.text();
  let parsed: { status?: string; fileId?: string; message?: string } | null =
    null;
  try {
    parsed = JSON.parse(text) as {
      status?: string;
      fileId?: string;
      message?: string;
    };
  } catch {
    // Non-JSON response
  }

  if (!response.ok || (parsed && parsed.status === 'error')) {
    throw new Error(
      (parsed && parsed.message) ||
        `Google Apps Script upload failed (HTTP ${response.status}).`
    );
  }

  if (!parsed || parsed.status !== 'success') {
    throw new Error(
      'Google Apps Script did not confirm the upload. Ensure the Web App is deployed with "Who has access: Anyone".'
    );
  }

  return {
    ok: true,
    fileId: parsed.fileId || '',
    filename: params.filename,
  };
}

export async function uploadPdfToGoogleDrive(params: {
  filename: string;
  pdfBase64: string;
  scriptUrl?: string;
}): Promise<DriveUploadResponse> {
  const apiEndpoint = `${import.meta.env.BASE_URL || '/'}api/drive/upload`.replace(
    /\/{2,}/g,
    '/'
  );

  try {
    const res = await fetch(apiEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        filename: params.filename,
        pdfBase64: params.pdfBase64,
        scriptUrl: params.scriptUrl?.trim() || undefined,
      }),
    });

    // When hosted statically (e.g. GitHub Pages), /api/drive/upload returns 404/405 HTML — fall back to direct Apps Script POST
    if (res.status === 404 || res.status === 405) {
      return await uploadDirectToAppsScript(params);
    }

    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return await uploadDirectToAppsScript(params);
    }

    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; fileId?: string; filename?: string; error?: string }
      | null;

    if (!res.ok || !data?.ok) {
      throw new Error(
        data?.error || `Google Drive upload failed (HTTP ${res.status}).`
      );
    }

    return {
      ok: true,
      fileId: data.fileId || '',
      filename: data.filename || params.filename,
    };
  } catch (err: unknown) {
    // Network error reaching /api on static hosts -> try direct Apps Script POST
    if (err instanceof TypeError) {
      return await uploadDirectToAppsScript(params);
    }
    throw err;
  }
}
