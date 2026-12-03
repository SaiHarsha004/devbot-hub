'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getProfile, updateProfile } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import QuestionCard from '@/components/QuestionCard';
import { Award, CheckCircle2, Edit3, HelpCircle, Loader2, MessageSquare, Plus, Save, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';

interface ProfileStats {
    questionsCount: number;
    answersCount: number;
    acceptedCount: number;
    reputation: number;
}

interface QuestionItem {
    _id: string;
    title: string;
    content: string;
    tags: string[];
    voteScore: number;
    answerCount: number;
    views: number;
    createdAt: string;
    status: string;
    author: {
        _id: string;
        username: string;
        avatar?: string;
    };
}

export default function ProfilePage() {
    const router = useRouter();
    const { user, setUser } = useAuthStore();

    const [hydrated, setHydrated] = useState(false);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<ProfileStats>({
        questionsCount: 0,
        answersCount: 0,
        acceptedCount: 0,
        reputation: 0,
    });
    const [questions, setQuestions] = useState<QuestionItem[]>([]);

    const [isEditing, setIsEditing] = useState(false);
    const [username, setUsername] = useState('');
    const [bio, setBio] = useState('');
    const [avatar, setAvatar] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        setHydrated(true);
    }, []);

    useEffect(() => {
        if (hydrated && !user) {
            router.push('/login?from=/profile');
        }
    }, [hydrated, user, router]);

    useEffect(() => {
        if (!hydrated || !user) return;
        setLoading(true);
        getProfile()
            .then((res) => {
                if (res.success && res.data) {
                    const u = res.data.user;
                    setUser(u);
                    setUsername(u.username || '');
                    setBio(u.bio || '');
                    setAvatar(u.avatar || '');
                    setStats(res.data.stats);
                    setQuestions(res.data.questions || []);
                }
            })
            .catch((err) => {
                console.error('Failed to load profile:', err);
                toast.error('Could not load profile data');
            })
            .finally(() => setLoading(false));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [hydrated]);

    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            const res = await updateProfile({ username, bio, avatar });
            if (res.success && res.data) {
                setUser(res.data);
                setIsEditing(false);
                toast.success('Profile updated');
            }
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
            toast.error('Failed to update profile', { description: msg || 'Please check your input.' });
        } finally {
            setSaving(false);
        }
    };

    if (!hydrated || !user || loading) {
        return (
            <div className="mx-auto max-w-5xl py-6 space-y-6 animate-pulse">
                <div className="h-36 rounded-2xl bg-card border border-border" />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-24 rounded-xl bg-card border border-border" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl py-4 space-y-8">
            {/* Profile Header Card */}
            <section className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        {user.avatar ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={user.avatar}
                                alt={`${user.username} avatar`}
                                className="h-16 w-16 rounded-full border border-border object-cover"
                            />
                        ) : (
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/15 text-2xl font-bold text-primary border border-primary/25">
                                {user.username.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div>
                            <h1 className="text-2xl font-bold text-foreground">{user.username}</h1>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                            {user.bio && <p className="text-sm text-foreground mt-1.5">{user.bio}</p>}
                        </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={() => setIsEditing((prev) => !prev)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2 text-sm font-medium text-foreground hover:bg-secondary transition-colors cursor-pointer"
                        >
                            <Edit3 className="h-4 w-4" aria-hidden="true" />
                            <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
                        </button>
                        <Link
                            href="/ask"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                        >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>Ask Question</span>
                        </Link>
                    </div>
                </div>

                {isEditing && (
                    <form onSubmit={handleSaveProfile} className="border-t border-border pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="prof-username" className="block text-xs font-medium text-foreground mb-1">
                                Username
                            </label>
                            <input
                                id="prof-username"
                                type="text"
                                required
                                minLength={3}
                                maxLength={30}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                        </div>
                        <div>
                            <label htmlFor="prof-avatar" className="block text-xs font-medium text-foreground mb-1">
                                Avatar URL (optional)
                            </label>
                            <input
                                id="prof-avatar"
                                type="url"
                                value={avatar}
                                onChange={(e) => setAvatar(e.target.value)}
                                placeholder="https://..."
                                className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label htmlFor="prof-bio" className="block text-xs font-medium text-foreground mb-1">
                                Bio ({bio.length}/200)
                            </label>
                            <textarea
                                id="prof-bio"
                                maxLength={200}
                                rows={2}
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                placeholder="Tell the community what you build..."
                                className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                            />
                        </div>
                        <div className="sm:col-span-2 flex justify-end">
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-50 cursor-pointer"
                            >
                                {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
                                <span>Save Changes</span>
                            </button>
                        </div>
                    </form>
                )}
            </section>

            {/* Stats Row */}
            <section aria-label="Activity summary" className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <Award className="h-4 w-4 text-amber-500" aria-hidden="true" />
                        <span>Reputation</span>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-foreground tabular-nums">{stats.reputation}</p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <HelpCircle className="h-4 w-4 text-primary" aria-hidden="true" />
                        <span>Questions Asked</span>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-foreground tabular-nums">{stats.questionsCount}</p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <MessageSquare className="h-4 w-4 text-cyan-500" aria-hidden="true" />
                        <span>Answers Given</span>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-foreground tabular-nums">{stats.answersCount}</p>
                </div>
                <div className="rounded-xl border border-border bg-card p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500" aria-hidden="true" />
                        <span>Accepted Answers</span>
                    </div>
                    <p className="mt-2 text-2xl font-bold text-foreground tabular-nums">{stats.acceptedCount}</p>
                </div>
            </section>

            {/* User's Questions */}
            <section aria-labelledby="my-questions-heading" className="space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                    <h2 id="my-questions-heading" className="text-xl font-bold text-foreground flex items-center gap-2">
                        <UserIcon className="h-5 w-5 text-primary" aria-hidden="true" />
                        <span>Your Questions</span>
                    </h2>
                    <span className="text-xs text-muted-foreground tabular-nums">{questions.length} shown</span>
                </div>

                {questions.length > 0 ? (
                    <div className="space-y-4">
                        {questions.map((q) => (
                            <QuestionCard key={q._id} question={q} />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center space-y-3">
                        <p className="text-sm font-medium text-foreground">You haven&apos;t asked any questions yet.</p>
                        <Link
                            href="/ask"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition-colors"
                        >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>Ask your first question</span>
                        </Link>
                    </div>
                )}
            </section>
        </div>
    );
}
