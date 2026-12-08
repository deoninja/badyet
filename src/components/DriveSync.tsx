import type { DriveSyncController } from '../hooks/useDriveSync'

function formatStamp(value: number | null): string {
  if (!value) return 'Not synced yet'
  try {
    return `Last synced ${new Date(value).toLocaleString()}`
  } catch {
    return 'Synced'
  }
}

export function DriveSync({ drive }: { drive: DriveSyncController }) {
  return (
    <section className="card card-pad data-card drive-card" aria-labelledby="drive-title">
      <div className="section-head">
        <div>
          <span className="eyebrow">Google Drive</span>
          <h2 id="drive-title">Optional backup &amp; sync</h2>
        </div>
        <span className={`drive-chip${drive.connected ? ' is-on' : ''}`}>
          {drive.busy ? 'Working…' : drive.connected ? 'Connected' : 'Off'}
        </span>
      </div>

      <p className="muted small">
        Save one encrypted-in-transit backup file in your Google
        Drive app data folder, then restore it on another device. Badyet connects to Drive directly
        from this browser — there is no Badyet server.
      </p>

      {!drive.configured ? (
        <div className="drive-note">
          <p className="xsmall muted">
            Not configured yet. Add a Google OAuth client ID as{' '}
            <code>VITE_GOOGLE_CLIENT_ID</code> in <code>.env</code>, rebuild, and authorize the app's
            origin in Google Cloud Console.
          </p>
        </div>
      ) : (
        <div className="data-actions">
          <div className="install-block">
            {drive.connected ? (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => void drive.syncNow()}
                disabled={drive.busy}
              >
                {drive.busy ? 'Syncing…' : 'Sync now'}
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => void drive.connect()}
                disabled={drive.busy}
              >
                {drive.busy ? 'Connecting…' : 'Connect Google Drive'}
              </button>
            )}
            {drive.connected ? (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => void drive.disconnect()}
                disabled={drive.busy}
              >
                Disconnect
              </button>
            ) : null}
          </div>
          <span className="xsmall muted">{formatStamp(drive.lastSyncedAt)}</span>
        </div>
      )}

      {drive.error ? (
        <p className="error-text" role="alert">
          {drive.error}
        </p>
      ) : null}
      {!drive.error && drive.message ? (
        <p className="xsmall muted saved-message">{drive.message}</p>
      ) : null}

      <p className="xsmall muted drive-note">
        The newest change wins. If you edit on two devices, sync the one with the latest edits last
        — syncing replaces this device's records with the Drive copy when Drive is newer.
      </p>
    </section>
  )
}
