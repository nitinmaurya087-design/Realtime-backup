import { useState } from 'react';
import {
  Bell,
  BellOff,
  FileText,
  Flag,
  LogOut,
  Pin,
  Shield,
  ShieldBan,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { ConversationDTO, MessageDTO, PublicUserDTO } from '@realtime/contracts';
import { api, mediaUrlWithAuth } from '../lib/api';
import { getConversationDisplay } from '../lib/helpers';

export function RightInfoPanel({
  conversation,
  messages,
  currentUserId,
  onClose,
  onConversationUpdated,
  onToggleMute,
  onTogglePin,
  onBlockUser,
  onReportUser,
  onLeftGroup,
}: {
  conversation: ConversationDTO;
  messages: MessageDTO[];
  currentUserId: string;
  onClose: () => void;
  onConversationUpdated: (conv: ConversationDTO) => void;
  onToggleMute: () => void;
  onTogglePin: () => void;
  onBlockUser: (userId: string) => void;
  onReportUser: (userId: string) => void;
  onLeftGroup: () => void;
}) {
  const display = getConversationDisplay(conversation, currentUserId);
  const myMember = conversation.members.find((m) => m.userId === currentUserId);
  const isAdmin = myMember?.role === 'OWNER' || myMember?.role === 'ADMIN';

  const [editingGroup, setEditingGroup] = useState(false);
  const [groupTitle, setGroupTitle] = useState(conversation.title ?? '');
  const [groupDesc, setGroupDesc] = useState(conversation.description ?? '');
  const [memberSearch, setMemberSearch] = useState('');
  const [searchResults, setSearchResults] = useState<PublicUserDTO[]>([]);

  const allAttachments = messages.flatMap((m) => m.attachments);
  const mediaAttachments = allAttachments.filter(
    (a) => a.mimeType.startsWith('image/') || a.mimeType.startsWith('video/'),
  );
  const docAttachments = allAttachments.filter(
    (a) => !a.mimeType.startsWith('image/') && !a.mimeType.startsWith('video/'),
  );

  const handleSearchUsers = async (q: string) => {
    setMemberSearch(q);
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }
    const res = await api.searchUsers(q).catch(() => ({ users: [] }));
    const existingIds = new Set(conversation.members.map((m) => m.userId));
    setSearchResults(res.users.filter((u) => !existingIds.has(u.id)));
  };

  return (
    <aside className="fixed inset-0 z-40 lg:static lg:z-auto w-full lg:w-80 bg-[#10161D] border-l border-[#263341] flex flex-col h-full overflow-y-auto shrink-0 text-[#E8EDF2]">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#263341]">
        <h3 className="font-semibold text-sm">
          {conversation.type === 'GROUP' ? 'Group Info' : 'Contact Info'}
        </h3>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-[#91A0AE] hover:bg-[#1B2631]"
          aria-label="Close info panel"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Profile Header */}
      <div className="p-6 flex flex-col items-center text-center border-b border-[#263341]">
        <div className="w-16 h-16 rounded-full bg-[#1B2631] border border-[#263341] text-[#E8EDF2] text-xl font-bold flex items-center justify-center">
          {display.title.slice(0, 2).toUpperCase()}
        </div>
        <h4 className="mt-3 font-semibold text-base">{display.title}</h4>
        <p className="text-xs text-[#91A0AE] mt-0.5">{display.subtitle}</p>
        {display.bio && (
          <p className="text-xs text-[#91A0AE] mt-2 bg-[#151D26] border border-[#263341] px-3 py-1.5 rounded-lg">
            {display.bio}
          </p>
        )}

        {conversation.type === 'GROUP' && isAdmin && (
          <button
            onClick={() => setEditingGroup((v) => !v)}
            className="mt-3 text-xs text-[#25D366] hover:underline"
          >
            {editingGroup ? 'Cancel edit' : 'Edit group details'}
          </button>
        )}

        {editingGroup && (
          <div className="w-full mt-3 space-y-2 text-left">
            <input
              value={groupTitle}
              onChange={(e) => setGroupTitle(e.target.value)}
              placeholder="Group name"
              className="w-full px-3 py-1.5 rounded-lg bg-[#151D26] border border-[#263341] text-xs"
            />
            <input
              value={groupDesc}
              onChange={(e) => setGroupDesc(e.target.value)}
              placeholder="Group description"
              className="w-full px-3 py-1.5 rounded-lg bg-[#151D26] border border-[#263341] text-xs"
            />
            <button
              onClick={async () => {
                const updated = await api.updateGroup(conversation.id, {
                  title: groupTitle.trim() || undefined,
                  description: groupDesc.trim() || null,
                });
                onConversationUpdated(updated);
                setEditingGroup(false);
              }}
              className="w-full py-1.5 rounded-lg bg-[#25D366] text-[#0B0F14] font-semibold text-xs"
            >
              Save Group
            </button>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="p-3 space-y-1 border-b border-[#263341]">
        <button
          onClick={onToggleMute}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#151D26] text-xs"
        >
          <span className="flex items-center gap-2.5 text-[#E8EDF2]">
            {conversation.mutedUntil ? (
              <BellOff className="w-4 h-4 text-[#91A0AE]" />
            ) : (
              <Bell className="w-4 h-4 text-[#91A0AE]" />
            )}
            Mute Notifications
          </span>
          <span className="text-[#667684]">{conversation.mutedUntil ? 'Muted' : 'Off'}</span>
        </button>

        <button
          onClick={onTogglePin}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg hover:bg-[#151D26] text-xs"
        >
          <span className="flex items-center gap-2.5 text-[#E8EDF2]">
            <Pin className="w-4 h-4 text-[#25D366]" />
            Pin Conversation
          </span>
          <span className="text-[#667684]">{conversation.pinnedAt ? 'Pinned' : 'Off'}</span>
        </button>
      </div>

      {/* Shared Media */}
      <div className="p-4 border-b border-[#263341]">
        <h5 className="text-[11px] font-semibold uppercase tracking-wider text-[#667684] mb-2.5">
          Shared Media ({mediaAttachments.length})
        </h5>
        {mediaAttachments.length === 0 ? (
          <p className="text-xs text-[#667684]">No shared photos or videos yet.</p>
        ) : (
          <div className="grid grid-cols-3 gap-1.5">
            {mediaAttachments.slice(0, 6).map((a) => (
              <a
                key={a.id}
                href={mediaUrlWithAuth(a.url)}
                target="_blank"
                rel="noreferrer"
                className="aspect-square rounded-lg overflow-hidden bg-[#151D26] border border-[#263341]"
              >
                <img
                  src={mediaUrlWithAuth(a.url)}
                  alt={a.originalName}
                  className="w-full h-full object-cover"
                />
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Shared Documents */}
      <div className="p-4 border-b border-[#263341]">
        <h5 className="text-[11px] font-semibold uppercase tracking-wider text-[#667684] mb-2.5">
          Documents & Audio ({docAttachments.length})
        </h5>
        {docAttachments.length === 0 ? (
          <p className="text-xs text-[#667684]">No shared documents.</p>
        ) : (
          <div className="space-y-1.5">
            {docAttachments.slice(0, 5).map((d) => (
              <a
                key={d.id}
                href={mediaUrlWithAuth(d.url)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-2 p-2 rounded-lg bg-[#151D26] border border-[#263341] text-xs text-[#25D366] hover:underline truncate"
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{d.originalName}</span>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Group Members & Admin Management */}
      {conversation.type === 'GROUP' && (
        <div className="p-4 border-b border-[#263341] space-y-3">
          <h5 className="text-[11px] font-semibold uppercase tracking-wider text-[#667684] flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" /> Members ({conversation.members.length})
          </h5>

          {isAdmin && (
            <div className="space-y-1.5">
              <div className="relative">
                <UserPlus className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-[#667684]" />
                <input
                  value={memberSearch}
                  onChange={(e) => handleSearchUsers(e.target.value)}
                  placeholder="Add member by username..."
                  className="w-full pl-8 pr-2.5 py-1.5 rounded-lg bg-[#151D26] border border-[#263341] text-xs"
                />
              </div>
              {searchResults.map((u) => (
                <button
                  key={u.id}
                  onClick={async () => {
                    const updated = await api.addGroupMembers(conversation.id, [u.id]);
                    onConversationUpdated(updated);
                    setMemberSearch('');
                    setSearchResults([]);
                  }}
                  className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-[#151D26] hover:bg-[#1B2631] text-xs"
                >
                  <span>
                    {u.displayName} <span className="text-[#667684]">@{u.username}</span>
                  </span>
                  <span className="text-[#25D366] font-semibold">+ Add</span>
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2">
            {conversation.members.map((m) => (
              <div key={m.userId} className="flex items-center justify-between text-xs gap-2">
                <div className="min-w-0">
                  <p className="font-medium truncate">{m.displayName}</p>
                  <p className="text-[#667684] truncate">@{m.username}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="px-2 py-0.5 rounded bg-[#151D26] border border-[#263341] text-[10px] text-[#91A0AE]">
                    {m.role}
                  </span>
                  {isAdmin && m.userId !== currentUserId && m.role !== 'OWNER' && (
                    <>
                      <button
                        onClick={async () => {
                          const nextRole = m.role === 'ADMIN' ? 'MEMBER' : 'ADMIN';
                          const updated = await api.updateMemberRole(
                            conversation.id,
                            m.userId,
                            nextRole,
                          );
                          onConversationUpdated(updated);
                        }}
                        className="p-1 rounded hover:bg-[#1B2631] text-[#25D366]"
                        title={m.role === 'ADMIN' ? 'Demote to member' : 'Promote to admin'}
                      >
                        <Shield className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={async () => {
                          await api.leaveGroup(conversation.id, m.userId);
                          onConversationUpdated({
                            ...conversation,
                            members: conversation.members.filter((x) => x.userId !== m.userId),
                          });
                        }}
                        className="p-1 rounded hover:bg-[#1B2631] text-red-400"
                        title="Remove member"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={async () => {
              await api.leaveGroup(conversation.id, currentUserId);
              onLeftGroup();
            }}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-[#151D26] border border-[#263341] text-xs font-medium text-red-400 hover:bg-[#1B2631]"
          >
            <LogOut className="w-3.5 h-3.5" /> Leave Group
          </button>
        </div>
      )}

      {/* Safety Actions */}
      {display.otherUserId && (
        <div className="p-4 space-y-2 mt-auto">
          <button
            onClick={() => onBlockUser(display.otherUserId!)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-red-400 hover:bg-[#151D26]"
          >
            <ShieldBan className="w-4 h-4" /> Block {display.title}
          </button>
          <button
            onClick={() => onReportUser(display.otherUserId!)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-amber-400 hover:bg-[#151D26]"
          >
            <Flag className="w-4 h-4" /> Report User
          </button>
        </div>
      )}
    </aside>
  );
}
