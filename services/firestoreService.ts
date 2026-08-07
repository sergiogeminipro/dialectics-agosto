import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    collection,
    getDocs,
    deleteDoc,
    query,
    orderBy,
    limit
} from 'firebase/firestore';
import { db } from './firebaseConfig';
import { UserStats, Word, Story, SRSItem, AppSettings, AIChatMessage, AIListeningExercise, UserSubscription } from '../types';

// ─── User Profile ─────────────────────────────────────────────
export const saveUserProfile = async (uid: string, data: { email: string; displayName?: string }) => {
    await setDoc(doc(db, 'users', uid, 'data', 'profile'), {
        ...data,
        updatedAt: Date.now()
    }, { merge: true });
};

// ─── User Initialization (Root Document) ───────────────────────
export const initializeNewUser = async (uid: string, email: string, displayName?: string) => {
    const userRef = doc(db, 'users', uid);
    const userDoc = await getDoc(userRef);

    // Only create if it doesn't exist
    if (!userDoc.exists()) {
        await setDoc(userRef, {
            uid,
            email,
            displayName: displayName || email.split('@')[0], // Default name if null
            createdAt: Date.now(),
            subscription: {
                tier: 'none',
                status: 'inactive'
            },
            progress: {
                level: 1,
                xp: 0,
                streak: 0,
                wordsLearned: 0
            }
        });
    }
};

// ─── Subscription Management ──────────────────────────────────
export const getUserSubscription = async (uid: string): Promise<UserSubscription | null> => {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
        const data = snap.data();
        const email = (data.email || '').toLowerCase();
        const isAdminEmail = email === 'admin@dialectics-idiomas.com' || email.endsWith('@dialectics-admin.com');
        
        if (data.isAdmin || data.role === 'admin' || isAdminEmail) {
            return {
                tier: 'premium',
                status: 'active'
            };
        }
        return data.subscription as UserSubscription;
    }
    return null;
};

export const updateUserSubscription = async (uid: string, subscription: Partial<UserSubscription>) => {
    await updateDoc(doc(db, 'users', uid), {
        subscription: subscription,
        updatedAt: Date.now()
    });
};

// ─── User Stats ───────────────────────────────────────────────
export const saveUserStats = async (uid: string, stats: UserStats) => {
    // Save full stats in subcollection
    await setDoc(doc(db, 'users', uid, 'data', 'stats'), {
        ...stats,
        updatedAt: Date.now()
    }, { merge: true });

    // Sync vital progress to root doc for leaderboard queries
    await setDoc(doc(db, 'users', uid), {
        progress: {
            level: stats.level,
            xp: stats.xp,
            streak: stats.streak,
            wordsLearned: stats.wordsLearned
        },
        updatedAt: Date.now()
    }, { merge: true });
};

export const getGlobalLeaderboard = async (limitValue: number = 50) => {
    const usersRef = collection(db, 'users');
    const q = query(usersRef, orderBy('progress.xp', 'desc'), limit(limitValue));
    const snap = await getDocs(q);
    return snap.docs.map((doc, index) => {
        const data = doc.data();
        return {
            id: doc.id,
            rank: index + 1,
            displayName: data.displayName || 'Estudiante',
            xp: data.progress?.xp || 0,
            level: data.progress?.level || 1,
            streak: data.progress?.streak || 0
        };
    });
};

export const getUserStats = async (uid: string): Promise<UserStats | null> => {
    const snap = await getDoc(doc(db, 'users', uid, 'data', 'stats'));
    return snap.exists() ? (snap.data() as UserStats) : null;
};

// ─── Global Settings (course name, etc) ───────────────────────
export const saveGlobalSettings = async (uid: string, settings: { course2Name?: string }) => {
    await setDoc(doc(db, 'users', uid, 'data', 'globalSettings'), {
        ...settings,
        updatedAt: Date.now()
    }, { merge: true });
};

export const getGlobalSettings = async (uid: string) => {
    const snap = await getDoc(doc(db, 'users', uid, 'data', 'globalSettings'));
    return snap.exists() ? snap.data() : null;
};

// ─── Custom Modules List ──────────────────────────────────────
interface CustomModule {
    id: string;
    title: string;
    color: string;
    level: string;
}

