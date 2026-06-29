import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import User from '@/models/User'
import { signToken } from '@/lib/auth'

export async function POST(req) {
  const { name, email, password } = await req.json()

  if (!name || !email || !password) {
    return NextResponse.json({ error: "Barcha maydonlar to'ldirilishi shart" }, { status: 400 })
  }

  await connectDB()

  const existing = await User.findOne({ email })
  if (existing) {
    return NextResponse.json({ error: "Bu email allaqachon ro'yxatdan o'tgan" }, { status: 400 })
  }

  const hashed = await bcrypt.hash(password, 10)
  const user = await User.create({ name, email, password: hashed })

  const token = signToken({ id: user._id, role: user.role })

  return NextResponse.json(
    { token, user: { id: user._id, name: user.name, email: user.email, role: user.role } },
    { status: 201 }
  )
}
