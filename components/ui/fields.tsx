import TextField from "@mui/material/TextField";
import { useId, type Ref } from "react";

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  /** Reads the error out when it appears. Leave off if focus moves to the field instead. */
  announceError?: boolean;
  inputRef?: Ref<HTMLElement>;
  /** Smaller text, for the prototype controls. */
  small?: boolean;
};

// Wraps instead of cutting off what's chosen.
const smallSelect = { "& select": { fontSize: "0.8125rem", height: "auto", whiteSpace: "normal" } };

const errorProps = ({ error, announceError }: FieldProps) => ({
  error: Boolean(error),
  helperText: error,
  formHelperText: announceError ? { role: "alert" } : undefined,
});

export function SelectField({ options, ...props }: FieldProps & { options: readonly string[] }) {
  const { formHelperText, ...error } = errorProps(props);
  return (
    <TextField
      id={useId()}
      select
      fullWidth
      label={props.label}
      value={props.value}
      onChange={(event) => props.onChange(event.target.value)}
      inputRef={props.inputRef}
      slotProps={{ select: { native: true }, inputLabel: { shrink: true }, formHelperText }}
      sx={props.small ? smallSelect : undefined}
      {...error}
    >
      {options.map((option) => (
        <option key={option}>{option}</option>
      ))}
    </TextField>
  );
}

export function TimeField(props: FieldProps) {
  const { formHelperText, ...error } = errorProps(props);
  return (
    <TextField
      id={useId()}
      type="time"
      fullWidth
      label={props.label}
      value={props.value}
      onChange={(event) => props.onChange(event.target.value)}
      inputRef={props.inputRef}
      slotProps={{ inputLabel: { shrink: true }, formHelperText }}
      {...error}
    />
  );
}

type NameFieldProps = {
  label: string;
  /** What a screen reader hears. Must start with the label. */
  fullLabel: string;
  value: string;
  maxLength: number;
  onChange: (value: string) => void;
  /** Called on Enter, and when the person leaves the field. */
  onDone: () => void;
};

export function NameField({ label, fullLabel, value, maxLength, onChange, onDone }: NameFieldProps) {
  return (
    <TextField
      id={useId()}
      fullWidth
      label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onDone}
      onKeyDown={(event) => {
        if (event.key === "Enter") onDone();
      }}
      slotProps={{ htmlInput: { maxLength, "aria-label": fullLabel }, inputLabel: { shrink: true } }}
    />
  );
}
