import type { ReactNode } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'

interface ModalProps {
  open: boolean
  title: string
  onClose: () => void
  children: ReactNode
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg'
}

function Modal({ open, title, onClose, children, maxWidth = 'xs' }: ModalProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth={maxWidth}>
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>{title}</DialogTitle>
      {/* !important keeps MUI from removing the top padding under the title */}
      <DialogContent sx={{ pt: '12px !important', pb: 3 }}>{children}</DialogContent>
    </Dialog>
  )
}

export default Modal
