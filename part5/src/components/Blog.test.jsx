import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, test, expect, vi } from 'vitest'
import Blog from './Blog'

describe('<Blog />', () => {
  const blog = {
    title: 'Testing React components',
    author: 'Dan Abramov',
    url: 'https://example.com',
    likes: 5,
    user: { username: 'root', name: 'Superuser' },
  }

  test('renders title and author, but not url or likes by default', () => {
    render(<Blog blog={blog} handleLike={() => {}} handleDelete={() => {}} />)

    expect(screen.getByText(/Testing React components/)).toBeDefined()
    expect(screen.getByText(/Dan Abramov/)).toBeDefined()
    expect(screen.queryByText('https://example.com')).toBeNull()
    expect(screen.queryByText(/likes 5/)).toBeNull()
  })

  test('renders url and likes when view button is clicked', async () => {
    render(<Blog blog={blog} handleLike={() => {}} handleDelete={() => {}} />)

    const user = userEvent.setup()
    const button = screen.getByText('view')
    await user.click(button)

    expect(screen.getByText('https://example.com')).toBeDefined()
    expect(screen.getByText(/likes 5/)).toBeDefined()
  })

  test('calls handleLike twice when like button is clicked twice', async () => {
    const mockHandler = vi.fn()
    render(<Blog blog={blog} handleLike={mockHandler} handleDelete={() => {}} />)

    const user = userEvent.setup()
    await user.click(screen.getByText('view'))

    const likeButton = screen.getByText('like')
    await user.click(likeButton)
    await user.click(likeButton)

    expect(mockHandler.mock.calls).toHaveLength(2)
  })
})
