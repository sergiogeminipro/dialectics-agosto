import React, { useEffect, useState } from 'react';
import { Icon } from '../constants';
import { getGlobalLeaderboard } from '../services/firestoreService';

interface LeaderboardUser {
   id: string;
   rank: number;
   displayName: string;
   xp: number;
   level: number;
   streak: number;
}

const Leaderboard: React.FC = () => {
   const [users, setUsers] = useState<LeaderboardUser[]>([]);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      const fetchLeaderboard = async () => {
         try {
            const data = await getGlobalLeaderboard(50);
            setUsers(data);
         } catch (error) {
            console.error("Error fetching leaderboard:", error);
         } finally {
            setLoading(false);
         }
      };
      fetchLeaderboard();
   }, []);

   if (loading) {
      return (
         <div className="flex-1 flex flex-col items-center justify-center space-y-4 min-h-[300px]">
            <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Cargando Ranking...</p>
         </div>
      );
   }

   const top3 = users.slice(0, 3);
   const rest = users.slice(3);

   const getRankColor = (rank: number) => {
      if (rank === 1) return 'bg-amber-400 text-amber-900 border-amber-500 shadow-[0_0_20px_rgba(251,191,36,0.6)]';
      if (rank === 2) return 'bg-slate-300 text-slate-700 border-slate-400 shadow-[0_0_15px_rgba(203,213,225,0.6)]';
      if (rank === 3) return 'bg-orange-400 text-orange-900 border-orange-500 shadow-[0_0_15px_rgba(251,146,60,0.6)]';
      return 'bg-white text-slate-500 border-slate-100';
   };

   // Sort Top 3 for visual podium: [2, 1, 3]
   const podium = [];
   if (top3[1]) podium.push(top3[1]);
   if (top3[0]) podium.push(top3[0]);
   if (top3[2]) podium.push(top3[2]);

   return (
      <div className="space-y-8 animate-in fade-in duration-500 pb-10">
         {/* Podio */}
         <div className="flex justify-center items-end gap-3 mt-12 mb-8 h-48 px-4">
            {podium.map((user) => {
               const isFirst = user.rank === 1;
               const heightClass = isFirst ? 'h-32' : user.rank === 2 ? 'h-24' : 'h-20';
               const avatarSize = isFirst ? 'w-20 h-20 -top-12' : 'w-16 h-16 -top-10';
               
               return (
                  <div key={user.id} className="relative flex flex-col items-center w-1/3 max-w-[100px]">
                     {/* Avatar & Crown */}
                     <div className={`absolute ${avatarSize} rounded-full bg-white border-4 p-1 z-10 flex items-center justify-center overflow-hidden shadow-xl ${isFirst ? 'border-amber-400' : user.rank === 2 ? 'border-slate-300' : 'border-orange-400'}`}>
                        <img src="/corgi_assets/cabezas_expresiones/corgi_cabeza_sonrisa_amigable.png" alt="Avatar" className="w-full h-full object-cover rounded-full mix-blend-multiply" />
                        {isFirst && <div className="absolute -top-3 -right-2 text-2xl drop-shadow-md">👑</div>}
                     </div>
                     
                     {/* Podium Block */}
                     <div className={`w-full rounded-t-2xl flex flex-col items-center justify-end pb-3 transition-all ${heightClass} ${getRankColor(user.rank)}`}>
                        <span className="font-black text-2xl opacity-80">{user.rank}</span>
                     </div>
                     <div className="mt-3 text-center w-full">
                        <p className="text-xs font-black text-slate-800 truncate px-1">{user.displayName}</p>
                        <p className="text-[10px] font-bold text-indigo-600 mt-0.5">{user.xp.toLocaleString()} XP</p>
                     </div>
                  </div>
               );
            })}
         </div>

         {/* Lista de Ranking */}
         <div className="bg-white rounded-t-[3rem] shadow-[0_-10px_40px_rgba(0,0,0,0.03)] border-t border-x border-slate-100 p-6 min-h-[400px]">
            <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 px-2">Top Estudiantes Global</h3>
            
            <div className="space-y-3">
               {rest.map((user) => (
                  <div key={user.id} className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100 hover:border-indigo-200 transition-all group">
                     <div className="w-8 text-center font-black text-slate-400 text-lg group-hover:text-indigo-500">
                        {user.rank}
                     </div>
                     <div className="w-10 h-10 bg-white rounded-full border border-slate-200 overflow-hidden shadow-sm shrink-0 p-1">
                        <img src="/corgi_assets/cabezas_expresiones/corgi_cabeza_sonrisa_amigable.png" alt="Avatar" className="w-full h-full object-cover rounded-full mix-blend-multiply" />
                     </div>
                     <div className="flex-1 min-w-0">
                        <p className="font-black text-slate-800 text-sm truncate">{user.displayName}</p>
                        <p className="text-[10px] text-slate-400 font-bold flex items-center gap-2 mt-0.5">
                           <span>Nivel {user.level}</span>
                           <span>•</span>
                           <span className="text-orange-500 flex items-center gap-0.5"><Icon name="fire" /> {user.streak}</span>
                        </p>
                     </div>
                     <div className="text-right shrink-0">
                        <p className="font-black text-indigo-600">{user.xp.toLocaleString()}</p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">XP</p>
                     </div>
                  </div>
               ))}
               
               {rest.length === 0 && (
                  <div className="text-center py-10 opacity-50">
                     <p className="text-sm font-bold text-slate-500">Solo están los del podio por ahora.</p>
                  </div>
               )}
            </div>
         </div>
      </div>
   );
};

export default Leaderboard;
