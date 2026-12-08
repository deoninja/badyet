import { useCallback, useEffect, useRef, useState } from 'react'
import type { Category, Expense, Goal, Settings, SyncPayload } from '../types'
import {
  connectDrive,
  disconnectDrive,
  downloadBackup,
  driveConfigured,
  findBackupFile,
  hasDriveToken,
  readLastSyncedAt,
  readLocalUpdatedAt,
  setLastSyncedAt,
  setLocalUpdatedAt,
  uploadBackup
} from '../lib/drive'

export interface SyncSource {
  settings: Settings
  categories: Category[]
  expenses: Expense[]
  goals: Goal[]
  replaceAll: (payload: SyncPayload) => Promise<void>
}

export interface DriveSyncController {
  configured: boolean
  connected: boolean
  busy: boolean
  message: string | null
  error: string | null
  lastSyncedAt: number | null
  connect: () => Promise<void>
  syncNow: () => Promise<void>
  disconnect: () => Promise<void>
}

function readError(error: unknown): string {
  return error instanceof Error ? error.message : 'Google Drive sync failed.'
}

function buildPayload(source: SyncSource, updatedAt: number): SyncPayload {
  return {
    app: 'badyet',
    version: 1,
    updatedAt,
    settings: source.settings,
    categories: source.categories,
    expenses: source.expenses,
    goals: source.goals
  }
}

export function useDriveSync(source: SyncSource): DriveSyncController {
  const sourceRef = useRef(source)
  sourceRef.current = source

  const [connected, setConnected] = useState(hasDriveToken)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [lastSyncedAt, setLastSynced] = useState<number | null>(readLastSyncedAt)

  useEffect(() => {
    if (!driveConfigured) return
    setConnected(hasDriveToken())
  }, [])

  const syncNow = useCallback(async () => {
    if (!driveConfigured) {
      setError('Google Drive sync is not configured for this build.')
      return
    }
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      if (!hasDriveToken()) await connectDrive()
      setConnected(true)

      const remote = await findBackupFile()
      const localStamp = readLocalUpdatedAt()

      if (remote) {
        const payload = await downloadBackup(remote.id)
        if (payload.updatedAt > localStamp) {
          await sourceRef.current.replaceAll(payload)
          setLocalUpdatedAt(payload.updatedAt)
          setMessage('Restored the newest backup from Google Drive.')
        } else {
          const stamp = Date.now()
          await uploadBackup(buildPayload(sourceRef.current, stamp), remote.id)
          setLocalUpdatedAt(stamp)
          setMessage('Backed up this device to Google Drive.')
        }
      } else {
        const stamp = Date.now()
        await uploadBackup(buildPayload(sourceRef.current, stamp))
        setLocalUpdatedAt(stamp)
        setMessage('Created a new backup in Google Drive.')
      }

      const syncedAt = Date.now()
      setLastSyncedAt(syncedAt)
      setLastSynced(syncedAt)
    } catch (syncError) {
      setConnected(hasDriveToken())
      setError(readError(syncError))
    } finally {
      setBusy(false)
    }
  }, [])

  const connect = useCallback(async () => {
    if (!driveConfigured) {
      setError('Google Drive sync is not configured for this build.')
      return
    }
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      await connectDrive()
      setConnected(true)
      setMessage('Connected. Syncing…')
      await syncNow()
    } catch (connectError) {
      setConnected(false)
      setError(readError(connectError))
    } finally {
      setBusy(false)
    }
  }, [syncNow])

  const disconnect = useCallback(async () => {
    setBusy(true)
    setMessage(null)
    setError(null)
    try {
      await disconnectDrive()
      setMessage('Disconnected from Google Drive. Your data stays on this device.')
    } finally {
      setConnected(false)
      setBusy(false)
    }
  }, [])

  return {
    configured: driveConfigured,
    connected,
    busy,
    message,
    error,
    lastSyncedAt,
    connect,
    syncNow,
    disconnect
  }
}
