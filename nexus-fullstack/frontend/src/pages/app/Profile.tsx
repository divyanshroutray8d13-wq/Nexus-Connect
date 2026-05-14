import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router';
import { MapPin, Briefcase, Edit, UserPlus, UserCheck, MessageSquare, Eye, Globe, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageWrapper from '../../components/layout/PageWrapper';
import GlassCard from '../../components/shared/GlassCard';
import Footer from '../../components/layout/Footer';
import AvatarUpload from '../../components/shared/AvatarUpload';
import CoverUpload from '../../components/shared/CoverUpload';
import SkillEndorsements from '../../components/shared/SkillEndorsements';
import api from '../../lib/api';

export default function Profile() {
  const { userId } = useParams();
  const { user: me, updateUser } = useAuth();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [tab, setTab] = useState<'about' | 'experience' | 'education' | 'skills'>('about');

  const targetId = userId || me?._id;
  const isOwnProfile = !userId || userId === me?._id;

  useEffect(() => {
    if (!targetId) return;
    setLoading(true);
    api.users.getProfile(targetId)
      .then(r => setProfile(r.user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [targetId]);

  const handleConnect = async () => {
    if (!profile) return;
    setConnecting(true);
    try {
      await api.network.connect(profile._id);
      setProfile((prev: any) => ({ ...prev, isPending: true }));
    } catch {}
    setConnecting(false);
  };

  const handleEndorsementUpdate = (endorsements: any[]) => {
    setProfile((prev: any) => ({ ...prev, endorsements }));
  };

  if (loading) return (
    <PageWrapper>
      <div className="pt-24 flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin" />
      </div>
    </PageWrapper>
  );

  if (!profile) return (
    <PageWrapper>
      <div className="pt-24 text-center text-white text-xl py-20">User not found</div>
    </PageWrapper>
  );

  const tabs = [
    { id: 'about', label: 'About' },
    { id: 'experience', label: 'Experience', count: profile.experience?.length },
    { id: 'education', label: 'Education', count: profile.education?.length },
    { id: 'skills', label: 'Skills & Endorsements', count: profile.skills?.length },
  ].filter(t => !t.count || t.count > 0 || t.id === 'about' || t.id === 'skills');

  return (
    <PageWrapper>
      {/* Cover + Header */}
      <div className="pt-16">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">

          {/* Cover Image */}
          <div className="rounded-t-3xl overflow-hidden">
            <CoverUpload
              currentCover={profile.coverImage}
              editable={isOwnProfile}
              onUpdate={(url) => {
                setProfile((prev: any) => ({ ...prev, coverImage: url }));
                if (isOwnProfile) updateUser({ coverImage: url });
              }}
            />
          </div>

          {/* Profile Header Card */}
          <GlassCard padding="p-6" className="rounded-t-none border-t-0 mb-6">
            <div className="flex flex-col sm:flex-row items-start gap-5 -mt-16 sm:-mt-12">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <AvatarUpload
                  currentAvatar={profile.avatar}
                  name={profile.fullName}
                  size="xl"
                  editable={isOwnProfile}
                  onUpdate={(url) => {
                    setProfile((prev: any) => ({ ...prev, avatar: url }));
                  }}
                />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0 mt-16 sm:mt-12">
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-white">{profile.fullName}</h1>
                    {profile.headline && <p className="text-white/80 mt-1 text-sm">{profile.headline}</p>}

                    <div className="flex flex-wrap gap-4 mt-2 text-white/60 text-sm">
                      {profile.location && (
                        <span className="flex items-center gap-1"><MapPin size={14} />{profile.location}</span>
                      )}
                      {profile.website && (
                        <a href={profile.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-white transition-colors">
                          <Globe size={14} /> {profile.website.replace(/^https?:\/\//, '')}
                        </a>
                      )}
                      <span className="flex items-center gap-1"><UserCheck size={14} />{profile.connections?.length || 0} connections</span>
                      {!isOwnProfile && (
                        <span className="flex items-center gap-1 text-white/40 text-xs"><Eye size={12} />{profile.profileViews || 0} profile views</span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 flex-wrap">
                    {isOwnProfile ? (
                      <Link
                        to="/profile/edit"
                        className="flex items-center gap-2 px-5 py-2.5 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white text-sm font-medium"
                      >
                        <Edit size={15} /> Edit Profile
                      </Link>
                    ) : (
                      <>
                        {profile.isConnected ? (
                          <span className="flex items-center gap-2 px-5 py-2.5 bg-green-400/20 border border-green-400/30 rounded-full text-green-300 text-sm font-medium">
                            <UserCheck size={15} /> Connected
                          </span>
                        ) : profile.isPending ? (
                          <span className="flex items-center gap-2 px-5 py-2.5 bg-white/10 border border-white/20 rounded-full text-white/60 text-sm">
                            Request Sent
                          </span>
                        ) : (
                          <button
                            onClick={handleConnect}
                            disabled={connecting}
                            className="flex items-center gap-2 px-5 py-2.5 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white text-sm font-medium disabled:opacity-60"
                          >
                            {connecting
                              ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              : <><UserPlus size={15} /> Connect</>}
                          </button>
                        )}
                        <Link
                          to={`/messages/${profile._id}`}
                          className="flex items-center gap-2 px-5 py-2.5 bg-white/10 border border-white/20 rounded-full hover:bg-white/20 transition-all text-white text-sm font-medium"
                        >
                          <MessageSquare size={15} /> Message
                        </Link>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Groups badges */}
            {profile.groups?.length > 0 && (
              <div className="mt-5 pt-5 border-t border-white/10">
                <p className="text-white/50 text-xs font-medium mb-2 flex items-center gap-1.5"><Users size={12} /> Member of</p>
                <div className="flex flex-wrap gap-2">
                  {profile.groups.slice(0, 5).map((g: any) => (
                    <Link
                      key={g._id || g}
                      to={`/groups/${g._id || g}`}
                      className="px-3 py-1 bg-white/10 border border-white/20 rounded-full text-white/70 text-xs hover:bg-white/20 transition-all"
                    >
                      {g.name || 'Group'}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </GlassCard>

          {/* Tabs */}
          <div className="flex gap-2 flex-wrap mb-6">
            {tabs.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setTab(id as any)}
                className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${tab === id ? 'bg-white/30 border-white/50 text-white' : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20'}`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* About Tab */}
          {tab === 'about' && (
            <GlassCard padding="p-6" className="mb-6">
              {profile.about ? (
                <>
                  <h2 className="text-lg font-semibold text-white mb-3">About</h2>
                  <p className="text-white/80 text-sm leading-relaxed whitespace-pre-line">{profile.about}</p>
                </>
              ) : isOwnProfile ? (
                <div className="text-center py-8">
                  <p className="text-white/50 text-sm mb-4">Tell people about yourself</p>
                  <Link to="/profile/edit" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/20 border border-white/30 rounded-full text-white text-sm hover:bg-white/30 transition-all">
                    <Edit size={14} /> Add About Section
                  </Link>
                </div>
              ) : (
                <p className="text-white/50 italic text-sm text-center py-6">No about section yet.</p>
              )}
            </GlassCard>
          )}

          {/* Experience Tab */}
          {tab === 'experience' && (
            <GlassCard padding="p-6" className="mb-6">
              <h2 className="text-lg font-semibold text-white mb-5">Experience</h2>
              {profile.experience?.length === 0 ? (
                <p className="text-white/50 italic text-sm text-center py-6">No experience added.</p>
              ) : (
                <div className="space-y-6">
                  {profile.experience?.map((exp: any, i: number) => (
                    <div key={i} className="flex gap-4 pb-6 border-b border-white/10 last:border-0 last:pb-0">
                      <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Briefcase className="text-white" size={20} />
                      </div>
                      <div>
                        <h3 className="text-white font-semibold">{exp.title}</h3>
                        <p className="text-white/70 text-sm">{exp.company}</p>
                        <p className="text-white/50 text-xs mt-1">
                          {exp.startDate ? new Date(exp.startDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''} —{' '}
                          {exp.isCurrent ? 'Present' : exp.endDate ? new Date(exp.endDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : ''}
                        </p>
                        {exp.location && <p className="text-white/40 text-xs">{exp.location}</p>}
                        {exp.description && <p className="text-white/70 text-sm mt-2 leading-relaxed">{exp.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          )}

          {/* Education Tab */}
          {tab === 'education' && (
            <GlassCard padding="p-6" className="mb-6">
              <h2 className="text-lg font-semibold text-white mb-5">Education</h2>
              {profile.education?.length === 0 ? (
                <p className="text-white/50 italic text-sm text-center py-6">No education added.</p>
              ) : (
                <div className="space-y-6">
                  {profile.education?.map((edu: any, i: number) => (
                    <div key={i} className="flex gap-4 pb-6 border-b border-white/10 last:border-0 last:pb-0">
                      <div className="w-11 h-11 bg-white/20 rounded-xl flex items-center justify-center flex-shrink-0 text-xl">🎓</div>
                      <div>
                        <h3 className="text-white font-semibold">{edu.school}</h3>
                        <p className="text-white/70 text-sm">{edu.degree}{edu.field ? ` · ${edu.field}` : ''}</p>
                        {(edu.startYear || edu.endYear) && (
                          <p className="text-white/50 text-xs mt-1">{edu.startYear} — {edu.endYear || 'Present'}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          )}

          {/* Skills & Endorsements Tab */}
          {tab === 'skills' && (
            <GlassCard padding="p-6" className="mb-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-semibold text-white">Skills & Endorsements</h2>
                {isOwnProfile && (
                  <Link to="/profile/edit" className="text-white/60 hover:text-white text-sm transition-colors">Edit Skills</Link>
                )}
              </div>

              {(!profile.skills || profile.skills.length === 0) ? (
                <div className="text-center py-8">
                  <p className="text-white/50 text-sm mb-4">No skills added yet</p>
                  {isOwnProfile && (
                    <Link to="/profile/edit" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/20 border border-white/30 rounded-full text-white text-sm hover:bg-white/30 transition-all">
                      <Edit size={14} /> Add Skills
                    </Link>
                  )}
                </div>
              ) : (
                <>
                  {!isOwnProfile && !profile.isConnected && me && (
                    <div className="mb-4 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white/60 text-sm">
                      💡 Connect with {profile.fullName?.split(' ')[0]} to endorse their skills
                    </div>
                  )}
                  <SkillEndorsements
                    skills={profile.skills}
                    endorsements={profile.endorsements || []}
                    targetUserId={profile._id}
                    currentUserId={me?._id}
                    isConnected={profile.isConnected || isOwnProfile}
                    onUpdate={handleEndorsementUpdate}
                  />
                </>
              )}
            </GlassCard>
          )}

          {/* Empty profile CTA */}
          {isOwnProfile && !profile.about && !profile.experience?.length && !profile.skills?.length && (
            <GlassCard padding="p-8" className="text-center mb-6">
              <p className="text-white/60 mb-4">Complete your profile to stand out and attract opportunities</p>
              <Link to="/profile/edit" className="inline-flex items-center gap-2 px-6 py-3 bg-white/20 border border-white/30 rounded-full hover:bg-white/30 transition-all text-white font-medium">
                <Edit size={16} /> Complete Your Profile
              </Link>
            </GlassCard>
          )}
        </div>
      </div>
      <Footer />
    </PageWrapper>
  );
}
