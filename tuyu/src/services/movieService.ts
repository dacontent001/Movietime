import { Movie, Genre } from '../types';
import { db } from '../lib/firebase';
import { 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  addDoc, 
  serverTimestamp, 
  updateDoc, 
  doc, 
  deleteDoc,
  Timestamp
} from 'firebase/firestore';

export const GENRES: Genre[] = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Drama', 'Horror', 'Romance', 'Sci-Fi', 'Thriller'
];

const MOVIES_COLLECTION = 'movies';

export const MOCK_MOVIES: Movie[] = [
  {
    id: '1',
    title: 'NTWALI-COMING FROM HOME: Across the Spider-Verse',
    description: 'Miles Morales returns for the next chapter of the Oscar-winning Spider-Verse saga, an epic adventure that will transport Brooklyn\'s full-time, friendly neighborhood Spider-Man across the Multiverse.',
    year: 2023,
    ratingCount: 1250,
    ratingAverage: 4.9,
    genres: ['Animation', 'Action', 'Adventure'],
    posterUrl: 'https://wallpapers.com/images/high/animation-movies-1920-x-1178-wallpaper-qv5l98diz1f1nqey.webp',
    bannerUrl: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?q=80&w=2070&auto=format&fit=crop',
    duration: '2h 20m',
    type: 'movie',
    isTranslated: true,
    isPopular: true,
    isNew: true
  },
  {
    id: '2',
    title: 'Deadpool & Wolverine',
    description: 'A listless Wade Wilson toils in civilian life. His days as the morally flexible mercenary, Deadpool, behind him.',
    year: 2024,
    ratingCount: 5400,
    ratingAverage: 4.8,
    genres: ['Action', 'Comedy', 'Sci-Fi'],
    posterUrl: 'https://wallpapers.com/wallpapers/action-p2ltnz1ekfzpgt74.html',
    bannerUrl: 'https://images.unsplash.com/photo-1533488765986-dfa2a9939acd?q=80&w=2074&auto=format&fit=crop',
    duration: '2h 7m',
    type: 'movie',
    isTranslated: true,
    isPopular: true,
    isNew: true
  },
  {
    id: '3',
    title: 'Oppenheimer',
    description: 'The story of J. Robert Oppenheimer\'s role in the development of the atomic bomb.',
    year: 2023,
    ratingCount: 8900,
    ratingAverage: 4.7,
    genres: ['Drama', 'Thriller'],
    posterUrl: 'https://wallpapers.com/wallpapers/korean-drama-big-boss-dots-eambncmixxy7zucc.html',
    bannerUrl: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=2059&auto=format&fit=crop',
    duration: '3h 0m',
    type: 'movie',
    isTranslated: false,
    isPopular: true,
    isNew: false
  }
];

export const movieService = {
  async getAllMovies(): Promise<Movie[]> {
    const q = query(collection(db, MOVIES_COLLECTION), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ 
      ...doc.data(),
      id: doc.id,
    } as Movie));
  },

  async getNewReleases(): Promise<Movie[]> {
    const q = query(collection(db, MOVIES_COLLECTION), where('isNew', '==', true), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ 
      ...doc.data(),
      id: doc.id,
    } as Movie));
  },

  async getPopular(): Promise<Movie[]> {
    const q = query(collection(db, MOVIES_COLLECTION), where('isPopular', '==', true), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ 
      ...doc.data(),
      id: doc.id,
    } as Movie));
  },

  async getTranslated(): Promise<Movie[]> {
    const q = query(collection(db, MOVIES_COLLECTION), where('isTranslated', '==', true), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ 
      ...doc.data(),
      id: doc.id,
    } as Movie));
  },

  async getUntranslated(): Promise<Movie[]> {
    const q = query(collection(db, MOVIES_COLLECTION), where('isTranslated', '==', false), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ 
      ...doc.data(),
      id: doc.id,
    } as Movie));
  },

  async getByGenre(genre: Genre): Promise<Movie[]> {
    const q = query(collection(db, MOVIES_COLLECTION), where('genres', 'array-contains', genre), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ 
      ...doc.data(),
      id: doc.id,
    } as Movie));
  },

  async searchMovies(text: string): Promise<Movie[]> {
    const movies = await this.getAllMovies();
    return movies.filter(m => 
      m.title.toLowerCase().includes(text.toLowerCase()) || 
      m.originalTitle?.toLowerCase().includes(text.toLowerCase())
    );
  },

  async addMovie(movie: Omit<Movie, 'id'>): Promise<string> {
    const docRef = await addDoc(collection(db, MOVIES_COLLECTION), {
      ...movie,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    return docRef.id;
  },

  async updateMovie(id: string, movie: Partial<Movie>): Promise<void> {
    const docRef = doc(db, MOVIES_COLLECTION, id);
    await updateDoc(docRef, {
      ...movie,
      updatedAt: serverTimestamp()
    });
  },

  async deleteMovie(id: string): Promise<void> {
    const docRef = doc(db, MOVIES_COLLECTION, id);
    await deleteDoc(docRef);
  },

  async seedFromMock(mockMovies: Movie[]): Promise<void> {
    const currentMovies = await this.getAllMovies();
    if (currentMovies.length > 0) return;

    for (const movie of mockMovies) {
      const { id, ...data } = movie;
      await this.addMovie(data);
    }
  }
};

