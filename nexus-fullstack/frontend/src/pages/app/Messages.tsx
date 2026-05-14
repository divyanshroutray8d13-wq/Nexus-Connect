import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router';
import { Send, MessageSquare, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import api from '../../lib/api';

export default function Messages() {
  const { userId } = useParams();
  const { user } = useAuth();
  const [conversations, setConversations] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [activeUser, setActiveUser] = useState<any>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    api.messages.conversations().then(r => setConversations(r.conversations || [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (!userId) return;
    api.messages.getThread(userId).then(r => {
      setMessages(r.messages || []);
      const lastMsg = r.messages?.[0];
      const otherUser = lastMsg?.sender?._id === user?._id ? lastMsg?.recipient : lastMsg?.sender;
      if (otherUser) setActiveUser(otherUser);
    }).catch(() => {});
  }, [userId]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !userId) return;
    setSending(true);
    try {
      const r = await api.messages.send(userId, input.trim());
      setMessages(prev => [...prev, r.message]);
      setInput('');
    } catch {}
    setSending(false);
  };

  return (
    <PageWrapper>
      <div className="pt-16 h-screen flex flex-col">
        <div className="flex flex-1 overflow-hidden max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 gap-6">

          {/* Sidebar */}
          <div className={`${userId ? 'hidden md:flex' : 'flex'} flex-col w-full md:w-80 flex-shrink-0`}>
            <GlassCard padding="p-0" className="flex-1 overflow-hidden flex flex-col">
              <div className="p-5 border-b border-white/20">
                <h2 className="text-lg font-bold text-white">Messages</h2>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                {conversations.length === 0 ? (
                  <div className="text-center py-12">
                    <MessageSquare className="text-white/30 mx-auto mb-3" size={36} />
                    <p className="text-white/50 text-sm">No conversations yet.</p>
                    <Link to="/network" className="mt-3 text-white/70 hover:text-white text-sm underline block">Find people to message</Link>
                  </div>
                ) : (
                  conversations.map((conv: any) => {
                    const other = conv.lastMessage?.sender?._id === user?._id ? conv.lastMessage?.recipient : conv.lastMessage?.sender;
                    return (
                      <Link key={conv._id?._id || conv._id} to={`/messages/${other?._id}`} className={`flex items-center gap-3 p-3 rounded-xl hover:bg-white/15 transition-all mb-1 ${userId === other?._id ? 'bg-white/20' : ''}`}>
                        <div className="w-11 h-11 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden">
                          {other?.avatar ? <img src={other.avatar} className="w-full h-full object-cover" /> : <span className="text-white font-semibold">{other?.fullName?.[0]}</span>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-white font-medium text-sm truncate">{other?.fullName}</p>
                          <p className="text-white/50 text-xs truncate">{conv.lastMessage?.content}</p>
                        </div>
                        {conv.unreadCount > 0 && <span className="bg-white/30 text-white text-xs px-1.5 py-0.5 rounded-full">{conv.unreadCount}</span>}
                      </Link>
                    );
                  })
                )}
              </div>
            </GlassCard>
          </div>

          {/* Chat Area */}
          <div className={`${!userId ? 'hidden md:flex' : 'flex'} flex-1 flex-col`}>
            {!userId ? (
              <GlassCard className="flex-1 flex items-center justify-center">
                <div className="text-center">
                  <MessageSquare className="text-white/30 mx-auto mb-4" size={48} />
                  <p className="text-white/60">Select a conversation to start messaging</p>
                </div>
              </GlassCard>
            ) : (
              <GlassCard padding="p-0" className="flex-1 overflow-hidden flex flex-col">
                {/* Header */}
                <div className="p-4 border-b border-white/20 flex items-center gap-3">
                  <Link to="/messages" className="md:hidden text-white/70 hover:text-white"><ArrowLeft size={20} /></Link>
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center overflow-hidden">
                    {activeUser?.avatar ? <img src={activeUser.avatar} className="w-full h-full object-cover" /> : <span className="text-white font-semibold">{activeUser?.fullName?.[0]}</span>}
                  </div>
                  <div>
                    <Link to={`/profile/${userId}`} className="text-white font-medium hover:underline">{activeUser?.fullName || '...'}</Link>
                    <p className="text-white/50 text-xs">{activeUser?.headline || 'Nexus member'}</p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {messages.map((msg: any) => {
                    const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
                    return (
                      <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[70%] px-4 py-3 rounded-2xl text-sm ${isMe ? 'bg-white/30 text-white rounded-br-md' : 'bg-white/10 text-white/90 rounded-bl-md'}`}>
                          {msg.content}
                          <div className={`text-xs mt-1 ${isMe ? 'text-white/50' : 'text-white/40'}`}>
                            {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <form onSubmit={handleSend} className="p-4 border-t border-white/20 flex gap-3">
                  <input
                    type="text"
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/40 focus:outline-none focus:border-white/50 transition-colors"
                  />
                  <button type="submit" disabled={!input.trim() || sending} className="p-3 bg-white/20 border border-white/30 rounded-xl hover:bg-white/30 transition-all text-white disabled:opacity-50">
                    <Send size={18} />
                  </button>
                </form>
              </GlassCard>
            )}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
