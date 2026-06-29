import jwt from 'jsonwebtoken'

const SECRET = process.env.JWT_SECRET

export function signToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' })
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET)
  } catch {
    return null
  }
}

// Request header'dan token olib, user ma'lumotlarini qaytaradi
export function getUser(req) {
  const header = req.headers.get('authorization') || ''
  const token = header.replace('Bearer ', '')
  if (!token) return null
  return verifyToken(token)
}
