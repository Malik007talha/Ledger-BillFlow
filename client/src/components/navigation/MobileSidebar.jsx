import Sidebar from './Sidebar';

export default function MobileSidebar({ open, onClose, links }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex lg:hidden">
      <Sidebar links={links} onNavigate={onClose} />
      <button type="button" aria-label="Close menu" className="flex-1 bg-slate-950/50" onClick={onClose} />
    </div>
  );
}
