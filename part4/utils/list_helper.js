const dummy = () => 1

const totalLikes = (blogs) =>
  blogs.reduce((sum, blog) => sum + (blog.likes || 0), 0)

const favoriteBlog = (blogs) => {
  if (blogs.length === 0) return null
  return blogs.reduce((fav, current) =>
    current.likes > fav.likes ? current : fav
  )
}

const mostBlogs = (blogs) => {
  if (blogs.length === 0) return null
  const counts = {}
  for (const blog of blogs) {
    counts[blog.author] = (counts[blog.author] || 0) + 1
  }
  let maxAuthor = null
  let maxCount = 0
  for (const [author, count] of Object.entries(counts)) {
    if (count > maxCount) {
      maxAuthor = author
      maxCount = count
    }
  }
  return { author: maxAuthor, blogs: maxCount }
}

const mostLikes = (blogs) => {
  if (blogs.length === 0) return null
  const likesByAuthor = {}
  for (const blog of blogs) {
    likesByAuthor[blog.author] = (likesByAuthor[blog.author] || 0) + (blog.likes || 0)
  }
  let maxAuthor = null
  let maxLikes = -1
  for (const [author, likes] of Object.entries(likesByAuthor)) {
    if (likes > maxLikes) {
      maxAuthor = author
      maxLikes = likes
    }
  }
  return { author: maxAuthor, likes: maxLikes }
}

module.exports = { dummy, totalLikes, favoriteBlog, mostBlogs, mostLikes }