export const saveCustomModules = async (uid: string, modules: CustomModule[]) => {
    await setDoc(doc(db, 'users', uid, 'data', 'customModules'), {
        modules,
        updatedAt: Date.now()
    });
};

export const getCustomModules = async (uid: string): Promise<CustomModule[] | null> => {
    const snap = await getDoc(doc(db, 'users', uid, 'data', 'customModules'));
    if (snap.exists()) {
        return snap.data().modules as CustomModule[];
    }
    return null;
};

// ─── Module Data (words, stories, srs, settings) ──────────────
export interface ModuleData {
    words: Word[];
    stories: Story[];
    srs: Record<string, SRSItem>;
    settings: AppSettings;
    deletedIds: string[];
}

export const saveModuleData = async (uid: string, moduleId: string, data: Partial<ModuleData>) => {
    await setDoc(doc(db, 'users', uid, 'modules', moduleId), {
        ...data,
        updatedAt: Date.now()
    }, { merge: true });
};

export const getModuleData = async (uid: string, moduleId: string): Promise<Partial<ModuleData> | null> => {
    const snap = await getDoc(doc(db, 'users', uid, 'modules', moduleId));
    return snap.exists() ? (snap.data() as Partial<ModuleData>) : null;
};

// ─── AI Content Persistence ───────────────────────────────────

export const saveAIChatHistory = async (uid: string, lessonId: string, messages: AIChatMessage[]) => {
    await setDoc(doc(db, 'users', uid, 'ai_chats', lessonId), {
        messages,
        updatedAt: Date.now()
    });
};

export const getAIChatHistory = async (uid: string, lessonId: string): Promise<AIChatMessage[] | null> => {
    const snap = await getDoc(doc(db, 'users', uid, 'ai_chats', lessonId));
    return snap.exists() ? (snap.data().messages as AIChatMessage[]) : null;
};

export const saveAIListeningExercise = async (uid: string, exercise: AIListeningExercise) => {
    await setDoc(doc(db, 'users', uid, 'ai_listening', exercise.id), {
        ...exercise,
        updatedAt: Date.now()
    });
};

export const getAIListeningExercises = async (uid: string, moduleId?: string): Promise<AIListeningExercise[]> => {
    const coll = collection(db, 'users', uid, 'ai_listening');
    const snap = await getDocs(coll);
    const results = snap.docs.map(d => d.data() as AIListeningExercise);
    if (moduleId) {
        return results.filter(r => r.moduleId === moduleId);
    }
    return results;
};

export const deleteModuleData = async (uid: string, moduleId: string) => {

    await deleteDoc(doc(db, 'users', uid, 'modules', moduleId));
};

// ─── Migration: localStorage → Firestore ──────────────────────
export const migrateLocalStorageToFirestore = async (uid: string) => {
    try {
        // Check if migration already happened
        const profile = await getDoc(doc(db, 'users', uid, 'data', 'profile'));
        if (profile.exists() && profile.data()?.migrated) {
            return; // Already migrated
        }

        // Stats
        const savedStats = localStorage.getItem('global_user_stats');
        if (savedStats) {
            await saveUserStats(uid, JSON.parse(savedStats));
        }

        // Course name
        const courseName = localStorage.getItem('course2_name');
        if (courseName) {
            await saveGlobalSettings(uid, { course2Name: courseName });
        }

        // Custom modules list
        const savedMods = localStorage.getItem('custom_modules_list');
        if (savedMods) {
            await saveCustomModules(uid, JSON.parse(savedMods));
        }

        // Module data (both base and custom modules)
        const allModuleIds: string[] = ['mod1', 'mod2', 'mod3', 'mod4', 'mod5'];
        if (savedMods) {
            const customMods = JSON.parse(savedMods);
            customMods.forEach((m: CustomModule) => allModuleIds.push(m.id));
        }

        for (const modId of allModuleIds) {
            const moduleData: Partial<ModuleData> = {};

            const words = localStorage.getItem(`words_${modId}`);
            if (words) moduleData.words = JSON.parse(words);

            const stories = localStorage.getItem(`stories_${modId}`);
            if (stories) moduleData.stories = JSON.parse(stories);

            const srs = localStorage.getItem(`srs_${modId}`);
            if (srs) moduleData.srs = JSON.parse(srs);

            const settings = localStorage.getItem(`settings_${modId}`);
            if (settings) moduleData.settings = JSON.parse(settings);

            const deletedIds = localStorage.getItem(`deleted_ids_${modId}`);
            if (deletedIds) moduleData.deletedIds = JSON.parse(deletedIds);

            if (Object.keys(moduleData).length > 0) {
                await saveModuleData(uid, modId, moduleData);
            }
        }

        // Mark as migrated
        await setDoc(doc(db, 'users', uid, 'data', 'profile'), {
            migrated: true,
            migratedAt: Date.now()
        }, { merge: true });

        console.log('✅ Migración exitosa de localStorage → Firestore');
    } catch (error) {
        console.error('Error durante migración:', error);
    }
};

