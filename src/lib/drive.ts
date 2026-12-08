import type { SyncPayload } from '../types'
import { normalizeSettings } from '../db/seed'

const CLIENT_ID = (import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '').trim()
const SCOPE = 'https://www.googleapis.com/auth/drive.appdata'
const FILE_NAME = 'badyet-backup.json'
const API = 'https://www.googleapis.com'
const LOCAL_STAMP_KEY = 'badyet:drive:localUpdatedAt'
const LAST_SYNC_KEY = 'badyet:drive:lastSyncedAt'

/** Shown when Google refuses the account before the consent screen appears. */
const NOT_A_TEST_USER_HINT =
  'If Google showed "Error 403: access_denied", this Google account is not on your OAuth app\'s test-user list. Add it in Google Cloud Console → Google Auth Platform → Audience → Test users, or publish the app to production.'

export const driveConfigured = CLIENT_ID.length > 0

interface TokenResponse {
  access_token?: string
  expires_in?: number | string
  error?: string
  error_description?: string
}

interface TokenClient {
  requestAccessToken(overrides?: { prompt?: string }): void
}

interface OAuth2 {
  initTokenClient(config: {
    client_id: string
    scope: string
    callback: (response: TokenResponse) => void
    error_callback?: (error: { message?: string; type?: string }) => void
  }): TokenClient
  revoke(token: string, done?: () => void): void
}

declare global {
  interface Window {
    google?: { accounts?: { oauth2?: OAuth2 } }
  }
}

export interface DriveFile {
  id: string
}

let token: { value: string; expiresAt: number } | null = null
let gisPromise: Promise<void> | null = null

function loadGoogleIdentity(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  if (gisPromise) return gisPromise
  gisPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => {
      gisPromise = null
      reject(new Error('Could not load Google sign-in. Check your connection.'))
    }
    document.head.appendChild(script)
  })
  return gisPromise
}

export function hasDriveToken(): boolean {
  return Boolean(token && token.expiresAt > Date.now())
}

export async function connectDrive(): Promise<void> {
  if (!driveConfigured) throw new Error('Google Drive sync is not configured for this build.')
  await loadGoogleIdentity()
  const oauth2 = window.google?.accounts?.oauth2
  if (!oauth2) throw new Error('Google sign-in is unavailable in this browser.')

  await new Promise<void>((resolve, reject) => {
    const client = oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPE,
      callback: (response) => {
        if (!response.access_token) {
          const code = response.error ?? ''
          const detail = response.error_description ?? (code || 'Google sign-in failed.')
          reject(
            new Error(code === 'access_denied' ? `Google blocked this account. ${NOT_A_TEST_USER_HINT}` : detail)
          )
          return
        }
        const lifetime = Number(response.expires_in ?? 3600)
        token = {
          value: response.access_token,
          expiresAt: Date.now() + Math.max(60, lifetime - 60) * 1000
        }
        resolve()
      },
      error_callback: (error) => {
        const type = error.type ?? ''
        if (type === 'access_denied') {
          reject(new Error(`Google blocked this account. ${NOT_A_TEST_USER_HINT}`))
        } else if (type === 'popup_closed') {
          reject(
            new Error(`Google sign-in closed before it finished. ${NOT_A_TEST_USER_HINT}`)
          )
        } else {
          reject(new Error(error.message ?? 'Google sign-in failed.'))
        }
      }
    })
    client.requestAccessToken({ prompt: '' })
  })
}

export async function disconnectDrive(): Promise<void> {
  const current = token?.value
  token = null
  if (!current) return
  await new Promise<void>((resolve) => {
    try {
      window.google?.accounts?.oauth2?.revoke(current, () => resolve())
    } catch {
      resolve()
    }
    window.setTimeout(resolve, 1200)
  })
}

function readNumber(key: string): number {
  try {
    const raw = window.localStorage.getItem(key)
    const value = raw ? Number(raw) : 0
    return Number.isFinite(value) ? value : 0
  } catch {
    return 0
  }
}

