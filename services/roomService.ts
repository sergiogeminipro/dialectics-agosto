import { 
    doc, 
    setDoc, 
    getDoc, 
    updateDoc, 
    onSnapshot,
    serverTimestamp
} from 'firebase/firestore';
import { db } from './firebaseConfig';

export interface RoomState {
    id: string;
    hostId: string;
    hostName: string;
    participants: { uid: string, displayName: string }[];
    currentView: 'home' | 'selector' | 'module' | 'global_tutor' | 'user_hub' | 'multiplayer' | string;
    currentModuleId?: string | null;
    subView?: string | null;
    currentWordId?: string;
    currentStoryId?: string;
    stateSync?: Record<string, any>;
    peerId?: string; // Host's PeerJS ID
    status: 'waiting' | 'active';
    createdAt?: any;
    tutorId?: string;
    members?: string[];
    code?: string;
}

export const createRoom = async (hostId: string, hostName: string, hostPeerId: string): Promise<string> => {
    // Generar un código simple de 4 caracteres
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 4; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
    
    const roomRef = doc(db, 'rooms', code);
    await setDoc(roomRef, {
        hostId,
        hostName,
        participants: [],
        currentView: 'home',
        peerId: hostPeerId,
        status: 'waiting',
        createdAt: serverTimestamp(),
        // Campos requeridos por las nuevas reglas de seguridad estrictas:
        tutorId: hostId,
        members: [hostId],
        code: code
    });
    
    return code;
};

export const joinRoom = async (roomId: string, uid: string, displayName: string): Promise<boolean> => {
    const code = roomId.toUpperCase().trim();
    const roomRef = doc(db, 'rooms', code);
    const snap = await getDoc(roomRef);
    if (!snap.exists()) return false;
    
    const data = snap.data();
    const participants = data.participants || [];
    const members = data.members || [];
    
    if (!participants.find((p: any) => p.uid === uid)) {
        participants.push({ uid, displayName });
        if (!members.includes(uid)) members.push(uid);
        
        await updateDoc(roomRef, { 
            participants,
            members 
        });
    }
    return true;
};

export const updateRoomState = async (roomId: string, updates: Partial<RoomState>) => {
    const code = roomId.toUpperCase().trim();
    const roomRef = doc(db, 'rooms', code);
    await updateDoc(roomRef, updates);
};

export const listenToRoom = (roomId: string, callback: (data: RoomState | null) => void) => {
    const code = roomId.toUpperCase().trim();
    const roomRef = doc(db, 'rooms', code);
    return onSnapshot(roomRef, (doc) => {
        if (doc.exists()) {
            callback({ id: doc.id, ...doc.data() } as RoomState);
        } else {
            callback(null);
        }
    });
};
