import { useEffect, useRef } from 'react'

interface Props {
  videoKey: string
  title: string
  onClose: () => void
}

export function TrailerModal({ videoKey, title, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    // Unmounting removes the dialog from the top layer by itself. Calling close() here would fire a
    // 'close' event and make the page hide the modal again (StrictMode mounts effects twice in dev).
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  return (
    <dialog
      ref={ref}
      className="trailer"
      aria-label={`Trailer for ${title}`}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose()
      }}
    >
      <button className="trailer-close" onClick={onClose} aria-label="Close trailer">
        ×
      </button>
      <iframe
        title={`Trailer for ${title}`}
        src={`https://www.youtube-nocookie.com/embed/${videoKey}?autoplay=1&rel=0`}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
    </dialog>
  )
}
