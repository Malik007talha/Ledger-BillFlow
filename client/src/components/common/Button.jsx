
const styles = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  danger: 'btn-danger',
};

export default function Button({
  variant = 'primary',
  busy,
  className = '',
  type = 'button',
  children,
  ...props
}) {
  return (
    <button
      type={type}
      {...props}
      disabled={busy || props.disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)] disabled:opacity-50 ${styles[variant] || styles.primary} ${className}`}
    >
      {busy ? 'Working…' : children}
    </button>
  );
}
