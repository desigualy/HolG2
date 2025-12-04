export interface CareerCategory {
  id: string;
  name: string;
  icon?: string;
  description: string;
  jobCount: number;
  skills: string[];
}

export interface JobListing {
  id: string;
  title: string;
  category: string;
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'internship';
  description: string;
  responsibilities: string[];
  requirements: string[];
  preferred?: string[];
  emotionalTraits: string[];
  resonanceScore?: number;
  postedDate: string;
}

export interface CareerCategory {
  id: string;
  name: string;
  icon?: string;
  description: string;
  jobCount: number;
  skills: string[];
}

export interface JobListing {
  id: string;
  title: string;
  category: string;
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'internship';
  description: string;
  responsibilities: string[];
  requirements: string[];
  preferred?: string[];
  emotionalTraits: string[];
  resonanceScore?: number;
  postedDate: string;
}