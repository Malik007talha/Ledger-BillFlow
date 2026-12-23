import AccountForms from '../../components/common/AccountForms';
import PageHeader from '../../components/common/PageHeader';

export default function ProfileSettings() {
  return (
    <>
      <PageHeader title="Profile settings" />
      <div className="max-w-xl"><AccountForms /></div>
    </>
  );
}
