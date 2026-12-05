'use client';

import LogoutIcon from '@/components/icons/LogoutIcon';
import { PROFILE_TABS } from '@/components/profile/profileTabs';
import Button from '@/components/ui/buttons/Button';
import Skeleton from '@/components/ui/feedback/Skeleton';
import TextInput from '@/components/ui/inputs/TextInput';
import Tabs from '@/components/ui/tabs/Tabs';

function noop() {}

export default function ProfileSkeleton() {
  return (
    <main className="page page-padded">
      <div className="page-content page-content-narrow">
        <header className="profile-header">
          <h1 className="page-title">Profile</h1>
          <Skeleton width={180} height={14} className="mt-1" />
        </header>

        <Tabs tabs={PROFILE_TABS} value="account" onChange={noop} />

        <div className="profile-form">
          <div className="field">
            <span className="field-label">Name</span>
            <Skeleton>
              <TextInput value="" onChange={noop} />
            </Skeleton>
          </div>

          <div className="field">
            <span className="field-label">Email</span>
            <Skeleton>
              <TextInput value="" onChange={noop} />
            </Skeleton>
            <span className="field-hint">Email can&apos;t be changed.</span>
          </div>

          <div className="profile-danger">
            <Button variant="danger" width="full" disabled>
              <LogoutIcon />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
