const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const app = require('../app')
const User = require('../models/user')

const api = supertest(app)

beforeEach(async () => {
  await User.deleteMany({})
  const passwordHash = await bcrypt.hash('sekret', 10)
  const user = new User({ username: 'root', name: 'Superuser', passwordHash })
  await user.save()
})

describe('creation of a new user', () => {
  test('fails with 400 if username already taken', async () => {
    const newUser = { username: 'root', name: 'Dup User', password: 'password123' }
    const result = await api.post('/api/users').send(newUser).expect(400)
    assert.ok(result.body.error.includes('unique'))
  })

  test('fails with 400 if username is too short', async () => {
    const newUser = { username: 'ab', name: 'Short User', password: 'password123' }
    await api.post('/api/users').send(newUser).expect(400)
  })

  test('fails with 400 if password is too short', async () => {
    const newUser = { username: 'validuser', name: 'Valid User', password: '12' }
    await api.post('/api/users').send(newUser).expect(400)
  })
})

after(async () => {
  await mongoose.connection.close()
})
