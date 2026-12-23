export default function BrandLogo({ size = 40, showName = false }) {
  return (
    <div className="inline-flex items-center gap-2.5">
      <img
        src="/ledger-billflow.svg"
        alt="Ledger BillFlow logo"
        width={size}
        height={size}
        className="shrink-0"
      />

      {showName && (
        <span
          className="text-lg font-semibold tracking-tight text-[var(--color-primary)]"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          Ledger BillFlow
        </span>
      )}
    </div>
  );
}