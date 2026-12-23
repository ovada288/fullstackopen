const { test, expect, beforeEach, describe } = require('@playwright/test')

describe('Blog app', () => {
  beforeEach(async ({ page, request }) => {
    await request.post('http://localhost:3003/api/testing/reset')
    await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Superuser',
        username: 'root',
        password: 'secret',
      },
    })
    await request.post('http://localhost:3003/api/users', {
      data: {
        name: 'Other User',
        username: 'other',
        password: 'secret',
      },
    })
    await page.goto('/')
  })

  test('Login form is shown', async ({ page }) => {
    await expect(page.getByText('Log in to application')).toBeVisible()
    await expect(page.getByTestId('username')).toBeVisible()
    await expect(page.getByTestId('password')).toBeVisible()
  })

  describe('Login', () => {
    test('succeeds with correct credentials', async ({ page }) => {
      await page.getByTestId('username').fill('root')
      await page.getByTestId('password').fill('secret')
      await page.getByRole('button', { name: 'login' }).click()
      await expect(page.getByText('Superuser logged in')).toBeVisible()
    })

    test('fails with wrong credentials', async ({ page }) => {
      await page.getByTestId('username').fill('root')
      await page.getByTestId('password').fill('wrong')
      await page.getByRole('button', { name: 'login' }).click()
      await expect(page.getByText('wrong username or password')).toBeVisible()
    })
  })

  describe('When logged in', () => {
    beforeEach(async ({ page }) => {
      await page.getByTestId('username').fill('root')
      await page.getByTestId('password').fill('secret')
      await page.getByRole('button', { name: 'login' }).click()
      await expect(page.getByText('Superuser logged in')).toBeVisible()
    })

    test('a new blog can be created', async ({ page }) => {
      await page.getByRole('button', { name: 'create new blog' }).click()
      await page.getByTestId('title').fill('Playwright Blog')
      await page.getByTestId('author').fill('Tester')
      await page.getByTestId('url').fill('https://playwright.dev')
      await page.getByRole('button', { name: 'create' }).click()
      await expect(page.locator('.blog').getByText('Playwright Blog Tester')).toBeVisible()
    })

    test('a blog can be liked', async ({ page }) => {
      await page.getByRole('button', { name: 'create new blog' }).click()
      await page.getByTestId('title').fill('Like Me')
      await page.getByTestId('author').fill('Tester')
      await page.getByTestId('url').fill('https://like.dev')
      await page.getByRole('button', { name: 'create' }).click()
      await page.getByRole('button', { name: 'view' }).click()
      await page.getByRole('button', { name: 'like' }).click()
      await expect(page.getByText('likes 1')).toBeVisible()
    })

    test('user who created a blog can delete it', async ({ page }) => {
      await page.getByRole('button', { name: 'create new blog' }).click()
      await page.getByTestId('title').fill('Delete Me')
      await page.getByTestId('author').fill('Tester')
      await page.getByTestId('url').fill('https://delete.dev')
      await page.getByRole('button', { name: 'create' }).click()
      await page.getByRole('button', { name: 'view' }).click()
      page.once('dialog', (dialog) => dialog.accept())
      await page.getByRole('button', { name: 'remove' }).click()
      await expect(page.locator('.blog').getByText('Delete Me')).not.toBeVisible()
    })

    test('only the creator sees the remove button', async ({ page }) => {
      await page.getByRole('button', { name: 'create new blog' }).click()
      await page.getByTestId('title').fill('Secret Blog')
      await page.getByTestId('author').fill('Root')
      await page.getByTestId('url').fill('https://secret.dev')
      await page.getByRole('button', { name: 'create' }).click()
      await expect(page.locator('.blog').getByText('Secret Blog Root')).toBeVisible()

      await page.getByRole('button', { name: 'logout' }).click()
      await page.getByTestId('username').fill('other')
      await page.getByTestId('password').fill('secret')
      await page.getByRole('button', { name: 'login' }).click()
      await expect(page.getByText('Other User logged in')).toBeVisible()

      await page.getByRole('button', { name: 'view' }).click()
      await expect(page.getByRole('button', { name: 'remove' })).not.toBeVisible()
    })

    test('blogs are ordered according to likes with the most likes first', async ({ page }) => {
      await page.getByRole('button', { name: 'create new blog' }).click()
      await page.getByTestId('title').fill('First Blog')
      await page.getByTestId('author').fill('Author A')
      await page.getByTestId('url').fill('https://first.dev')
      await page.getByRole('button', { name: 'create' }).click()
      await expect(page.locator('.blog').getByText('First Blog Author A')).toBeVisible()

      await page.getByRole('button', { name: 'create new blog' }).click()
      await page.getByTestId('title').fill('Second Blog')
      await page.getByTestId('author').fill('Author B')
      await page.getByTestId('url').fill('https://second.dev')
      await page.getByRole('button', { name: 'create' }).click()
      await expect(page.locator('.blog').getByText('Second Blog Author B')).toBeVisible()

      const secondBlog = page.locator('.blog').filter({ hasText: 'Second Blog' })
      await secondBlog.getByRole('button', { name: 'view' }).click()
      await secondBlog.getByRole('button', { name: 'like' }).click()
      await expect(secondBlog.getByText('likes 1')).toBeVisible()

      const blogs = page.locator('.blog')
      await expect(blogs.first()).toContainText('Second Blog')
      await expect(blogs.nth(1)).toContainText('First Blog')
    })
  })
})
