import React, { useState, useRef } from 'react';
import {
  HardDrive,
  Download,
  Upload,
  RotateCcw,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Database,
  Sliders,
  Image as ImageIcon,
  BookOpen,
  Feather,
  Quote,
  History,
  Heart,
  Trash2,
  Sparkles,
  FileJson,
  Clock,
  Flame,
  Volume2,
} from 'lucide-react';
import {
  BookItem,
  CompanionPet,
  CustomAchievementItem,
  CustomReadingGoal,
  JournalEntryPreview,
  PersonalQuoteItem,
  ReaderCharacter,
  ReadingSession,
  WorldCustomizationConfig,
} from '../../types/readingWorld';
import {
  DB_NAME,
  DB_VERSION,
  LightweightAppSettings,
  LocalRestoreSnapshot,
  ReadingWorldBackupPayload,
  StoredReadingGoals,
  validateAndNormalizeBackupPayload,
} from '../../utils/persistentStorage';

interface SanctuarySettingsAndBackupVaultProps {
  books: BookItem[];
  journalEntries: JournalEntryPreview[];
  personalQuotes: PersonalQuoteItem[];
  readingSessions: ReadingSession[];
  pets: CompanionPet[];
  worldCustomization: WorldCustomizationConfig;
  customGoals: CustomReadingGoal[];
  customAchievements: CustomAchievementItem[];
  yearlyGoals: StoredReadingGoals;
  character: ReaderCharacter;
  lightweightSettings: LightweightAppSettings;
  restoreSnapshots: LocalRestoreSnapshot[];
  lastSavedTimestamp: number | null;
  lastExportedTimestamp: number | null;
  onToggleLantern: () => void;
  onToggleSound: () => void;
  onToggleConfirmBeforeDelete: () => void;
  onExportBackupFile: () => void;
  onCreateRestoreSnapshot: (label: string) => void;
  onApplyImportedOrRestoredBackup: (
    payload: ReadingWorldBackupPayload,
    sourceLabel: string
  ) => void;
  onDeleteRestoreSnapshot: (snapshotId: string, label: string) => void;
  onRestoreStarterLibraryDefaults: () => void;
}

export const SanctuarySettingsAndBackupVault: React.FC<
  SanctuarySettingsAndBackupVaultProps
