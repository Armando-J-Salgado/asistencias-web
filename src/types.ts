export type Persona = 'ADMIN' | 'STUDENT' | 'ASSISTANT';

export type Me = {
  userId: string;
  email: string;
  name: string;
  lastname: string;
  isActive: boolean;
  isAdmin: boolean;
  personas: Persona[];
  student: null | {
    studentId: string;
    idCard: string;
    imageUrl: string | null;
    sectionId: string | null;
    groupId: string | null;
  };
  assistant: null | {
    assistantId: string;
    role: string;
  };
};

export type SectionCard = {
  id: string;
  sectionNumber: number;
  _countGroups: number;
  _countStudents: number;
};

export type AttendanceRow = {
  id: string;
  assistantshipId: string;
  studentId: string;
  hasAttended: boolean;
  assistantship: {
    id: string;
    date: string;
    startTime: string;
    endTime: string;
  };
};
