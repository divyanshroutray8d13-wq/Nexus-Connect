import { useState } from 'react';
import { ThumbsUp, Users, ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router';
import api from '../../lib/api';

interface EndorsementProps {
  skills: string[];
  endorsements: any[];
  targetUserId: string;
  currentUserId?: string;
  isConnected?: boolean;
  onUpdate?: (endorsements: any[]) => void;
}

export default function SkillEndorsements({
  skills,
  endorsements,
  targetUserId,
  currentUserId,
  isConnected,
  onUpdate,
}: EndorsementProps) {
  const [localEndorsements, setLocalEndorsements] = useState(endorsements || []);
  const [endorsing, setEndorsing] = useState<string | null>(null);
  const [expandedSkill, setExpandedSkill] = useState<string | null>(null);

  const getEndorsement = (skill: string) => localEndorsements.find(e => e.skill === skill);
  const getCount = (skill: string) => getEndorsement(skill)?.endorsedBy?.length || 0;
  const hasEndorsed = (skill: string) =>
    getEndorsement(skill)?.endorsedBy?.some((e: any) => (e.user?._id || e.user) === currentUserId) || false;

  const handleEndorse = async (skill: string) => {
    if (!currentUserId) return;
    if (targetUserId === currentUserId) return;
    if (!isConnected) return;

    setEndorsing(skill);
    try {
      const r = await api.endorsements.endorse(targetUserId, skill);

      setLocalEndorsements(prev => {
        const exists = prev.find(e => e.skill === skill);
        if (exists) {
          return prev.map(e => {
            if (e.skill !== skill) return e;
            const alreadyHas = e.endorsedBy?.some((x: any) => (x.user?._id || x.user) === currentUserId);
            return {
              ...e,
              endorsedBy: alreadyHas
                ? e.endorsedBy.filter((x: any) => (x.user?._id || x.user) !== currentUserId)
                : [...(e.endorsedBy || []), { user: { _id: currentUserId }, endorsedAt: new Date() }],
            };
          });
        }
        return [...prev, { skill, endorsedBy: [{ user: { _id: currentUserId }, endorsedAt: new Date() }] }];
      });

      onUpdate?.(localEndorsements);
    } catch {}
    finally { setEndorsing(null); }
  };

  if (!skills || skills.length === 0) return null;

  const isOwnProfile = targetUserId === currentUserId;
  const canEndorse = !isOwnProfile && isConnected && !!currentUserId;

  return (
    <div className="space-y-3">
      {skills.map(skill => {
        const count = getCount(skill);
        const endorsed = hasEndorsed(skill);
        const endorsement = getEndorsement(skill);
        const isExpanded = expandedSkill === skill;
        const isEndorsing = endorsing === skill;

        return (
          <div key={skill} className="bg-white/5 border border-white/10 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 gap-3">
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <span className="text-white font-medium text-sm truncate">{skill}</span>
                {count > 0 && (
                  <button
                    onClick={() => setExpandedSkill(isExpanded ? null : skill)}
                    className="flex items-center gap-1.5 text-white/50 hover:text-white/80 transition-colors text-xs flex-shrink-0"
                  >
                    <Users size={12} /> {count} endorsement{count !== 1 ? 's' : ''}
                    {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </button>
                )}
              </div>

              {canEndorse ? (
                <button
                  onClick={() => handleEndorse(skill)}
                  disabled={isEndorsing}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-medium transition-all flex-shrink-0 ${
                    endorsed
                      ? 'bg-blue-400/20 border-blue-400/30 text-blue-300 hover:bg-blue-400/10'
                      : 'bg-white/10 border-white/20 text-white/70 hover:bg-white/20 hover:border-white/30'
                  } disabled:opacity-50`}
                >
                  {isEndorsing
                    ? <div className="w-3 h-3 border border-white/30 border-t-white rounded-full animate-spin" />
                    : <ThumbsUp size={12} className={endorsed ? 'fill-blue-300' : ''} />}
                  {endorsed ? 'Endorsed' : 'Endorse'}
                </button>
              ) : isOwnProfile && count > 0 ? (
                <span className="flex items-center gap-1 text-blue-300 text-xs flex-shrink-0">
                  <ThumbsUp size={12} className="fill-blue-300" /> {count}
                </span>
              ) : !currentUserId ? (
                <Link
                  to="/login"
                  className="text-white/40 hover:text-white/70 text-xs flex-shrink-0 transition-colors"
                >
                  Sign in to endorse
                </Link>
              ) : !isConnected && !isOwnProfile ? (
                <span className="text-white/30 text-xs flex-shrink-0">Connect to endorse</span>
              ) : null}
            </div>

            {/* Endorsers list */}
            {isExpanded && endorsement?.endorsedBy?.length > 0 && (
              <div className="px-4 pb-3 border-t border-white/10 pt-3">
                <p className="text-white/50 text-xs mb-2 font-medium">Endorsed by:</p>
                <div className="flex flex-wrap gap-2">
                  {endorsement.endorsedBy.map((e: any, i: number) => {
                    const endorser = e.user;
                    if (!endorser || !endorser._id) return null;
                    return (
                      <Link
                        key={i}
                        to={`/profile/${endorser._id}`}
                        className="flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full hover:bg-white/20 transition-all"
                      >
                        <div className="w-5 h-5 bg-white/20 rounded-full flex items-center justify-center overflow-hidden flex-shrink-0">
                          {endorser.avatar
                            ? <img src={endorser.avatar} className="w-full h-full object-cover" />
                            : <span className="text-white text-xs font-semibold">{endorser.fullName?.[0]}</span>}
                        </div>
                        <span className="text-white/80 text-xs">{endorser.fullName}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        );
      })}

      {!canEndorse && !isOwnProfile && currentUserId && !isConnected && skills.length > 0 && (
        <p className="text-white/40 text-xs italic">Connect with this person to endorse their skills</p>
      )}
    </div>
  );
}
