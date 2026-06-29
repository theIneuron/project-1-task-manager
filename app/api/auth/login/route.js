import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/mongodb'
import User from '@/models/User'
import { signToken } from '@/lib/auth'

export async function POST(req) {
  const { email, password } = await req.json()

  if (!email || !password) {
    return NextResponse.json({ error: "Email va parol kiritilishi shart" }, { status: 400 })
  }

  await connectDB()

  const user = await User.findOne({ email })
  if (!user) {
    return NextResponse.json({ error: "Email yoki parol noto'g'ri" }, { status: 401 })
  }

  const valid = await bcrypt.compare(password, user.password)
  if (!valid) {
    return NextResponse.json({ error: "Email yoki parol noto'g'ri" }, { status: 401 })
  }

  const token = signToken({ id: user._id, role: user.role })

  return NextResponse.json({
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  })
}
