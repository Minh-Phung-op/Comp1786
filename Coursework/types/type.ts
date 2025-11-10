export type Difficulty = "Easy" | "Medium" | "Hard";
export type TrailType = "Loop" | "Out-and-back" | "Point-to-point";

export interface Hike {
  id?: string;       
  userId: string;    
  name: string;
  location: string;
  date: string;     
  parking: boolean;    
  length: number;     
  difficulty: Difficulty;
  description?: string;
  weather?: string;
  elevation?: number;
  trailType?: TrailType;
  groupSize?: number;
  createdAt?: number;  
}

export interface Observation {
  id?: string;  
  hikeId: string; 
  observation: string;
  time?: string; 
  comments?: string;
  createdAt?: number;
}

export interface UserProfile {
  uid: string; 
  username: string;
  createdAt?: number;
}
