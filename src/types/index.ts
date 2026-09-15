// This is a type (struct in c++) for the user profile
export interface UserProfile {
    height: string;
    weight: string;
    skill: 'Beginner' | 'Intermediate' | 'Expert';
    region: string;
  }