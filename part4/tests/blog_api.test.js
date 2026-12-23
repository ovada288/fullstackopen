const { test, after, beforeEach, describe } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const bcrypt = require('bcrypt')
const app = require('../app')
const Blog = require('../models/blog')
const User = require('../models/user')

const api = supertest(app)

const initialBlogs = [
  { title: 'First blog', author: 'Author 1', url: 'https://first.com', likes: 5 },
  { title: 'Second blog', author: 'Author 2', url: 'https://second.com', likes: 10 },
]

let token

beforeEach(async () => {
  await Blog.deleteMany({})
  await User.deleteMany({})

  const passwordHash = await bcrypt.hash('secret', 10)
  const user = new User({ username: 'root', name: 'Superuser', passwordHash })
  await user.save()

  const loginRes = await api
    .post('/api/login')
    .send({ username: 'root', password: 'secret' })
  token = loginRes.body.token

  const blogObjects = initialBlogs.map((b) => new Blog({ ...b, user: user._id }))
  await Blog.insertMany(blogObjects)
})

test('blogs are returned as json', async () => {
  const response = await api
    .get('/api/blogs')
    .expect(200)
    .expect('Content-Type', /application\/json/)
  assert.strictEqual(response.body.length, initialBlogs.length)
})

test('unique identifier property of blog posts is named id', async () => {
  const response = await api.get('/api/blogs')
  assert.ok(response.body[0].id)
  assert.strictEqual(response.body[0]._id, undefined)
})

describe('addition of a new blog', () => {
  test('succeeds with valid data and token', async () => {
    const newBlog = { title: 'New Blog', author: 'Tester', url: 'https://new.com', likes: 3 }
    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)
      .expect('Content-Type', /application\/json/)

    const response = await api.get('/api/blogs')
    assert.strictEqual(response.body.length, initialBlogs.length + 1)
  })

  test('defaults likes to 0 if missing', async () => {
    const newBlog = { title: 'No Likes Blog', author: 'Tester', url: 'https://nolikes.com' }
    const response = await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(201)

    assert.strictEqual(response.body.likes, 0)
  })

  test('fails with 400 if title is missing', async () => {
    const newBlog = { author: 'Tester', url: 'https://notitle.com' }
    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)
  })

  test('fails with 400 if url is missing', async () => {
    const newBlog = { title: 'No URL Blog', author: 'Tester' }
    await api
      .post('/api/blogs')
      .set('Authorization', `Bearer ${token}`)
      .send(newBlog)
      .expect(400)
  })

  test('fails with 401 if token is not provided', async () => {
    const newBlog = { title: 'No Token Blog', author: 'Tester', url: 'https://no.com' }
    await api.post('/api/blogs').send(newBlog).expect(401)
  })
})

describe('deletion of a blog', () => {
  test('succeeds with status 204 if deleted by creator', async () => {
    const blogsAtStart = (await api.get('/api/blogs')).body
    const blogToDelete = blogsAtStart[0]

    await api
      .delete(`/api/blogs/${blogToDelete.id}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(204)

    const blogsAtEnd = (await api.get('/api/blogs')).body
    assert.strictEqual(blogsAtEnd.length, initialBlogs.length - 1)
  })
})

describe('updating a blog', () => {
  test('succeeds in updating likes', async () => {
    const blogsAtStart = (await api.get('/api/blogs')).body
    const blogToUpdate = blogsAtStart[0]

    const updatedData = { ...blogToUpdate, likes: blogToUpdate.likes + 1, user: blogToUpdate.user.id }
    const response = await api
      .put(`/api/blogs/${blogToUpdate.id}`)
      .send(updatedData)
      .expect(200)

    assert.strictEqual(response.body.likes, blogToUpdate.likes + 1)
  })
})

after(async () => {
  await mongoose.connection.close()
})
