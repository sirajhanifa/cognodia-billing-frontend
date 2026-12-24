import MenuItem from '@mui/material/MenuItem'
import type { TextFieldProps } from '@mui/material/TextField'
import type { SelectOption } from '../interfaces/component.interface'
import Input from './Input'

type SelectProps = TextFieldProps & {
  options: SelectOption[]
}

function Select({ options, ...props }: SelectProps) {
  return (
    <Input select {...props}>
      {options.map((option) => (
        <MenuItem key={option.value} value={option.value}>
          {option.label}
        </MenuItem>
      ))}
    </Input>
  )
}

export default Select
