import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/navigation/Sidebar';
import MobileSidebar from '../components/navigation/MobileSidebar';
import Header from '../components/navigation/Header';

export default function AppShell({ links, settingsPath }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="min-h-screen lg:pl-60">
      <div className="fixed inset-y-0 left-0 hidden lg:block"><Sidebar links={links} /></div>
      <MobileSidebar links={links} open={open} onClose={() => setOpen(false)} />
      <Header onMenu={() => setOpen(true)} settingsPath={settingsPath} />
      <main className="mx-auto max-w-7xl p-4 sm:p-6"><Outlet /></main>
    </div>
  );
}
