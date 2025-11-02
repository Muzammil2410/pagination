import { NextRequest, NextResponse } from 'next/server';
import { getTasks, getTasksByContactId, createTask, simulateApiCall } from '@/lib/data';
import { Task } from '@/lib/types';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const contactId = searchParams.get('contactId');

    const tasks = await simulateApiCall(() => {
      return contactId ? getTasksByContactId(contactId) : getTasks();
    });

    return NextResponse.json({ tasks });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch tasks' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { contactId, title, description } = body;

    if (!contactId || !title) {
      return NextResponse.json({ error: 'contactId and title are required' }, { status: 400 });
    }

    const task = await simulateApiCall(() => {
      return createTask(contactId, title, description || '');
    });

    return NextResponse.json({ task }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create task' },
      { status: 500 }
    );
  }
}
