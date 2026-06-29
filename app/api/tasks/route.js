import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import Task from '@/models/Task'
import { getUser } from '@/lib/auth'

// GET — o'z vazifalarini olish (admin — hammanikinini)
export async function GET(req) {
  const user = getUser(req)
  if (!user) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 })

  await connectDB()

  const filter = user.role === 'admin' ? {} : { userId: user.id }
  const tasks = await Task.find(filter).sort({ createdAt: -1 })

  return NextResponse.json(tasks)
}

// POST — yangi vazifa yaratish
export async function POST(req) {
  const user = getUser(req)
  if (!user) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 })

  const { title } = await req.json()
  if (!title?.trim()) {
    return NextResponse.json({ error: "Vazifa nomi bo'sh bo'lmasin" }, { status: 400 })
  }

  await connectDB()

  const task = await Task.create({ title: title.trim(), userId: user.id })
  return NextResponse.json(task, { status: 201 })
}