> = ({
  books,
  journalEntries,
  personalQuotes,
  readingSessions,
  pets,
  worldCustomization,
  customGoals,
  customAchievements,
  yearlyGoals,
  character,
  lightweightSettings,
  restoreSnapshots,
  lastSavedTimestamp,
  lastExportedTimestamp,
  onToggleLantern,
  onToggleSound,
  onToggleConfirmBeforeDelete,
  onExportBackupFile,
  onCreateRestoreSnapshot,
  onApplyImportedOrRestoredBackup,
  onDeleteRestoreSnapshot,
  onRestoreStarterLibraryDefaults,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [snapshotLabelInput, setSnapshotLabelInput] = useState<string>('');
  const [stagedBackup, setStagedBackup] = useState<{
    fileName: string;
    payload: ReadingWorldBackupPayload;
  } | null>(null);
  const [vaultBanner, setVaultBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Count custom uploaded covers (base64 DataURLs or user-supplied cover images)
  const uploadedCoverBooks = books.filter((b) =>
    Boolean(b.coverImage && b.coverImage.startsWith('data:image/'))
  );
  const totalCoverBooks = books.filter((b) =>
    Boolean(b.coverImage && b.coverImage.trim().length > 0)
  );

  // Estimate serialized size of IndexedDB data
  const estimatedKilobytes = Math.max(
    12,
    Math.round(
      (JSON.stringify(books).length +
        JSON.stringify(journalEntries).length +
        JSON.stringify(personalQuotes).length +
        JSON.stringify(readingSessions).length +
        JSON.stringify(pets).length +
        JSON.stringify(worldCustomization).length) /
        1024
    )
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const normalized = validateAndNormalizeBackupPayload(parsed);
        if (!normalized) {
          setVaultBanner({
            type: 'error',
            message:
              'That file does not appear to be a valid Anoin’s Reading space backup JSON file.',
          });
          return;
        }
        setStagedBackup({
          fileName: file.name,
          payload: normalized,
        });
        setVaultBanner({
          type: 'success',
          message: `Backup file "${file.name}" verified! Review its contents below and click "Import & Apply Backup" to restore.`,
        });
      } catch {
        setVaultBanner({
          type: 'error',
          message:
            'Could not parse backup file. Please choose a valid .json backup exported from Anoin’s Reading space.',
        });
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const formatTimestamp = (ts: number | null, fallbackText: string) => {
    if (!ts) return fallbackText;
    try {
      return new Date(ts).toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return fallbackText;
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Prominent Device-Local Storage & Privacy Explanation Banner */}
      <section className="pixel-frame-gold bg-[#2A1A12] text-[#FDF8EE] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-[#E8A44A]/30 pb-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 bg-[#23422E] border-2 border-[#E8A44A] flex items-center justify-center shrink-0 mt-0.5">
              <HardDrive className="w-5 h-5 text-[#F4C47C]" />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-pixel text-[10px] text-[#F4C47C] uppercase tracking-wider">
                  100% PRIVATE DEVICE-LOCAL STORAGE · NO ACCOUNTS OR CLOUD SERVERS
                </span>
              </div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-[#FDF8EE]">
                Your Reading World Lives Safely on This Device
              </h3>
              <p className="text-xs sm:text-sm text-[#EBE0C9] leading-relaxed max-w-3xl">
                All of your books, uploaded book covers, journal notes, quotes,
                reading history, adopted pets, and room customizations are stored
                locally on <strong>this device</strong> inside your browser’s{' '}
                <strong>IndexedDB</strong> and <strong>localStorage</strong>. Because
                there are no sign-ups, logins, passwords, or external databases, your
                local data is <strong>not automatically synchronized to other devices</strong>.
              </p>
              <p className="text-xs text-[#F4C47C] leading-relaxed max-w-3xl">
                Everything survives browser refreshes and reopening the application.
                Whenever you want to keep a safety copy or transfer your library to
                another phone, tablet, or computer, use <strong>Export Backup</strong>{' '}
                and <strong>Import Backup</strong> below.
              </p>
            </div>
          </div>

          <div className="bg-[#1C110A] border-2 border-[#754E3B] p-3.5 shrink-0 text-xs space-y-1.5 self-start">
            <div className="flex items-center gap-2 text-[#F4C47C] font-pixel text-[9px]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#52B788]" />
              <span>AUTO-SAVE ACTIVE</span>
            </div>
            <p className="text-[#EBE0C9] tabular-nums">
              Database: <span className="text-[#FDF8EE] font-semibold">{DB_NAME} (v{DB_VERSION})</span>
            </p>
            <p className="text-[#EBE0C9] tabular-nums">
              Storage Footprint: <span className="text-[#F4C47C] font-semibold">~{estimatedKilobytes} KB</span>
            </p>
            <p className="text-[#DCCBA8] text-[11px] tabular-nums">
              Last Auto-Saved: {formatTimestamp(lastSavedTimestamp, 'Just now')}
            </p>
          </div>
        </div>

        {/* Status feedback toast inside Vault */}
        {vaultBanner && (
          <div
            className={`p-3.5 border-2 flex items-center justify-between gap-3 text-xs font-medium ${
              vaultBanner.type === 'success'
                ? 'bg-[#23422E] text-[#FDF8EE] border-[#E8A44A]'
                : 'bg-[#7A2E38] text-[#FDF8EE] border-[#F4C47C]'
            }`}
          >
            <div className="flex items-center gap-2">
              {vaultBanner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[#F4C47C] shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-[#F4C47C] shrink-0" />
              )}
              <span>{vaultBanner.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setVaultBanner(null)}
              className="text-[11px] underline text-[#F4C47C] shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}
      </section>

      {/* 2. Export Backup, Import Backup & Restore Backup Suite */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Export Backup & Import Backup File (7 cols) */}
        <div className="lg:col-span-7 pixel-frame bg-[#FDF8EE] p-5 sm:p-6 space-y-6">
          <div className="border-b-2 border-[#DCCBA8] pb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
                PORTABLE ARCHIVE · JSON + BASE64 COVERS
              </span>
              <h3 className="font-serif text-xl font-bold text-[#2A1A12]">
                Export & Import Sanctuary Backup
              </h3>
            </div>
            <span className="text-xs text-[#593A2B] tabular-nums">
              Last Export: {formatTimestamp(lastExportedTimestamp, 'Not exported yet')}
            </span>
          </div>

          {/* Export Backup Block */}
          <div className="p-4 bg-[#F6EFE0] border-2 border-[#3E271C] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <h4 className="font-serif text-base font-bold text-[#2A1A12] flex items-center gap-2">
                  <Download className="w-4 h-4 text-[#23422E]" />
                  <span>1. Export Complete Backup File</span>
                </h4>
                <p className="text-xs text-[#593A2B] leading-relaxed">
                  Downloads a complete <code className="font-mono text-[#7A2E38]">.json</code>{' '}
                  backup file containing all <strong>{books.length} books</strong>,{' '}
                  <strong>{totalCoverBooks.length} book covers</strong> (including{' '}
                  <strong>{uploadedCoverBooks.length} custom uploaded covers</strong>),{' '}
                  <strong>{journalEntries.length} journal notes</strong>,{' '}
                  <strong>{personalQuotes.length} quotes</strong>,{' '}
                  <strong>{readingSessions.length} reading sessions</strong>,{' '}
                  <strong>{pets.length} pets</strong>, and your room customization.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  onExportBackupFile();
                  setVaultBanner({
                    type: 'success',
                    message:
                      'Exported full backup file (with all uploaded book covers preserved) to your device downloads!',
                  });
                }}
                className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-4 py-2.5 text-xs font-bold flex items-center gap-2"
              >
                <Download className="w-4 h-4 text-[#F4C47C]" />
                <span>Export Backup (.JSON)</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const label =
                    snapshotLabelInput.trim() ||
                    `Manual Restore Point (${books.length} books)`;
                  onCreateRestoreSnapshot(label);
                  setSnapshotLabelInput('');
                  setVaultBanner({
                    type: 'success',
                    message: `Saved local restore point "${label}" in IndexedDB!`,
                  });
                }}
                className="pixel-button bg-[#3E271C] hover:bg-[#593A2B] text-[#FDF8EE] px-3.5 py-2.5 text-xs font-semibold flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F4C47C]" />
                <span>Save In-App Restore Point</span>
              </button>
            </div>
          </div>

          {/* Import Backup Block */}
          <div className="p-4 bg-[#F6EFE0] border-2 border-[#3E271C] space-y-3">
            <div className="space-y-1">
              <h4 className="font-serif text-base font-bold text-[#2A1A12] flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#7A2E38]" />
                <span>2. Import Backup from File</span>
              </h4>
              <p className="text-xs text-[#593A2B] leading-relaxed">
                Select a previously exported <code className="font-mono text-[#7A2E38]">.json</code>{' '}
                backup file from your phone or computer. You will see a full preview
                of its contents and a confirmation prompt before anything is replaced.
              </p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="pixel-button bg-[#7A2E38] hover:bg-[#5E2129] text-[#FDF8EE] px-4 py-2.5 text-xs font-bold flex items-center gap-2"
              >
                <Upload className="w-4 h-4 text-[#F4C47C]" />
                <span>Choose Backup File to Import...</span>
              </button>
            </div>

            {/* Staged Backup Preview Box before Confirming Import */}
            {stagedBackup && (
              <div className="mt-3 p-4 bg-[#FDF8EE] border-2 border-[#23422E] space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-[#DCCBA8] pb-2">
                  <div className="flex items-center gap-2">
                    <FileJson className="w-4 h-4 text-[#23422E]" />
                    <span className="font-serif text-sm font-bold text-[#2A1A12]">
                      Ready to Import: {stagedBackup.fileName}
                    </span>
                  </div>
                  <span className="font-pixel text-[9px] text-[#23422E]">
                    VERIFIED ARCHIVE
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div className="p-2 bg-[#F6EFE0] border border-[#DCCBA8]">
                    <span className="text-[#754E3B] block">Books & Covers</span>
                    <strong className="text-[#2A1A12] tabular-nums">
                      {stagedBackup.payload.data.books.length} books (
                      {stagedBackup.payload.data.uploadedCovers.length} covers)
                    </strong>
                  </div>
                  <div className="p-2 bg-[#F6EFE0] border border-[#DCCBA8]">
                    <span className="text-[#754E3B] block">Journal & Quotes</span>
                    <strong className="text-[#2A1A12] tabular-nums">
                      {stagedBackup.payload.data.journalEntries.length} notes ·{' '}
                      {stagedBackup.payload.data.personalQuotes.length} quotes
                    </strong>
                  </div>
                  <div className="p-2 bg-[#F6EFE0] border border-[#DCCBA8]">
                    <span className="text-[#754E3B] block">History & Pets</span>
                    <strong className="text-[#2A1A12] tabular-nums">
                      {stagedBackup.payload.data.readingSessions.length} sessions ·{' '}
                      {stagedBackup.payload.data.pets.length} pets
                    </strong>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setStagedBackup(null)}
                    className="pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#2A1A12] px-3 py-1.5 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyImportedOrRestoredBackup(
                        stagedBackup.payload,
                        `Backup file "${stagedBackup.fileName}"`
                      );
                      setStagedBackup(null);
                    }}
                    className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] border-[#E8A44A] px-4 py-1.5 text-xs font-bold flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#F4C47C]" />
                    <span>Import & Apply Backup</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Restore Backup & In-Device Restore Points (5 cols) */}
        <div className="lg:col-span-5 pixel-frame bg-[#FDF8EE] p-5 sm:p-6 space-y-5">
          <div className="border-b-2 border-[#DCCBA8] pb-3">
            <span className="font-pixel text-[10px] text-[#23422E] uppercase">
              TIME CAPSULE SNAPSHOTS · INDEXEDDB VAULT
            </span>
            <h3 className="font-serif text-xl font-bold text-[#2A1A12]">
              Restore Backup Snapshots
            </h3>
            <p className="text-xs text-[#593A2B] mt-0.5">
              Create instant restore points on this device or roll back to an
              earlier snapshot with one click.
            </p>
          </div>

          {/* Create named snapshot input */}
          <div className="flex gap-2">
            <input
              type="text"
              value={snapshotLabelInput}
              onChange={(e) => setSnapshotLabelInput(e.target.value)}
              placeholder="Name a restore point (e.g., Before Winter Rearrange)..."
              className="flex-1 bg-[#F6EFE0] border-2 border-[#3E271C] px-3 py-2 text-xs text-[#2A1A12] focus:outline-none focus:border-[#23422E]"
            />
            <button
              type="button"
              onClick={() => {
                const label =
                  snapshotLabelInput.trim() ||
                  `Snapshot (${new Date().toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })})`;
                onCreateRestoreSnapshot(label);
                setSnapshotLabelInput('');
                setVaultBanner({
                  type: 'success',
                  message: `Created restore snapshot "${label}"!`,
                });
              }}
              className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-3.5 py-2 text-xs font-bold shrink-0"
            >
              + Create
            </button>
          </div>

          {/* Saved Restore Points List */}
          <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
            {restoreSnapshots.length === 0 ? (
              <div className="p-4 bg-[#F6EFE0] border border-[#DCCBA8] text-xs text-[#593A2B] text-center">
                No local restore points saved yet. Click <strong>+ Create</strong>{' '}
                above to save an instant snapshot of your entire library and uploaded
                covers.
              </div>
            ) : (
              restoreSnapshots.map((snap) => (
                <div
                  key={snap.id}
                  className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-pixel text-[9px] text-[#7A2E38] uppercase">
                        {snap.reason === 'manual'
                          ? 'MANUAL RESTORE POINT'
                          : 'AUTOMATIC SAFETY SNAPSHOT'}
                      </span>
                      <h4 className="font-serif text-sm font-bold text-[#2A1A12]">
                        {snap.label}
                      </h4>
                      <p className="text-[11px] text-[#754E3B] flex items-center gap-1 mt-0.5 tabular-nums">
                        <Clock className="w-3 h-3" />
                        <span>{snap.createdDateDisplay}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          onApplyImportedOrRestoredBackup(
                            snap.payload,
                            `Restore Point "${snap.label}" (${snap.createdDateDisplay})`
                          )
                        }
                        className="pixel-button bg-[#23422E] hover:bg-[#2D5A3C] text-[#FDF8EE] px-2.5 py-1.5 text-[11px] font-bold flex items-center gap-1"
                        title="Restore this backup snapshot"
                      >
                        <RotateCcw className="w-3 h-3 text-[#F4C47C]" />
                        <span>Restore</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onDeleteRestoreSnapshot(snap.id, snap.label)
                        }
                        className="p-1.5 bg-[#FDF8EE] hover:bg-[#EBE0C9] text-[#7A2E38] border border-[#3E271C]"
                        title="Delete this snapshot"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="text-[11px] text-[#3E271C] bg-[#FDF8EE] px-2.5 py-1.5 border border-[#DCCBA8] tabular-nums">
                    {snap.summary.booksCount} books ({snap.summary.uploadedCoversCount}{' '}
                    uploaded covers) · {snap.summary.notesCount} notes ·{' '}
                    {snap.summary.quotesCount} quotes · {snap.summary.petsCount} pets
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Restore Starter Library Defaults */}
          <div className="pt-3 border-t-2 border-[#DCCBA8] flex items-center justify-between gap-3">
            <div className="text-xs text-[#593A2B]">
              <strong className="text-[#2A1A12] block">
                Restore Default Starter Sanctuary
              </strong>
              <span>
                Resets to the original sample library (creates a safety snapshot first).
              </span>
            </div>
            <button
              type="button"
              onClick={onRestoreStarterLibraryDefaults}
              className="pixel-button bg-[#F6EFE0] hover:bg-[#EBE0C9] text-[#7A2E38] border-[#7A2E38] px-3 py-2 text-xs font-bold shrink-0 flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to Starter</span>
            </button>
          </div>
        </div>
      </section>

      {/* 3. Storage Architecture Breakdown: IndexedDB vs localStorage */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* IndexedDB Heavy Data Vault Inspector (7 cols) */}
        <div className="lg:col-span-7 pixel-frame bg-[#FDF8EE] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b-2 border-[#DCCBA8] pb-3">
            <div className="flex items-center gap-2.5">
              <Database className="w-5 h-5 text-[#23422E]" />
              <div>
                <span className="font-pixel text-[10px] text-[#23422E] uppercase">
                  INDEXEDDB OBJECT STORES · LARGE & STRUCTURED DATA
                </span>
                <h3 className="font-serif text-lg font-bold text-[#2A1A12]">
                  IndexedDB Persistent Vault ({DB_NAME})
                </h3>
              </div>
            </div>
            <span className="font-pixel text-[9px] bg-[#23422E] text-[#FDF8EE] px-2 py-1">
              PERSISTENT
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] flex items-start gap-3">
              <BookOpen className="w-4 h-4 text-[#7A2E38] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#2A1A12] block">
                  Books Collection (books_store)
                </strong>
                <span className="text-[#593A2B] tabular-nums">
                  {books.length} volumes across 5 wooden shelves
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] flex items-start gap-3">
              <ImageIcon className="w-4 h-4 text-[#23422E] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#2A1A12] block">
                  Uploaded Covers (uploaded_covers_store)
                </strong>
                <span className="text-[#593A2B] tabular-nums">
                  {totalCoverBooks.length} preserved covers ({uploadedCoverBooks.length}{' '}
                  custom uploaded DataURLs)
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] flex items-start gap-3">
              <Feather className="w-4 h-4 text-[#7A2E38] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#2A1A12] block">
                  Reading Journal Notes (journal_store)
                </strong>
                <span className="text-[#593A2B] tabular-nums">
                  {journalEntries.length} chapter notes, reflections & theories
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] flex items-start gap-3">
              <Quote className="w-4 h-4 text-[#23422E] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#2A1A12] block">
                  Personal Quotes (quotes_store)
                </strong>
                <span className="text-[#593A2B] tabular-nums">
                  {personalQuotes.length} saved book quotes & reflections
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] flex items-start gap-3">
              <History className="w-4 h-4 text-[#D98A2B] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#2A1A12] block">
                  Reading History (sessions_store)
                </strong>
                <span className="text-[#593A2B] tabular-nums">
                  {readingSessions.length} logged reading sessions & calendar history
                </span>
              </div>
            </div>

            <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] flex items-start gap-3">
              <Heart className="w-4 h-4 text-[#7A2E38] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#2A1A12] block">
                  Adopted Pets & World (pets_store & customization_store)
                </strong>
                <span className="text-[#593A2B] tabular-nums">
                  {pets.length} pets · {worldCustomization.placedItems.length}{' '}
                  placed decor items · {customGoals.length} goals ·{' '}
                  {customAchievements.length} badges
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* localStorage Lightweight Settings & Safety Guards (5 cols) */}
        <div className="lg:col-span-5 pixel-frame bg-[#FDF8EE] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b-2 border-[#DCCBA8] pb-3">
            <div className="flex items-center gap-2.5">
              <Sliders className="w-5 h-5 text-[#7A2E38]" />
              <div>
                <span className="font-pixel text-[10px] text-[#7A2E38] uppercase">
                  LOCALSTORAGE · LIGHTWEIGHT PREFERENCES
                </span>
                <h3 className="font-serif text-lg font-bold text-[#2A1A12]">
                  Lightweight Settings & Safety Guards
                </h3>
              </div>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            {/* Toggle 1: Confirmation Before Deleting Important Info */}
            <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] flex items-center justify-between gap-3">
              <div>
                <strong className="text-[#2A1A12] block">
                  Confirmation Before Deleting Important Info
                </strong>
                <span className="text-[#593A2B]">
                  Ask for confirmation before deleting books, uploaded covers,
                  notes, quotes, goals, or pets.
                </span>
              </div>
              <button
                type="button"
                onClick={onToggleConfirmBeforeDelete}
                className={`pixel-button px-3 py-1.5 text-xs font-bold shrink-0 ${
                  lightweightSettings.confirmBeforeDelete
                    ? 'bg-[#23422E] text-[#FDF8EE] border-[#E8A44A]'
                    : 'bg-[#EBE0C9] text-[#593A2B]'
                }`}
              >
                {lightweightSettings.confirmBeforeDelete ? 'Protected (ON)' : 'OFF'}
              </button>
            </div>

            {/* Toggle 2: Warm Golden Lantern Lighting */}
            <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Flame className="w-4 h-4 text-[#D98A2B] shrink-0" />
                <div>
                  <strong className="text-[#2A1A12] block">
                    Golden Lantern Warmth Overlay
                  </strong>
                  <span className="text-[#593A2B]">
                    Saved in localStorage across browser sessions
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleLantern}
                className={`pixel-button px-3 py-1.5 text-xs font-bold shrink-0 ${
                  lightweightSettings.lanternWarmth
                    ? 'bg-[#23422E] text-[#FDF8EE]'
                    : 'bg-[#EBE0C9] text-[#593A2B]'
                }`}
              >
                {lightweightSettings.lanternWarmth ? 'Lit (ON)' : 'OFF'}
              </button>
            </div>

            {/* Toggle 3: Cozy Pixel Chimes */}
            <div className="p-3.5 bg-[#F6EFE0] border-2 border-[#3E271C] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Volume2 className="w-4 h-4 text-[#23422E] shrink-0" />
                <div>
                  <strong className="text-[#2A1A12] block">
                    Synthesized 16-Bit Cozy Chimes
                  </strong>
                  <span className="text-[#593A2B]">
                    Gentle audio feedback on page turns & completions
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onToggleSound}
                className={`pixel-button px-3 py-1.5 text-xs font-bold shrink-0 ${
                  lightweightSettings.ambientSound
                    ? 'bg-[#23422E] text-[#FDF8EE]'
                    : 'bg-[#EBE0C9] text-[#593A2B]'
                }`}
              >
                {lightweightSettings.ambientSound ? 'Enabled' : 'Muted'}
              </button>
            </div>

            {/* Summary of other localStorage keys */}
            <div className="p-3 bg-[#FDF8EE] border border-[#DCCBA8] space-y-1 text-[11px] text-[#593A2B]">
              <p>
                <strong>Character Pose & Beverage (localStorage):</strong>{' '}
                {character.favoritePose} · {character.currentBeverage}
              </p>
              <p>
                <strong>Yearly Targets (localStorage):</strong>{' '}
                {yearlyGoals.yearlyBookGoal} books ·{' '}
                {yearlyGoals.yearlyPageGoal.toLocaleString()} pages
              </p>
              <p>
                <strong>Last Active Room (localStorage):</strong>{' '}
                {lightweightSettings.lastActiveSection}
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
