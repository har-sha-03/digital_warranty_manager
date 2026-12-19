// Label + input/select/textarea + error message, used by every form.
export default function FormField({ label, name, error, as = 'input', children, hint, ...props }) {
  const id = `field-${name}`;
  const common = {
    id,
    name,
    className: `field__control${error ? ' is-invalid' : ''}`,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? `${id}-error` : undefined,
    ...props,
  };

  return (
    <div className="field">
      <label htmlFor={id} className="field__label">
        {label}
        {props.required && <span className="field__required"> *</span>}
      </label>
      {as === 'select' && <select {...common}>{children}</select>}
      {as === 'textarea' && <textarea {...common} />}
      {as === 'input' && <input {...common} />}
      {hint && !error && <p className="field__hint">{hint}</p>}
      {error && (
        <p id={`${id}-error`} className="field__error">
          {error}
        </p>
      )}
    </div>
  );
}
