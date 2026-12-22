import { useEffect, useRef, useState } from 'react';
import { Camera, Laptop, LogOut, Shield, Smartphone, X } from 'lucide-react';
import type { AuthUserDTO, DeviceDTO, PrivacyVisibility } from '@realtime/contracts';
import { api, mediaUrlWithAuth } from '../lib/api';

export function SettingsModal({
  user,
  onClose,
  onProfileUpdated,
  onLogout,
  onLogoutAll,
  onDeleteAccount,
}: {
  user: AuthUserDTO;
  onClose: () => void;
  onProfileUpdated: (user: AuthUserDTO) => void;
  onLogout: () => void;
  onLogoutAll: () => void;
  onDeleteAccount: () => void;
}) {
  const [displayName, setDisplayName] = useState(user.profile.displayName);
  const [bio, setBio] = useState(user.profile.bio ?? '');
  const [avatarKey, setAvatarKey] = useState<string | null>(user.profile.avatarKey);
  const [lastSeenVisibility, setLastSeenVisibility] = useState<PrivacyVisibility>(
    user.profile.lastSeenVisibility,
  );
  const [avatarVisibility, setAvatarVisibility] = useState<PrivacyVisibility>(
    user.profile.avatarVisibility,
  );
  const [aboutVisibility, setAboutVisibility] = useState<PrivacyVisibility>(
    user.profile.aboutVisibility,
  );
  const [readReceiptsEnabled, setReadReceiptsEnabled] = useState(user.profile.readReceiptsEnabled);
  const [devices, setDevices] = useState<DeviceDTO[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    api.getDevices().then(setDevices).catch(() => undefined);
  }, []);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    setStatusMsg(null);
    try {
      const uploaded = await api.uploadMedia(file);
      const updated = await api.updateProfile({ avatarKey: uploaded.url });
      setAvatarKey(updated.avatarKey);
      onProfileUpdated({ ...user, profile: updated });
      setStatusMsg('Profile avatar updated.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Avatar upload failed');
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg(null);
    try {
      const updated = await api.updateProfile({
        displayName,
        bio: bio || null,
        avatarKey,
        lastSeenVisibility,
        avatarVisibility,
        aboutVisibility,
        readReceiptsEnabled,
      });
      onProfileUpdated({ ...user, profile: updated });
      setStatusMsg('Profile & privacy settings saved.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleRevokeDevice = async (id: string) => {
    await api.revokeDevice(id);
    setDevices((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[#10161D] rounded-xl border border-[#263341] text-[#E8EDF2]">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#263341]">
          <h2 className="font-semibold text-sm">Profile, Privacy & Devices</h2>
          <button onClick={onClose} className="p-1 text-[#91A0AE] hover:text-[#E8EDF2]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4">
          {/* Avatar Upload */}
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 rounded-full bg-[#1B2631] border border-[#263341] overflow-hidden flex items-center justify-center text-lg font-bold">
              {avatarKey ? (
                <img src={mediaUrlWithAuth(avatarKey)} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                displayName.slice(0, 2).toUpperCase()
              )}
            </div>
            <div>
              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarUpload}
              />
              <button
                type="button"
                disabled={uploadingAvatar}
                onClick={() => avatarInputRef.current?.click()}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#151D26] border border-[#263341] text-xs font-medium hover:bg-[#1B2631]"
              >
                <Camera className="w-3.5 h-3.5 text-[#25D366]" />
                {uploadingAvatar ? 'Uploading...' : 'Change Avatar'}
              </button>
              <p className="text-[11px] text-[#667684] mt-1">@{user.username}</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#91A0AE] mb-1">Display Name</label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#263341] bg-[#151D26] text-sm text-[#E8EDF2]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#91A0AE] mb-1">Bio / About</label>
            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Available on REALTIME"
              className="w-full px-3 py-2 rounded-lg border border-[#263341] bg-[#151D26] text-sm text-[#E8EDF2]"
            />
          </div>

          <div className="pt-3 border-t border-[#263341] space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E8EDF2]">
              <Shield className="w-4 h-4 text-[#25D366]" /> Privacy Controls
            </div>
            {(
              [
                ['Last Seen Visibility', lastSeenVisibility, setLastSeenVisibility],
                ['Avatar Visibility', avatarVisibility, setAvatarVisibility],
                ['About Visibility', aboutVisibility, setAboutVisibility],
              ] as const
            ).map(([label, val, setter]) => (
              <div key={label} className="flex items-center justify-between">
                <span className="text-xs text-[#91A0AE]">{label}</span>
                <select
                  value={val}
                  onChange={(e) => setter(e.target.value as PrivacyVisibility)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#263341] bg-[#151D26] text-xs text-[#E8EDF2]"
                >
                  <option value="EVERYONE">Everyone</option>
                  <option value="CONTACTS">Contacts</option>
                  <option value="NOBODY">Nobody</option>
                </select>
              </div>
            ))}
            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-xs text-[#91A0AE]">Send Read Receipts</span>
              <input
                type="checkbox"
                checked={readReceiptsEnabled}
                onChange={(e) => setReadReceiptsEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#25D366]"
              />
            </label>
          </div>

          {statusMsg && <p className="text-xs text-[#25D366]">{statusMsg}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-lg bg-[#25D366] text-[#0B0F14] font-semibold text-sm hover:bg-[#20BD5A] transition"
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </form>

        <div className="px-5 pb-5 space-y-3 border-t border-[#263341] pt-4">
          <h3 className="text-[11px] font-semibold uppercase tracking-wider text-[#667684]">
            Active Linked Devices ({devices.length})
          </h3>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {devices.map((d) => (
              <div
                key={d.id}
                className="flex items-center justify-between p-2.5 rounded-lg bg-[#151D26] border border-[#263341]"
              >
                <div className="flex items-center gap-2.5">
                  {d.platform === 'ANDROID' ? (
                    <Smartphone className="w-4 h-4 text-[#25D366]" />
                  ) : (
                    <Laptop className="w-4 h-4 text-[#91A0AE]" />
                  )}
                  <div>
                    <p className="text-xs font-medium">
                      {d.deviceName} {d.isCurrent ? '(This device)' : ''}
                    </p>
                    <p className="text-[11px] text-[#667684]">{d.platform}</p>
                  </div>
                </div>
                {!d.isCurrent && (
                  <button
                    onClick={() => handleRevokeDevice(d.id)}
                    className="text-xs text-red-400 hover:underline"
                  >
                    Revoke
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={onLogout}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border border-[#263341] bg-[#151D26] text-xs font-medium text-[#E8EDF2] hover:bg-[#1B2631]"
            >
              <LogOut className="w-3.5 h-3.5" /> Reset Session
            </button>
            <button
              onClick={onLogoutAll}
              className="flex-1 py-2 rounded-lg bg-[#151D26] border border-[#263341] text-red-400 text-xs font-medium hover:bg-[#1B2631]"
            >
              Revoke All Devices
            </button>
          </div>
          <button
            onClick={() => {
              if (window.confirm('Permanently delete your account? This cannot be undone.')) {
                onDeleteAccount();
              }
            }}
            className="w-full py-2 rounded-lg border border-red-900/60 text-red-400 text-xs font-medium hover:bg-red-950/30"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