function writeNumber(key: string, value: number): void {
  try {
    window.localStorage.setItem(key, String(value))
  } catch {
    // Storage can be unavailable in private modes; sync still works for this session.
  }
}

export function readLocalUpdatedAt(): number {
  return readNumber(LOCAL_STAMP_KEY)
}

export function setLocalUpdatedAt(value: number): void {
  writeNumber(LOCAL_STAMP_KEY, value)
}

export function readLastSyncedAt(): number | null {
  const value = readNumber(LAST_SYNC_KEY)
  return value > 0 ? value : null
}

export function setLastSyncedAt(value: number): void {
  writeNumber(LAST_SYNC_KEY, value)
}

/** Records that this device changed data since the last successful sync. */
export function markLocalChange(): void {
  writeNumber(LOCAL_STAMP_KEY, Date.now())
}

async function driveFetch(path: string, init: RequestInit = {}): Promise<Response> {
  if (!token || token.expiresAt <= Date.now()) {
    token = null
    throw new Error('Google Drive session expired. Connect again.')
  }
  const headers = new Headers(init.headers)
  headers.set('Authorization', `Bearer ${token.value}`)
  const response = await fetch(`${API}${path}`, { ...init, headers })
  if (response.status === 401) {
    token = null
    throw new Error('Google Drive session expired. Connect again.')
  }
  if (!response.ok) {
    let detail = `Google Drive returned ${response.status}.`
    try {
      const body = (await response.json()) as { error?: { message?: string } }
      if (body.error?.message) detail = body.error.message
    } catch {
      // Keep the status message.
    }
    throw new Error(detail)
  }
  return response
}

export async function findBackupFile(): Promise<DriveFile | null> {
  const params = new URLSearchParams({
    spaces: 'appDataFolder',
    q: `name='${FILE_NAME}' and trashed=false`,
    fields: 'files(id)',
    pageSize: '1'
  })
  const response = await driveFetch(`/drive/v3/files?${params.toString()}`)
  const body = (await response.json()) as { files?: DriveFile[] }
  return body.files?.[0] ?? null
}

function parsePayload(text: string): SyncPayload {
  let data: Partial<SyncPayload>
  try {
    data = JSON.parse(text) as Partial<SyncPayload>
  } catch {
    throw new Error('The Google Drive backup could not be read.')
  }
  if (
    data.app !== 'badyet' ||
    !data.settings ||
    !Array.isArray(data.categories) ||
    !Array.isArray(data.expenses) ||
    !Array.isArray(data.goals) ||
    typeof data.updatedAt !== 'number'
  ) {
    throw new Error('The Google Drive file is not a Badyet backup.')
  }
  return {
    app: 'badyet',
    version: 1,
    updatedAt: data.updatedAt,
    settings: normalizeSettings(data.settings),
    categories: data.categories,
    expenses: data.expenses,
    goals: data.goals
  }
}

export async function downloadBackup(fileId: string): Promise<SyncPayload> {
  const response = await driveFetch(
    `/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`
  )
  return parsePayload(await response.text())
}

export async function uploadBackup(payload: SyncPayload, fileId?: string): Promise<void> {
  const json = JSON.stringify(payload)

  if (fileId) {
    await driveFetch(`/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=media`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json; charset=UTF-8' },
      body: json
    })
    return
  }

  const boundary = `badyet-${Date.now().toString(16)}`
  const metadata = JSON.stringify({ name: FILE_NAME, parents: ['appDataFolder'] })
  const body = [
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    metadata,
    `--${boundary}`,
    'Content-Type: application/json; charset=UTF-8',
    '',
    json,
    `--${boundary}--`,
    ''
  ].join('\r\n')

  await driveFetch('/upload/drive/v3/files?uploadType=multipart', {
    method: 'POST',
    headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
    body
  })
}
