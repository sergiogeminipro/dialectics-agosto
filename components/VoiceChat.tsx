import React, { useEffect, useState, useRef } from 'react';
import { RoomState } from '../services/roomService';
import { Icon } from '../constants';
import { Peer } from 'peerjs';

interface Props {
    room: RoomState;
    isHost: boolean;
    peer: Peer;
    hostMicStream?: MediaStream;
    onLeave: () => void;
}

const VoiceChat: React.FC<Props> = ({ room, isHost, peer, hostMicStream, onLeave }) => {
    const [muted, setMuted] = useState(false);
    const [connected, setConnected] = useState(false);
    const localStreamRef = useRef<MediaStream | null>(null);
    const hasInitializedRef = useRef(false);

    useEffect(() => {
        // Connect to the host if we are a guest
        if (!isHost && room.peerId && !hasInitializedRef.current) {
            hasInitializedRef.current = true;
            navigator.mediaDevices.getUserMedia({ video: false, audio: true })
                .then((micStream) => {
                    localStreamRef.current = micStream;
                    
                    // Call the host with our mic stream
                    const call = peer.call(room.peerId!, micStream);
                    console.log("Calling host (audio)...");
                    
                    call.on('stream', (remoteStream) => {
                        console.log("Received audio stream from host");
                        // Play host audio
                        const audio = new Audio();
                        audio.srcObject = remoteStream;
                        audio.play().catch(e => console.error("Error playing audio:", e));
                    });
                    
                    setConnected(true);
                })
                .catch(err => console.error("Microphone error:", err));
        }
        
        // If we are host, we need to answer incoming calls
        if (isHost && !hasInitializedRef.current) {
            hasInitializedRef.current = true;
            
            let hostStream: MediaStream | null = null;
            const pendingCalls: any[] = [];
            
            // Listen for incoming calls from students IMMEDIATELY so we don't miss them
            peer.on('call', (call) => {
                console.log("Received call from student");
                if (hostStream) {
                    call.answer(hostStream);
                    call.on('stream', (remoteStream) => {
                        const audio = new Audio();
                        audio.srcObject = remoteStream;
                        audio.play().catch(e => console.error("Error playing audio:", e));
                    });
                } else {
                    console.log("Host stream not ready, queueing call");
                    pendingCalls.push(call);
                }
            });

            if (hostMicStream) {
                localStreamRef.current = hostMicStream;
                hostStream = hostMicStream;
                console.log("Host microphone ready, listening for calls...");
                
                // Answer any calls that were queued
                pendingCalls.forEach(call => {
                    call.answer(hostMicStream);
                    call.on('stream', (remoteStream) => {
                        const audio = new Audio();
                        audio.srcObject = remoteStream;
                        audio.play().catch(e => console.error("Error playing audio:", e));
                    });
                });
                
                setConnected(true);
            }
        }

        return () => {
            if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, [isHost, room.peerId, peer, hostMicStream]);

    const toggleMute = () => {
        if (localStreamRef.current) {
            const audioTrack = localStreamRef.current.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                setMuted(!audioTrack.enabled);
            }
        }
    };

    return (
        <div className="fixed top-4 right-4 z-50 animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="bg-slate-900/90 backdrop-blur-md p-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-4">
                
                {/* Room Info */}
                <div className="flex flex-col">
                    <span className="text-[9px] font-black uppercase tracking-widest text-indigo-400">
                        {isHost ? 'Tu Sala' : `Clase de ${room.hostName}`}
                    </span>
                    <span className="text-white font-black tracking-widest">{room.id}</span>
                </div>
                
                <div className="w-px h-8 bg-slate-700"></div>
                
                {/* Voice Controls */}
                <div className="flex items-center gap-2">
                    <button 
                        onClick={toggleMute}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${muted ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}
                    >
                        <Icon name={muted ? "mic-off" : "mic"} className="text-lg" />
                    </button>
                    
                    <button 
                        onClick={() => {
                            if (window.confirm("¿Estás seguro de que deseas salir de la sala de estudio?")) {
                                onLeave();
                            }
                        }}
                        className="w-10 h-10 rounded-xl bg-slate-800 text-slate-300 hover:bg-red-500 hover:text-white transition-all flex items-center justify-center"
                    >
                        <Icon name="x" />
                    </button>
                </div>
            </div>
            
            {/* Participants Indicator */}
            <div className="mt-2 text-right">
                <span className="bg-slate-900/80 backdrop-blur-md px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest text-slate-300">
                    <Icon name="users" className="mr-1" /> {room.participants.length} 
                    {connected ? ' • VOZ ACTIVA' : ' • CONECTANDO...'}
                </span>
            </div>
        </div>
    );
};

export default VoiceChat;
