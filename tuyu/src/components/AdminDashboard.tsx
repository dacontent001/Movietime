import React, { useState, useEffect, useRef } from 'react';
import { movieService, GENRES, MOCK_MOVIES } from '../services/movieService';
import { Movie, Genre } from '../types';
import { Plus, Trash2, Edit2, X, Check, Film, Calendar, Tag, Image as ImageIcon, Layout, Globe, Search, Database, Upload, Loader2, Video } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { storage } from '../lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

export function AdminDashboard() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isSeeding, setIsSeeding] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{ [key: string]: boolean }>({});
  
  const thumbnailInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<Movie>>({
    title: '',
    description: '',
    year: new Date().getFullYear(),
    genres: [],
    posterUrl: '',
    bannerUrl: '',
    videoUrl: '',
    downloadUrl: '',
    type: 'movie',
    isTranslated: true,
    isPopular: false,
    isNew: true,
    ratingAverage: 4.5,
    ratingCount: 0,
    duration: '2h 00m'
  });

  const handleFileUpload = async (file: File, type: 'thumbnail' | 'video') => {
    const field = type === 'thumbnail' ? 'posterUrl' : 'videoUrl';
    setUploadProgress(prev => ({ ...prev, [type]: true }));
    
    try {
      const storageRef = ref(storage, `movies/${Date.now()}_${file.name}`);
      const snapshot = await uploadBytes(storageRef, file);
      const url = await getDownloadURL(snapshot.ref);
      
      setFormData(prev => ({ 
        ...prev, 
        [field]: url,
        ...(type === 'thumbnail' ? { bannerUrl: url } : { downloadUrl: url })
      }));
    } catch (error) {
      console.error(`Error uploading ${type}:`, error);
      alert(`Failed to upload ${type}.`);
    } finally {
      setUploadProgress(prev => ({ ...prev, [type]: false }));
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const fetchMovies = async () => {
    setLoading(true);
    try {
      const data = await movieService.getAllMovies();
      setMovies(data);
    } catch (error) {
      console.error('Error fetching movies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSeed = async () => {
    if (movies.length > 0 && !window.confirm('You already have movies. Seed anyway? (Might create duplicates)')) return;
    
    setIsSeeding(true);
    try {
      await movieService.seedFromMock(MOCK_MOVIES);
      await fetchMovies();
      alert('Mock movies seeded successfully!');
    } catch (error) {
      console.error('Error seeding movies:', error);
      alert('Failed to seed movies.');
    } finally {
      setIsSeeding(false);
    }
  };

  const handleAddMovie = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await movieService.addMovie(formData as Omit<Movie, 'id'>);
      setIsAdding(false);
      fetchMovies();
      // Reset form
      setFormData({
        title: '',
        description: '',
        year: new Date().getFullYear(),
        genres: [],
        posterUrl: '',
        bannerUrl: '',
        type: 'movie',
        isTranslated: true,
        isPopular: false,
        isNew: true,
        ratingAverage: 4.5,
        ratingCount: 0,
        duration: '2h 00m'
      });
    } catch (error) {
      console.error('Error adding movie:', error);
      alert('Failed to add movie. Check console for details.');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this movie?')) {
      try {
        await movieService.deleteMovie(id);
        fetchMovies();
      } catch (error) {
        console.error('Error deleting movie:', error);
      }
    }
  };

  const toggleGenre = (genre: Genre) => {
    setFormData(prev => {
      const genres = prev.genres || [];
      if (genres.includes(genre)) {
        return { ...prev, genres: genres.filter(g => g !== genre) };
      }
      return { ...prev, genres: [...genres, genre] };
    });
  };

  const filteredMovies = movies.filter(m => 
    m.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto min-h-screen bg-[#08090a] text-white">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight mb-2 uppercase text-[#e50914]">Admin Dashboard</h1>
          <p className="text-[#9ca3af] font-medium">Manage your cinematic collection</p>
        </div>
        
        <div className="flex flex-wrap gap-4">
          <button 
            disabled={isSeeding}
            onClick={handleSeed}
            className="flex items-center gap-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white px-6 py-3 rounded-lg font-bold transition-all disabled:opacity-50"
          >
            <Database className={cn("w-5 h-5", isSeeding && "animate-pulse text-[#e50914]")} />
            {isSeeding ? 'Seeding...' : 'Seed Data'}
          </button>
          <button 
            onClick={() => setIsAdding(true)}
            className="flex items-center gap-2 bg-[#e50914] hover:bg-[#b20710] text-white px-6 py-3 rounded-lg font-bold transition-all shadow-lg shadow-red-900/20"
          >
            <Plus className="w-5 h-5" />
            Add New Movie
          </button>
        </div>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#9ca3af]" />
        <input 
          type="text" 
          placeholder="Search movies by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[#121417] border border-white/5 rounded-xl pl-12 pr-4 py-3 text-[#9ca3af] focus:outline-none focus:ring-1 ring-[#e50914]/50 transition-all font-medium"
        />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#e50914]"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredMovies.map((movie) => (
              <motion.div 
                key={movie.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-[#121417] border border-white/5 rounded-xl overflow-hidden flex flex-col group"
              >
                <div className="relative aspect-video">
                  <img 
                    src={movie.bannerUrl || movie.posterUrl} 
                    alt={movie.title} 
                    className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121417] to-transparent" />
                  <div className="absolute top-4 right-4 flex gap-2">
                    <button 
                      onClick={() => handleDelete(movie.id)}
                      className="p-2 bg-black/50 hover:bg-red-600 rounded-lg transition-colors text-white"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="absolute bottom-4 left-4">
                    <span className={cn(
                      "px-2 py-0.5 rounded text-[10px] font-bold uppercase",
                      movie.isTranslated ? "bg-[#f59e0b] text-black" : "bg-white/10 text-white"
                    )}>
                      {movie.isTranslated ? 'Translated' : 'Original'}
                    </span>
                  </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-lg line-clamp-1">{movie.title}</h3>
                    <span className="text-[#9ca3af] text-sm font-bold">{movie.year}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {movie.genres.map(g => (
                      <span key={g} className="text-[10px] bg-white/5 px-2 py-0.5 rounded uppercase font-bold text-[#9ca3af]">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Add Movie Modal */}
      <AnimatePresence>
        {isAdding && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAdding(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-[#121417] border border-white/10 rounded-2xl overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-[#1e2126]">
                <h2 className="text-xl font-bold uppercase tracking-tight flex items-center gap-2">
                  <Plus className="w-5 h-5 text-[#e50914]" />
                  Add New Movie
                </h2>
                <button onClick={() => setIsAdding(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <form onSubmit={handleAddMovie} className="p-6 overflow-y-auto custom-scrollbar flex flex-col gap-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Basic Info */}
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold uppercase text-[#9ca3af] flex items-center gap-2">
                        <Film className="w-3 h-3" /> Title
                      </label>
                      <input 
                        required
                        type="text" 
                        value={formData.title}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                        className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#e50914] transition-all"
                        placeholder="Enter movie title"
                      />
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold uppercase text-[#9ca3af] flex items-center gap-2">
                        <Calendar className="w-3 h-3" /> Year of Release
                      </label>
                      <input 
                        required
                        type="number" 
                        value={formData.year}
                        onChange={e => setFormData({ ...formData, year: parseInt(e.target.value) })}
                        className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#e50914] transition-all"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold uppercase text-[#9ca3af] flex items-center gap-2">
                        <Layout className="w-3 h-3" /> Type
                      </label>
                      <select 
                        value={formData.type}
                        onChange={e => setFormData({ ...formData, type: e.target.value as 'movie' | 'series' })}
                        className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#e50914] transition-all"
                      >
                        <option value="movie">Movie</option>
                        <option value="series">Series</option>
                      </select>
                    </div>
                  </div>

                  {/* Visuals */}
                  <div className="flex flex-col gap-4">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold uppercase text-[#9ca3af] flex items-center justify-between">
                        <span className="flex items-center gap-2"><ImageIcon className="w-3 h-3" /> Thumbnail</span>
                        <input 
                          type="file" 
                          ref={thumbnailInputRef} 
                          className="hidden" 
                          accept="image/*"
                          onChange={e => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'thumbnail')}
                        />
                        <button 
                          type="button" 
                          disabled={uploadProgress.thumbnail}
                          onClick={() => thumbnailInputRef.current?.click()}
                          className="text-[10px] bg-[#e50914] px-2 py-0.5 rounded text-white hover:bg-[#b20710] disabled:bg-gray-600 flex items-center gap-1"
                        >
                          {uploadProgress.thumbnail ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Upload className="w-2.5 h-2.5" />}
                          Upload
                        </button>
                      </label>
                      <input 
                        required
                        type="url" 
                        value={formData.posterUrl}
                        onChange={e => setFormData({ ...formData, posterUrl: e.target.value })}
                        className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#e50914] transition-all"
                        placeholder="Image URL or upload above"
                      />
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold uppercase text-[#9ca3af] flex items-center justify-between">
                        <span className="flex items-center gap-2"><Video className="w-3 h-3" /> Video Content</span>
                        <input 
                          type="file" 
                          ref={videoInputRef} 
                          className="hidden" 
                          accept="video/*"
                          onChange={e => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'video')}
                        />
                        <button 
                          type="button" 
                          disabled={uploadProgress.video}
                          onClick={() => videoInputRef.current?.click()}
                          className="text-[10px] bg-[#e50914] px-2 py-0.5 rounded text-white hover:bg-[#b20710] disabled:bg-gray-600 flex items-center gap-1"
                        >
                          {uploadProgress.video ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Upload className="w-2.5 h-2.5" />}
                          Upload
                        </button>
                      </label>
                      <input 
                        required
                        type="url" 
                        value={formData.videoUrl}
                        onChange={e => setFormData({ ...formData, videoUrl: e.target.value })}
                        className="bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 focus:outline-none focus:border-[#e50914] transition-all"
                        placeholder="Video URL or upload above"
                      />
                    </div>

                    <div className="flex items-center gap-6 mt-4">
                       <label className="flex items-center gap-2 cursor-pointer group">
                          <input 
                            type="checkbox"
                            checked={formData.isTranslated}
                            onChange={e => setFormData({ ...formData, isTranslated: e.target.checked })}
                            className="w-4 h-4 rounded border-white/10 bg-white/5 text-[#e50914] focus:ring-[#e50914]"
                          />
                          <span className="text-xs font-bold uppercase text-[#9ca3af] group-hover:text-white transition-colors flex items-center gap-1">
                            <Globe className="w-3 h-3" /> Translated
                          </span>
                       </label>

                       <label className="flex items-center gap-2 cursor-pointer group">
                          <input 
                            type="checkbox"
                            checked={formData.isNew}
                            onChange={e => setFormData({ ...formData, isNew: e.target.checked })}
                            className="w-4 h-4 rounded border-white/10 bg-white/5 text-[#e50914] focus:ring-[#e50914]"
                          />
                          <span className="text-xs font-bold uppercase text-[#9ca3af] group-hover:text-white transition-colors flex items-center gap-1">
                            New Release
                          </span>
                       </label>
                    </div>
                  </div>
                </div>

                {/* Genres */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase text-[#9ca3af] flex items-center gap-2">
                    <Tag className="w-3 h-3" /> Genres / Allocation
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {GENRES.map(genre => (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => toggleGenre(genre)}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase border transition-all",
                          formData.genres?.includes(genre) 
                            ? "bg-[#e50914] border-[#e50914] text-white" 
                            : "bg-white/5 border-white/10 text-[#9ca3af] hover:border-white/20"
                        )}
                      >
                        {genre}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold uppercase text-[#9ca3af]">Description</label>
                  <textarea 
                    required
                    value={formData.description}
                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    className="bg-white/5 border border-white/10 rounded-lg px-4 py-3 focus:outline-none focus:border-[#e50914] transition-all resize-none text-sm"
                    placeholder="Enter movie synopsis..."
                  />
                </div>

                <div className="flex gap-4 mt-2">
                  <button 
                    type="submit"
                    disabled={Object.values(uploadProgress).some(Boolean)}
                    className="flex-1 bg-[#e50914] hover:bg-[#b20710] text-white py-4 rounded-xl font-bold uppercase tracking-widest transition-all shadow-xl shadow-red-900/20 flex items-center justify-center gap-2 disabled:bg-[#1e2126] disabled:text-[#9ca3af]"
                  >
                    {Object.values(uploadProgress).some(Boolean) ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Uploading Content...
                      </>
                    ) : (
                      <>
                        <Check className="w-5 h-5" />
                        Publish Movie
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
