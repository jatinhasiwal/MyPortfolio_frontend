import { useRef, useState } from 'react'
import { FileText, Loader2, Trash2, UploadCloud } from 'lucide-react'
import { useToast } from '../../context/ToastContext'
import {
  deleteAdminFile,
  extractFilenameFromUploadUrl,
  uploadAdminFile,
} from '../../services/adminService'
import type { UploadBucket, UploadResult } from '../../types/admin'
import { cn, isSafeHttpUrl } from '../../utils/formatters'

interface FileUploaderProps {
  bucket: UploadBucket
  value: string | null
  onChange: (result: UploadResult | null) => void
  accept?: string
  label?: string
  helperText?: string
  mode?: 'image' | 'pdf' | 'any'
}

export function FileUploader({
  bucket,
  value,
  onChange,
  accept = 'image/*',
  label = 'Upload file',
  helperText = 'Max 5 MB (PNG, JPG, WebP)',
  mode = 'image',
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const { showToast } = useToast()
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)

  const handleFile = async (file: File | undefined) => {
    if (!file) return
    setUploading(true)
    const oldFilename = extractFilenameFromUploadUrl(value, bucket)
    try {
      const result = await uploadAdminFile(bucket, file)
      onChange(result)
      if (oldFilename && oldFilename !== result.filename) {
        void deleteAdminFile(bucket, oldFilename).catch(() => undefined)
      }
      showToast({
        variant: 'success',
        title: 'File uploaded',
        description: result.original_name,
      })
    } catch (err) {
      showToast({
        variant: 'error',
        title: 'Upload failed',
        description: err instanceof Error ? err.message : 'Unable to upload file.',
      })
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const handleRemove = () => {
    const filename = extractFilenameFromUploadUrl(value, bucket)
    if (filename) {
      void deleteAdminFile(bucket, filename).catch(() => undefined)
    }
    onChange(null)
  }

  const isPdf = mode === 'pdf' || Boolean(value?.toLowerCase().endsWith('.pdf'))

  return (
    <div className="space-y-3">
      {value && isSafeHttpUrl(value) && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-glass)] bg-[var(--bg-subtle)]/60 p-3">
          <div className="flex min-w-0 items-center gap-3">
            {isPdf ? (
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[#E8602E]">
                <FileText className="h-5 w-5" />
              </span>
            ) : (
              <img
                src={value}
                alt="Uploaded preview"
                className="h-12 w-12 shrink-0 rounded-xl border border-[var(--border-glass)] object-cover"
              />
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-[var(--text-primary)]">{value}</p>
              <a
                href={value}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] text-[#E8602E] hover:underline"
              >
                Open file
              </a>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            aria-label="Remove uploaded file"
            className="rounded-lg p-2 text-rose-400 transition-colors hover:bg-rose-500/15"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          void handleFile(e.dataTransfer.files?.[0])
        }}
        className={cn(
          'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors',
          dragging
            ? 'border-[#E8602E] bg-[#E8602E]/10'
            : 'border-[var(--border-glass-strong)] bg-[var(--surface-input)] hover:border-[#E8602E]/60'
        )}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        {uploading ? (
          <Loader2 className="h-6 w-6 animate-spin text-[#E8602E]" />
        ) : (
          <UploadCloud className="h-6 w-6 text-[#E8602E]" />
        )}
        <div>
          <p className="text-xs font-medium text-[var(--text-primary)]">
            {uploading ? 'Uploading...' : label}
          </p>
          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{helperText}</p>
        </div>
      </div>
    </div>
  )
}
