import type { ReactNode, SubmitEvent } from 'react'
import Stack from '@mui/material/Stack'
import Button from './Button'

interface FormProps {
  children: ReactNode
  onSubmit: () => void
  onCancel?: () => void
  submitLabel?: string
  fullWidthButton?: boolean // wide submit button, used on the login page
}

function Form({ children, onSubmit, onCancel, submitLabel = 'Save', fullWidthButton }: FormProps) {
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault() // stop the browser from reloading the page
    onSubmit()
  }

  return (
    <form onSubmit={handleSubmit}>
      <Stack spacing={2.5}>
        {children}
        <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
          {onCancel && (
            <Button variant="outlined" onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" fullWidth={fullWidthButton}>
            {submitLabel}
          </Button>
        </Stack>
      </Stack>
    </form>
  )
}

export default Form
