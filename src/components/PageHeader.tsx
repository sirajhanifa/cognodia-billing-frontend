import type { ReactNode } from 'react'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

interface PageHeaderProps {
  title: string
  action?: ReactNode // usually a button on the right side
}

function PageHeader({ title, action }: PageHeaderProps) {
  return (
    <Stack direction="row" sx={{ mb: 3, justifyContent: 'space-between', alignItems: 'center' }}>
      <Typography variant="h5" component="h1">
        {title}
      </Typography>
      {action}
    </Stack>
  )
}

export default PageHeader
