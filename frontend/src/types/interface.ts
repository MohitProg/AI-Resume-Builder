export interface PersonalInfo {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  linkedin: string;
  website: string;
  summary: string;
}
export interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  startYear: string;
  endYear: string;
  grade: string;
}
export interface Experience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}
export interface Project {
  id: string;
  name: string;
  description: string;
  link: string;
  tech: string;
}

export interface Skills {
  [category: string]: string[];
}

export interface ResumeData {
  id?: string;
  personal: PersonalInfo;
  prompt?: string;
  education: Education[];
  experience: Experience[];
  skills: Skills;
  projects: Project[];
  customprompt: string;
  template?: string;
  model?: string;
}


export interface ResumeHistoryResponse {
  success: boolean;
  message: string;
  data: ResumeHistory[];
}

export interface ResumeHistory {
  id: string;
  userId: string;
  title: string;
  status: "COMPLETED" | "PENDING" | "FAILED";
  content: string; // JSON string
  prompt?: string;
  resumePdf: string 
  createdAt: string;
  updatedAt: string;
}