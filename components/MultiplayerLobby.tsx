import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Icon } from '../constants';
import { createRoom, joinRoom, listenToRoom, RoomState, updateRoomState } from '../services/roomService';
import { Peer } from 'peerjs';

interface Props {
    onBack: () => void;
    onRoomJoined: (roomId: string, isHost: boolean, peer: Peer, hostMicStream?: MediaStream) => void;
}

const MultiplayerLobby: React.FC<Props> = ({ onBack, onRoomJoined }) => {
    const { user, profile } = useAuth();
    const [joinCode, setJoinCode] = useState('');
    const [status, setStatus] = useState<'idle' | 'creating' | 'joining'>('idle');
    const [error, setError] = useState('');

    const handleCreateRoom = async () => {
        if (!user) return;
        
        let micStream: MediaStream | null = null;
        
        try {
            micStream = await navigator.mediaDevices.getUserMedia({ video: false, audio: true });
        } catch (err) {
            console.error("Media permission error:", err);
            alert("Debes aceptar los permisos de micrófono para iniciar la sala de estudio con chat de voz.");
            return;
        }

        setStatus('creating');
        setError('');
        
        try {
            // 1. Initialize PeerJS for the Host
            const peer = new Peer();
            
            peer.on('open', async (peerId) => {
                try {
                    // 2. Create Room in Firestore
                    const name = profile?.displayName || user.displayName || 'Anfitrión';
                    const code = await createRoom(user.uid, name, peerId);
                    
                    // 3. Return the code so App.tsx can manage the listener
                    onRoomJoined(code, true, peer, micStream!);
                } catch (err: any) {
                    setError('Error de permisos en Base de Datos: ' + err.message);
                    setStatus('idle');
                }
            });
            
            peer.on('error', (err) => {
                setError('Error al conectar servidor de audio (PeerJS). ' + err.message);
                setStatus('idle');
            });
            
        } catch (err: any) {
            setError(err.message || 'Error inicializando PeerJS');
            setStatus('idle');
        }
    };

    const handleJoinRoom = async () => {
        if (!user || !joinCode.trim()) return;
        setStatus('joining');
        setError('');
        
        try {
            const name = profile?.displayName || user.displayName || 'Estudiante';
            const success = await joinRoom(joinCode, user.uid, name);
            if (!success) {
                setError('Sala no encontrada');
                setStatus('idle');
                return;
            }
            
            // 1. Initialize PeerJS for the Student
            const peer = new Peer();
            
            peer.on('open', () => {
                // We will call the host once we get the room state in App.tsx
                onRoomJoined(joinCode, false, peer);
            });
            
            peer.on('error', (err) => {
                setError('Error al conectar audio. ' + err.message);
                setStatus('idle');
            });
            
        } catch (err: any) {
            setError(err.message || 'Error al unirse a la sala (Firebase)');
            setStatus('idle');
        }
    };

    return (
        <div className="flex flex-col h-screen bg-slate-50 max-w-md mx-auto animate-in slide-in-from-bottom duration-500 relative">
            <div className="p-4 bg-white border-b flex items-center justify-between">
                <button onClick={onBack} className="text-slate-400 p-2 hover:bg-slate-50 rounded-full"><Icon name="arrow-left" /></button>
                <h2 className="text-xs font-black text-slate-800 uppercase tracking-[0.2em]">Salas de Estudio</h2>
                <div className="w-10"></div>
            </div>
            
            <div className="flex-1 p-6 flex flex-col items-center justify-center space-y-8">
                <div id="tour-classes-intro" className="text-center space-y-2 mb-4">
                    <div className="w-24 h-24 mx-auto bg-indigo-100 rounded-full flex items-center justify-center mb-4">
                        <Icon name="users" className="text-indigo-500 text-4xl" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-800">Estudio Multijugador</h3>
                    <p className="text-sm font-bold text-slate-400">Conéctate por voz y transmite tu pantalla para guiar a tus estudiantes en tiempo real.</p>
                </div>
                
                {error && (
                    <div className="w-full bg-red-50 text-red-600 p-3 rounded-xl text-xs font-bold text-center border border-red-100">
                        {error}
                    </div>
                )}
                
                <div className="w-full bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
                    <button
                        id="tour-classes-create"
                        onClick={handleCreateRoom}
                        disabled={status !== 'idle'}
                        className="w-full py-4 rounded-2xl bg-indigo-600 text-white font-black text-sm uppercase tracking-widest hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-600/20"
                    >
                        {status === 'creating' ? 'Creando...' : 'Crear Sala (Ser Anfitrión)'}
                    </button>
                    
                    <div className="flex items-center gap-4">
                        <div className="h-px bg-slate-100 flex-1"></div>
                        <span className="text-[10px] font-black text-slate-300 uppercase">Ó Únete</span>
                        <div className="h-px bg-slate-100 flex-1"></div>
                    </div>
                    
                    <div id="tour-classes-join" className="space-y-3">
                        <input 
                            type="text" 
                            placeholder="CÓDIGO DE SALA" 
                            value={joinCode}
                            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                            maxLength={4}
                            className="w-full p-4 text-center text-xl font-black text-slate-700 tracking-[0.5em] bg-slate-50 border-2 border-slate-100 rounded-2xl outline-none focus:border-indigo-400 focus:bg-white transition-all uppercase"
                        />
                        <button 
                            onClick={handleJoinRoom}
                            disabled={status !== 'idle' || joinCode.length < 4}
                            className="w-full py-4 rounded-2xl bg-white border-2 border-slate-200 text-slate-600 font-black text-sm uppercase tracking-widest hover:border-indigo-600 hover:text-indigo-600 transition-all disabled:opacity-50"
                        >
                            {status === 'joining' ? 'Conectando...' : 'Entrar como Estudiante'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MultiplayerLobby;
