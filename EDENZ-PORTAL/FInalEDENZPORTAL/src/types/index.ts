export interface ProgramData {
  country: string;
  flag: string;
  universities: {
    name: string;
    programs: string[];
    visaPolicy: string;
    requirements: string;
    workPermit: string;
  }[];
}
