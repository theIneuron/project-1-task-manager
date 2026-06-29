import { NextResponse } from 'next/server'
import { connectDB } from '@/lib/mongodb'
import Task from '@/models/Task'
import { getUser } from '@/lib/auth'

// PATCH — done/undone toggle yoki title tahrirlash
export async function PATCH(req, { params }) {
  const user = getUser(req)
  if (!user) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 })

  await connectDB()

  const task = await Task.findById(params.id)
  if (!task) return NextResponse.json({ error: 'Topilmadi' }, { status: 404 })

  // Faqat o'z vazifasini o'zgartira oladi (admin istalganini)
  if (user.role !== 'admin' && task.userId.toString() !== user.id) {
    return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 })
  }

  const body = await req.json()
  if (body.title !== undefined) task.title = body.title
  if (body.done  !== undefined) task.done  = body.done
  await task.save()

  return NextResponse.json(task)
}

// DELETE — vazifani o'chirish
export async function DELETE(req, { params }) {
  const user = getUser(req)
  if (!user) return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 401 })

  await connectDB()

  const task = await Task.findById(params.id)
  if (!task) return NextResponse.json({ error: 'Topilmadi' }, { status: 404 })

  if (user.role !== 'admin' && task.userId.toString() !== user.id) {
    return NextResponse.json({ error: "Ruxsat yo'q" }, { status: 403 })
  }

  await task.deleteOne()
  return NextResponse.json({ message: "O'chirildi" })
}
