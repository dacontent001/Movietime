import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Movie } from '../types';
import { MovieCard } from './MovieCard';
import { useRef, useState } from 'react';
import { cn } from '../lib/utils';
import { motion, useMotionValue, useTransform } from 'motion/react';

interface MovieRowProps {
  title: string;
  movies: Movie[];
  className?: string;
}

export function MovieRow({ title, movies, className }: MovieRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth / 2 : scrollLeft + clientWidth / 2;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setShowLeft(scrollLeft > 20);
      setShowRight(scrollLeft < scrollWidth - clientWidth - 20);
    }
  };

  return (
    <div className={cn("relative mb-14", className)}>
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        viewport={{ once: true }}
        className="flex items-center justify-between px-4 md:px-10 mb-5"
      >
        <div className="flex items-center gap-3">
          <h2 className="text-[18px] md:text-[20px] font-bold tracking-tight uppercase">{title}</h2>
          <div className="h-0.5 w-12 bg-[#e50914] mt-1 opacity-50" />
        </div>
        <div className="flex items-center gap-3">
          <a href="#" className="hidden sm:block text-[12px] font-bold text-[#e50914] uppercase hover:underline">View All</a>
          <div className="flex items-center gap-2">
            {showLeft && (
              <button 
                onClick={() => scroll('left')}
                className="p-1.5 bg-[#121417] hover:bg-[#1e2126] border border-white/5 rounded-md transition-all"
              >
                <ChevronLeft className="w-5 h-5 text-[#9ca3af]" />
              </button>
            )}
            {showRight && (
              <button 
                onClick={() => scroll('right')}
                className="p-1.5 bg-[#121417] hover:bg-[#1e2126] border border-white/5 rounded-md transition-all"
              >
                <ChevronRight className="w-5 h-5 text-[#9ca3af]" />
              </button>
            )}
          </div>
        </div>
      </motion.div>

      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex gap-4 md:gap-5 overflow-x-auto pb-4 px-4 md:px-10 no-scrollbar movie-row-scroll scroll-smooth"
      >
        {movies.map((movie, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: i * 0.05 }}
            viewport={{ once: true }}
          >
            <MovieCard movie={movie} />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
