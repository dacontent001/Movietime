export type Genre = 
  | 'Action' 
  | 'Comedy' 
  | 'Drama' 
  | 'Sci-Fi' 
  | 'Horror' 
  | 'Romance' 
  | 'Adventure' 
  | 'Animation'
  | 'Thriller';

export interface Movie {
  id: string;
  title: string;
  originalTitle?: string;
  description: string;
  year: number;
  ratingCount: number;
  ratingAverage: number;
  genres: Genre[];
  posterUrl: string;
  bannerUrl: string;
  videoUrl?: string; // For online watching
  downloadUrl?: string; // For offline viewing
  trailerUrl?: string;
  duration: string;
  type: 'movie' | 'series';
  isTranslated?: boolean; // For Oshakur/Agasobanuye vibe
  isPopular?: boolean;
  isNew?: boolean;
}

export interface MovieFilter {
  genre?: Genre;
  search?: string;
  type?: 'movie' | 'series';
}
