import { Contact, Task } from './types';

// In-memory storage
let contacts: Contact[] = [];
let tasks: Task[] = [];
let nextTaskId = 1;

// Generate mock data
const firstNames = [
  'John',
  'Jane',
  'Michael',
  'Sarah',
  'David',
  'Emily',
  'Robert',
  'Jessica',
  'William',
  'Ashley',
  'James',
  'Amanda',
  'Christopher',
  'Melissa',
  'Daniel',
  'Nicole',
  'Matthew',
  'Michelle',
  'Anthony',
  'Kimberly',
  'Mark',
  'Amy',
  'Donald',
  'Angela',
  'Steven',
  'Brenda',
  'Paul',
  'Emma',
  'Andrew',
  'Olivia',
];

const lastNames = [
  'Smith',
  'Johnson',
  'Williams',
  'Brown',
  'Jones',
  'Garcia',
  'Miller',
  'Davis',
  'Rodriguez',
  'Martinez',
  'Hernandez',
  'Lopez',
  'Wilson',
  'Anderson',
  'Thomas',
  'Taylor',
  'Moore',
  'Jackson',
  'Martin',
  'Lee',
  'Thompson',
  'White',
  'Harris',
  'Sanchez',
  'Clark',
  'Ramirez',
  'Lewis',
  'Robinson',
  'Walker',
  'Young',
];

const companies = [
  'TechCorp',
  'InnovateLabs',
  'Digital Solutions',
  'Global Systems',
  'FutureWorks',
  'CloudTech',
  'DataStream',
  'NetSolutions',
  'CodeForge',
  'AppWorks',
  'Software Inc',
  'DevStudio',
  'TechFlow',
  'NextGen',
  'SmartApps',
];

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateEmail(name: string): string {
  const sanitized = name.toLowerCase().replace(/\s+/g, '.');
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'company.com', 'example.org'];
  return `${sanitized}@${randomItem(domains)}`;
}

function generatePhone(): string {
  return `+1-${Math.floor(100 + Math.random() * 900)}-${Math.floor(100 + Math.random() * 900)}-${Math.floor(1000 + Math.random() * 9000)}`;
}

export function generateContacts(count: number): Contact[] {
  console.log(`[DATA] Starting generation of ${count} contacts...`);
  const startTime = Date.now();
  const result: Contact[] = [];
  const usedEmails = new Set<string>();

  for (let i = 0; i < count; i++) {
    // Generate unique name and email by including index to ensure uniqueness
    const firstName = randomItem(firstNames);
    const lastName = randomItem(lastNames);
    const name = `${firstName} ${lastName}`;
    // Include index to ensure email uniqueness without expensive loops
    const emailBase = `${firstName.toLowerCase()}.${lastName.toLowerCase()}`;
    const email = `${emailBase}${i}@${randomItem(['gmail.com', 'yahoo.com', 'outlook.com', 'company.com', 'example.org'])}`;

    // Double check for uniqueness (shouldn't happen with index, but safety check)
    if (usedEmails.has(email)) {
      // If somehow duplicate, add timestamp
      const uniqueEmail = `${emailBase}${i}.${Date.now()}@${randomItem(['gmail.com', 'yahoo.com', 'outlook.com', 'company.com', 'example.org'])}`;
      usedEmails.add(uniqueEmail);
      
      const createdAt = new Date(
        Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000
      ).toISOString();

      result.push({
        id: `contact-${i + 1}`,
        name,
        email: uniqueEmail,
        phone: generatePhone(),
        company: randomItem(companies),
        createdAt,
      });
    } else {
      usedEmails.add(email);

      const createdAt = new Date(
        Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000
      ).toISOString();

      result.push({
        id: `contact-${i + 1}`,
        name,
        email,
        phone: generatePhone(),
        company: randomItem(companies),
        createdAt,
      });
    }

    // Log progress every 1000 contacts
    if ((i + 1) % 1000 === 0) {
      console.log(`[DATA] Generated ${i + 1}/${count} contacts...`);
    }
  }

  const endTime = Date.now();
  console.log(`[DATA] Contact generation completed in ${endTime - startTime}ms`);
  return result;
}

// Initialize data if not already initialized
export function initializeData() {
  if (contacts.length === 0) {
    console.log('[DATA] Initializing contacts data...');
    const initStart = Date.now();
    contacts = generateContacts(10000);
    const initEnd = Date.now();
    console.log(`[DATA] Generated ${contacts.length} contacts successfully in ${initEnd - initStart}ms`);
    // Log first few contacts for verification
    if (contacts.length > 0) {
      console.log('[DATA] Sample contacts:', contacts.slice(0, 3).map(c => ({ id: c.id, name: c.name, email: c.email })));
    }
  } else {
    console.log(`[DATA] Contacts already initialized: ${contacts.length} contacts in memory`);
  }
}

export function getContacts(): Contact[] {
  initializeData();
  console.log(`[DATA] getContacts() called, returning ${contacts.length} contacts`);
  return contacts;
}

export function getContactById(id: string): Contact | undefined {
  initializeData();
  return contacts.find((c) => c.id === id);
}

export function getTasks(): Task[] {
  return tasks;
}

export function getTasksByContactId(contactId: string): Task[] {
  return tasks.filter((t) => t.contactId === contactId);
}

export function getTaskById(id: string): Task | undefined {
  return tasks.find((t) => t.id === id);
}

export function createTask(contactId: string, title: string, description: string): Task {
  const now = new Date().toISOString();
  const task: Task = {
    id: `task-${nextTaskId++}`,
    contactId,
    title,
    description,
    completed: false,
    createdAt: now,
    updatedAt: now,
  };
  tasks.push(task);
  return task;
}

export function updateTask(
  id: string,
  updates: Partial<Pick<Task, 'title' | 'description' | 'completed'>>
): Task | null {
  const task = tasks.find((t) => t.id === id);
  if (!task) return null;

  Object.assign(task, updates, { updatedAt: new Date().toISOString() });
  return task;
}

export function deleteTask(id: string): boolean {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) return false;

  tasks.splice(index, 1);
  return true;
}

// Simulate API delay and potential failures
export async function simulateApiCall<T>(fn: () => T, failureRate = 0.1): Promise<T> {
  // Shorter delay for better UX (50-200ms instead of 100-600ms)
  await new Promise((resolve) => setTimeout(resolve, Math.random() * 150 + 50));

  // Disable failures in development mode for easier testing
  const isDevelopment = process.env.NODE_ENV === 'development';
  const effectiveFailureRate = isDevelopment ? 0 : failureRate;

  if (Math.random() < effectiveFailureRate) {
    throw new Error('API request failed. Please try again.');
  }

  return fn();
}
