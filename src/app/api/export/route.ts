import { NextResponse } from 'next/server'
import { db as prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  try {
    // In a real app, we'd get the user ID from the session.
    // For this prototype, we'll fetch everything to simulate a full export.
    const [
      users,
      workspaces,
      tasks,
      goals,
      habits,
      habitLogs,
      journalEntries,
      notes,
      reminders,
      knowledgeItems,
      calendarEvents,
      conversations,
      messages
    ] = await Promise.all([
      prisma.user.findMany(),
      prisma.workspace.findMany(),
      prisma.task.findMany(),
      prisma.goal.findMany(),
      prisma.habit.findMany(),
      prisma.habitLog.findMany(),
      prisma.journalEntry.findMany(),
      prisma.note.findMany(),
      prisma.reminder.findMany(),
      prisma.knowledgeItem.findMany(),
      prisma.calendarEvent.findMany(),
      prisma.conversation.findMany(),
      prisma.message.findMany(),
    ])

    const exportData = {
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      data: {
        users, workspaces, tasks, goals, habits, habitLogs, journalEntries,
        notes, reminders, knowledgeItems, calendarEvents, conversations, messages
      }
    }

    return new NextResponse(JSON.stringify(exportData, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Content-Disposition': `attachment; filename="lifequest-export-${new Date().toISOString().split('T')[0]}.json"`
      }
    })
  } catch (error) {
    console.error('Export error:', error)
    return NextResponse.json({ error: 'Failed to export data' }, { status: 500 })
  }
}
