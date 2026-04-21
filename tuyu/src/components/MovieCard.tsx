import { Play, Info, Star, Bookmark } from 'lucide-react';
import { Movie } from '../types';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface MovieCardProps {
  movie: Movie;
  onSelect?: (movie: Movie) => void;
}

export function MovieCard({ movie, onSelect }: MovieCardProps) {
  return (
    <motion.div 
      whileHover={{ y: -4, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className="relative group min-w-[160px] md:min-w-[200px] aspect-[2/3] rounded-lg overflow-hidden shadow-2xl transition-all duration-300 ring-0 ring-[#e50914]/50 hover:ring-2 cursor-pointer bg-[#1e2126] border border-white/5"
      onClick={() => onSelect?.(movie)}
    >
      <img 
        src={movie.posterUrl} 
        alt={movie.title}
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
      
      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
        <div className="flex items-center gap-2 mb-1.5">
          <div className="flex items-center gap-1 text-[#f59e0b] text-[11px] font-bold">
            <Star className="w-3 h-3 fill-current" />
            <span>{movie.ratingAverage}</span>
          </div>
          <span className="text-[10px] font-medium text-[#9ca3af]">
            {movie.year}
          </span>
        </div>
        
        <h3 className="text-[13px] font-bold leading-tight mb-3 line-clamp-2">
          {movie.title}
        </h3>
        
        <div className="flex flex-col gap-2">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              if (movie.videoUrl) window.open(movie.videoUrl, '_blank');
              else alert('No video URL available');
            }}
            className="w-full bg-[#e50914] hover:bg-[#b20710] text-white py-2 rounded-[4px] text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-red-900/40"
          >
            <Play className="w-2.5 h-2.5 fill-current" />
            Watch Online
          </button>
          
          {movie.downloadUrl && (
            <a 
              href={movie.downloadUrl}
              download
              onClick={(e) => e.stopPropagation()}
              className="w-full bg-white/10 hover:bg-white/20 text-white py-2 rounded-[4px] text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1.5 border border-white/5"
            >
              <Info className="w-2.5 h-2.5" />
              Download
            </a>
          )}
        </div>
      </div>

      {/* Static Labels */}
      <div className="absolute top-2 left-2 flex flex-col gap-1.5 z-10">
        <div className="bg-white/10 backdrop-blur-md text-[9px] font-bold px-1.5 py-0.5 rounded-[2px] border border-white/10 uppercase tracking-widest text-[#9ca3af]">
          HD
        </div>
        {movie.isTranslated && (
          <div className="bg-[#f59e0b] text-black px-1.5 py-0.5 rounded-[3px] text-[9px] font-bold uppercase tracking-wider shadow-lg">
            AGASOBANUYE
          </div>
        )}
        {movie.isNew && (
          <div className="bg-[#e50914] text-white px-1.5 py-0.5 rounded-[3px] text-[9px] font-bold uppercase tracking-wider shadow-lg">
            NEW
          </div>
        )}
      </div>
    </motion.div>
  );
}
