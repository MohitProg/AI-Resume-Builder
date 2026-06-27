 export interface PersonalInfo {
  fullName: string; email: string; phone: string; address: string;
  linkedin: string; website: string; summary: string;
}
export interface Education {
  id: string; school: string; degree: string; field: string;
  startYear: string; endYear: string; grade: string;
}
export interface Experience {
  id: string; company: string; role: string;
  startDate: string; endDate: string; current: boolean; description: string;
}
export interface Project {
  id: string; name: string; description: string; link: string; tech: string;
}