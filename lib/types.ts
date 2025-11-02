export interface Contact {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  createdAt: string;
}

export interface Task {
  id: string;
  contactId: string;
  title: string;
  description: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export type SortField = 'name' | 'email' | 'company' | 'createdAt';
export type SortDirection = 'asc' | 'desc';
