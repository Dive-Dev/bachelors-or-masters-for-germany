import React, { useState, useEffect, useRef } from 'react';
import {
  Users,
  MessageSquare,
  Send,
  Plus,
  Search,
  Lock,
  Hash,
  UserCircle2,
} from 'lucide-react';
import { getApiBase } from '../config';

export default function CommunityChatView({ user, token, onOpenAuth }) {
  const [mode, setMode] = useState('groups'); // 'groups' | 'peers'
  const [groups, setGroups] = useState([]);
  const [peers, setPeers] = useState([]);
  const [peerQuery, setPeerQuery] = useState('');
  const [activeRoom, setActiveRoom] = useState({
    id: 'grp-general',
    title: 'General — WiSe 2027 & SoSe 2028',
    subtitle: 'Introduce yourself, share your target universities, and ask general admission questions.',
    type: 'group',
  });
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const DEFAULT_GROUPS = [
    { id: 'grp-general', name: 'General — WiSe 2027 & SoSe 2028', description: 'Introduce yourself, share your target universities, and ask general admission questions.' },
    { id: 'grp-aps-ua', name: 'APS & Uni-Assist Helpdesk', description: 'Discuss APS verification timelines, VPD uploads, and Uni-Assist document rules.' },
    { id: 'grp-sop-cv', name: 'SOP, CV & ECTS Reviews', description: 'Get peer feedback on your German SOP structure, Europass CV, and Bavarian grade.' },
    { id: 'grp-cs-ai', name: 'CS, AI & Data Science Applicants', description: 'TUM, RWTH Aachen, TU Berlin, Saarland, KIT, and FAU program discussions.' },
    { id: 'grp-visa-housing', name: 'Blocked Account, Visa & Housing', description: 'Compare Expatrio/Coracle, VFS visa slots, and WG/Studierendenwerk tips.' },
  ];

  // Load community groups
  useEffect(() => {
    fetch(`${getApiBase()}/api/community/groups`)
      .then((r) => (r.ok && (r.headers.get('content-type') || '').includes('application/json') ? r.json() : null))
      .then((data) => {
        if (data?.groups?.length) {
          setGroups(data.groups);
        } else {
          setGroups(DEFAULT_GROUPS);
        }
      })
      .catch(() => setGroups(DEFAULT_GROUPS));
  }, []);

  // Load peer directory when authenticated
  useEffect(() => {
    if (!token || !user || token.startsWith('local:')) return;
    const timer = setTimeout(() => {
      fetch(`${getApiBase()}/api/users/directory?q=${encodeURIComponent(peerQuery)}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => (r.ok ? r.json() : { users: [] }))
        .then((data) => setPeers(data.users || []))
        .catch(() => {});
    }, 200);
    return () => clearTimeout(timer);
  }, [token, user, peerQuery]);

  // Load & poll messages for activeRoom
  useEffect(() => {
    if (!token || !user || !activeRoom?.id) {
      setMessages([]);
      return;
    }
    if (token.startsWith('local:')) {
      try {
        setMessages(JSON.parse(localStorage.getItem(`gm_chat_${activeRoom.id}`) || '[]'));
      } catch {
        setMessages([]);
      }
      return;
    }
    let cancelled = false;
    const loadMessages = () => {
      fetch(`${getApiBase()}/api/chat/messages?roomId=${encodeURIComponent(activeRoom.id)}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((r) => (r.ok ? r.json() : { messages: [] }))
        .then((data) => {
          if (!cancelled) setMessages(data.messages || []);
        })
        .catch(() => {});
    };
    loadMessages();
    const interval = setInterval(loadMessages, 3000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [token, user, activeRoom?.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !token || sending) return;
    if (token.startsWith('local:')) {
      const msg = {
        id: `local-${Date.now()}`,
        room_id: activeRoom.id,
        sender_id: user.id,
        sender_name: user.name,
        content: draft.trim(),
        created_at: Date.now(),
      };
      const next = [...messages, msg];
      setMessages(next);
      localStorage.setItem(`gm_chat_${activeRoom.id}`, JSON.stringify(next));
      setDraft('');
      return;
    }
    setSending(true);
    try {
      const res = await fetch(`${getApiBase()}/api/chat/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ roomId: activeRoom.id, content: draft.trim() }),
      });
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [...prev, data.message]);
        setDraft('');
      }
    } finally {
      setSending(false);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!newGroupName.trim() || !token) return;
    const res = await fetch(`${getApiBase()}/api/community/groups`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        name: newGroupName.trim(),
        description: newGroupDesc.trim(),
        category: 'Community',
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setGroups((prev) => [...prev, data.group]);
      setActiveRoom({
        id: data.group.id,
        title: data.group.name,
        subtitle: data.group.description,
        type: 'group',
      });
      setNewGroupName('');
      setNewGroupDesc('');
      setShowNewGroup(false);
    }
  };

  const openDirectChat = (peer) => {
    if (!user) return;
    const pair = [user.id, peer.id].sort();
    setActiveRoom({
      id: `dm:${pair[0]}:${pair[1]}`,
      title: peer.name,
      subtitle: 'Private 1-on-1 Direct Message',
      type: 'dm',
    });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      {!user && (
        <div
          className="card"
          style={{
            background: '#eff6ff',
            borderColor: '#bfdbfe',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Lock size={20} color="#2563eb" />
            <div>
              <div style={{ fontWeight: 700, color: '#1e3a8a' }}>
                Log in or Sign up to join Community Groups & Peer Chat
              </div>
              <div style={{ fontSize: '0.82rem', color: '#1e40af' }}>
                Connect with other 2027/28 Germany Master’s applicants, share SOP tips, and ask questions.
              </div>
            </div>
          </div>
          <button className="btn btn-primary" onClick={onOpenAuth}>
            Log In / Sign Up
          </button>
        </div>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(260px, 320px) 1fr',
          gap: '18px',
          alignItems: 'stretch',
        }}
        className="chat-layout"
      >
        {/* Left Sidebar: Groups & Peer Directory */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '14px' }}>
          <div className="tabs" style={{ marginBottom: 0 }}>
            <button
              className={`tab-btn ${mode === 'groups' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center', padding: '7px 10px', fontSize: '0.8rem' }}
              onClick={() => setMode('groups')}
            >
              <Users size={14} /> Groups
            </button>
            <button
              className={`tab-btn ${mode === 'peers' ? 'active' : ''}`}
              style={{ flex: 1, justifyContent: 'center', padding: '7px 10px', fontSize: '0.8rem' }}
              onClick={() => setMode('peers')}
            >
              <MessageSquare size={14} /> Peers (1-on-1)
            </button>
          </div>

          {mode === 'groups' ? (
            <>
              {user && (
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ width: '100%' }}
                  onClick={() => setShowNewGroup((v) => !v)}
                >
                  <Plus size={14} /> Create Community Group
                </button>
              )}

              {showNewGroup && (
                <form
                  onSubmit={handleCreateGroup}
                  style={{
                    background: '#f8fafc',
                    padding: '10px',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                  }}
                >
                  <input
                    className="input"
                    required
                    placeholder="Group name (e.g. TUM Applicants)"
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                  />
                  <input
                    className="input"
                    placeholder="Short description..."
                    value={newGroupDesc}
                    onChange={(e) => setNewGroupDesc(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary btn-sm">
                    Create Group
                  </button>
                </form>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '460px', overflowY: 'auto' }}>
                {groups.map((grp) => {
                  const selected = activeRoom?.id === grp.id;
                  return (
                    <button
                      key={grp.id}
                      onClick={() =>
                        setActiveRoom({
                          id: grp.id,
                          title: grp.name,
                          subtitle: grp.description,
                          type: 'group',
                        })
                      }
                      style={{
                        textAlign: 'left',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: selected ? '1px solid #2563eb' : '1px solid #e2e8f0',
                        background: selected ? '#eff6ff' : '#ffffff',
                        cursor: 'pointer',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '0.85rem', color: selected ? '#1d4ed8' : '#0f172a' }}>
                        <Hash size={14} /> {grp.name}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: '3px' }}>
                        {grp.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div style={{ position: 'relative' }}>
                <Search size={14} color="#64748b" style={{ position: 'absolute', left: '10px', top: '11px' }} />
                <input
                  className="input"
                  style={{ paddingLeft: '30px' }}
                  placeholder="Search applicants by name..."
                  value={peerQuery}
                  onChange={(e) => setPeerQuery(e.target.value)}
                  disabled={!user}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '440px', overflowY: 'auto' }}>
                {!user ? (
                  <div style={{ fontSize: '0.8rem', color: '#64748b', padding: '12px', textAlign: 'center' }}>
                    Log in to browse and message other applicants.
                  </div>
                ) : peers.length === 0 ? (
                  <div style={{ fontSize: '0.8rem', color: '#64748b', padding: '12px', textAlign: 'center' }}>
                    No other applicants found yet. Invite friends or search by name!
                  </div>
                ) : (
                  peers.map((peer) => {
                    const pair = [user.id, peer.id].sort();
                    const dmId = `dm:${pair[0]}:${pair[1]}`;
                    const selected = activeRoom?.id === dmId;
                    return (
                      <button
                        key={peer.id}
                        onClick={() => openDirectChat(peer)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '8px',
                          padding: '10px 12px',
                          borderRadius: '10px',
                          border: selected ? '1px solid #2563eb' : '1px solid #e2e8f0',
                          background: selected ? '#eff6ff' : '#ffffff',
                          cursor: 'pointer',
                          textAlign: 'left',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <UserCircle2 size={22} color="#2563eb" />
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#0f172a' }}>
                              {peer.name}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                              Click to chat
                            </div>
                          </div>
                        </div>
                        <span className="badge badge-blue">DM</span>
                      </button>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Panel: Chat Messages */}
        <div
          className="card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: '520px',
            maxHeight: '640px',
            padding: 0,
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: '14px 18px', borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
            <div style={{ fontWeight: 700, fontSize: '0.98rem', color: '#0f172a' }}>
              {activeRoom?.title}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{activeRoom?.subtitle}</div>
          </div>

          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '16px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              background: '#ffffff',
            }}
          >
            {!user ? (
              <div style={{ margin: 'auto', textAlign: 'center', color: '#64748b', fontSize: '0.86rem' }}>
                Please log in to view and send messages in this room.
              </div>
            ) : messages.length === 0 ? (
              <div style={{ margin: 'auto', textAlign: 'center', color: '#94a3b8', fontSize: '0.86rem' }}>
                No messages yet. Start the conversation!
              </div>
            ) : (
              messages.map((m) => {
                const mine = m.sender_id === user.id;
                const time = new Date(m.created_at).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                });
                return (
                  <div
                    key={m.id}
                    style={{
                      alignSelf: mine ? 'flex-end' : 'flex-start',
                      maxWidth: '78%',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: mine ? 'flex-end' : 'flex-start',
                    }}
                  >
                    <div style={{ fontSize: '0.72rem', color: '#64748b', marginBottom: '3px' }}>
                      {mine ? 'You' : m.sender_name} • {time}
                    </div>
                    <div
                      style={{
                        padding: '9px 13px',
                        borderRadius: '12px',
                        background: mine ? '#2563eb' : '#f1f5f9',
                        color: mine ? '#ffffff' : '#0f172a',
                        fontSize: '0.86rem',
                        lineHeight: 1.45,
                        wordBreak: 'break-word',
                      }}
                    >
                      {m.content}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSend}
            style={{
              padding: '12px 16px',
              borderTop: '1px solid #e2e8f0',
              display: 'flex',
              gap: '10px',
              background: '#f8fafc',
            }}
          >
            <input
              className="input"
              placeholder={
                user
                  ? `Message ${activeRoom?.title}...`
                  : 'Log in to send a message...'
              }
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              disabled={!user || sending}
            />
            <button
              type="submit"
              className="btn btn-primary"
              disabled={!user || !draft.trim() || sending}
            >
              <Send size={15} /> Send
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
