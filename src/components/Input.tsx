import TextField, { type TextFieldProps } from '@mui/material/TextField'

// Accepts every MUI TextField prop (label, value, onChange, type, ...)
function Input(props: TextFieldProps) {
  return <TextField fullWidth size="small" {...props} />
}

export default Input
