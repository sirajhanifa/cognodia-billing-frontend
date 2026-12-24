import MuiButton, { type ButtonProps } from '@mui/material/Button'

// Accepts every MUI Button prop (color, loading, onClick, ...)
function Button({ variant = 'contained', ...props }: ButtonProps) {
  return <MuiButton variant={variant} {...props} />
}

export default Button
