import { Genre } from '../types';
import { GENRES } from '../services/movieService';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface GenreFilterProps {
  activeGenre?: Genre;
  onGenreSelect: (genre: Genre | undefined) => void;
}

export function GenreFilter({ activeGenre, onGenreSelect }: GenreFilterProps) {
  return (
    <div className="px-4 md:px-10 py-6 overflow-x-auto no-scrollbar flex items-center gap-3">
      <button
        onClick={() => onGenreSelect(undefined)}
        className={cn(
          "px-5 py-2 rounded-full text-[12px] font-semibold transition-all border",
          !activeGenre ? "bg-[#e50914]/10 border-[#e50914] text-[#e50914]" : "bg-[#121417] border-[#1e2126] text-[#9ca3af] hover:text-white hover:bg-[#1e2126]"
        )}
      >
        All Movies
      </button>
      {GENRES.map((genre) => (
        <button
          key={genre}
          onClick={() => onGenreSelect(genre)}
          className={cn(
            "px-6 py-2 rounded-full text-[12px] font-semibold transition-all border whitespace-nowrap",
            activeGenre === genre ? "bg-[#e50914]/10 border-[#e50914] text-[#e50914]" : "bg-[#121417] border-[#1e2126] text-[#9ca3af] hover:text-white hover:bg-[#1e2126]"
          )}
        >
          {genre}
        </button>
      ))}
    </div>
  );
}
