import { forwardRef } from 'react';
import Field from './Field';

export default forwardRef(function Select({ label, error, options, placeholder, ...props }, ref) {
  const select = (
    <select ref={ref} className="field" {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => {
        const [value, text] = Array.isArray(o) ? o : [o, o.replace('_', ' ')];
        return <option key={value} value={value}>{text}</option>;
      })}
    </select>
  );
  return label ? <Field label={label} error={error}>{select}</Field> : select;
});