export const addLessonCompleted = async (uid: string | null, xpToAdd: number): Promise<UserStats> => {
    let stats: UserStats = {
        xp: 0,
        level: 1,
        wordsLearned: 0,
        lessonsCompleted: 0,
        streak: 1,
        lastVisit: Date.now(),
        dailyWordsGoal: 10,
        dailyLessonsGoal: 2,
        dailyMinutesGoal: 15,
        history: {}
    };

    const saved = localStorage.getItem('global_user_stats');
    if (saved) {
        try {
            stats = JSON.parse(saved);
        } catch (e) {
            console.warn("Failed to parse global_user_stats", e);
        }
    }

    if (!stats.history) stats.history = {};

    stats.lessonsCompleted = (stats.lessonsCompleted || 0) + 1;
    stats.xp = (stats.xp || 0) + xpToAdd;

    const now = Date.now();
    const todayStr = new Date(now).toISOString().split('T')[0];
    const lastVisitDateStr = stats.lastVisit ? new Date(stats.lastVisit).toISOString().split('T')[0] : '';

    if (lastVisitDateStr !== todayStr) {
        if (lastVisitDateStr) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];
            if (lastVisitDateStr === yesterdayStr) {
                stats.streak = (stats.streak || 0) + 1;
            } else {
                stats.streak = 1;
            }
        } else {
            stats.streak = 1;
        }
        stats.lastVisit = now;
    }

    const oldLevel = stats.level || 1;
    const newLevel = Math.floor(stats.xp / 500) + 1;
    const levelUp = newLevel > oldLevel;
    if (levelUp) {
        stats.level = newLevel;
    }

    if (!stats.history[todayStr]) {
        stats.history[todayStr] = { words: 0, lessons: 0, xp: 0 };
    }
    stats.history[todayStr].lessons = (stats.history[todayStr].lessons || 0) + 1;
    stats.history[todayStr].xp = (stats.history[todayStr].xp || 0) + xpToAdd;

    localStorage.setItem('global_user_stats', JSON.stringify(stats));

    if (uid) {
        try {
            await saveUserStats(uid, stats);
        } catch (e) {
            console.error("Failed to sync stats to Firestore:", e);
        }
    }

    window.dispatchEvent(new CustomEvent('stats-updated', { detail: stats }));

    let celebrationMessage = `¡Excelente trabajo! 🎉 Completaste una lección y ganaste +${xpToAdd} XP. ¡Sigue así, vas por muy buen camino! 🐾`;
    if (levelUp) {
        celebrationMessage = `¡WOOF! 🏆 ¡Felicidades! Has alcanzado el Nivel ${newLevel}. ¡Eres increíble! Sigue cosechando éxitos. 🐾⚡`;
    } else {
        const todayLessons = stats.history[todayStr].lessons;
        if (todayLessons === stats.dailyLessonsGoal) {
            celebrationMessage = `¡META DIARIA ALCANZADA! 🔥 Completaste tus ${stats.dailyLessonsGoal} lecciones de hoy. ¡Tu constancia encendió el fuego de tu racha! 🐾`;
        }
    }

    window.dispatchEvent(new CustomEvent('corgi-celebration', {
        detail: {
            message: celebrationMessage,
            xp: xpToAdd,
            levelUp
        }
    }));

    return stats;
};
