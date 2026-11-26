/**
 * 책장 화면의 DOM 렌더링과 사용자 동작을 담당합니다.
 * 제공된 원본 데이터는 categories.js, authors.js, books.js에서 읽습니다.
 */
const categories = categoryRawData
const authors = authorRawData
const books = bookRawData

const fallbackCover = 'stack-of-books.svg'
const bookList = document.querySelector('#book-list-row')
const resultSummary = document.querySelector('#result-summary')
const searchInput = document.querySelector('#search-input')
const searchField = document.querySelector('#search-field')

function findAuthor(authorId) {
  return authors.find((author) => author.id === authorId)?.name ?? '작가 미상'
}

function findCategory(categoryId) {
  return categories.find((category) => category.id === categoryId)?.name ?? '분야 미정'
}

function createBookCard(book) {
  const column = document.createElement('div')
  column.className = 'col-12 col-sm-6 col-md-4 col-lg-3'

  const card = document.createElement('article')
  card.className = 'book-card'

  const coverFrame = document.createElement('div')
  coverFrame.className = 'book-cover-frame'

  const cover = document.createElement('img')
  cover.className = 'book-cover'
  cover.src = book.cover || fallbackCover
  cover.alt = `${book.title} 표지`
  cover.loading = 'lazy'
  cover.addEventListener('error', () => {
    if (cover.src.endsWith(fallbackCover)) return
    cover.src = fallbackCover
  }, { once: true })

  coverFrame.append(cover)

  const details = document.createElement('div')
  details.className = 'book-card-details'

  const category = document.createElement('p')
  category.className = 'book-category'
  category.textContent = findCategory(book.categoryId)

  const title = document.createElement('h3')
  title.className = 'book-title'
  title.textContent = book.title

  const author = document.createElement('p')
  author.className = 'book-author'
  author.textContent = findAuthor(book.authorId)

  const description = document.createElement('p')
  description.className = 'book-description'
  description.textContent = book.description

  details.append(category, title, author, description)
  card.append(coverFrame, details)
  column.append(card)
  return column
}

function renderBooks(list) {
  const fragment = document.createDocumentFragment()
  list.forEach((book) => fragment.append(createBookCard(book)))
  bookList.replaceChildren(fragment)
  resultSummary.textContent = `전체 ${list.length}권의 책을 소개해요.`
}

function searchBooks() {
  const query = searchInput.value.trim()
  if (!query) {
    window.alert('검색어를 입력하세요.')
    searchInput.focus()
    return
  }

  const normalizedQuery = query.toLocaleLowerCase()
  const field = searchField.value
  const results = books.filter((book) => {
    const searchableValues = {
      title: book.title,
      author: findAuthor(book.authorId),
      category: findCategory(book.categoryId),
    }
    const values = field === 'all' ? Object.values(searchableValues) : [searchableValues[field]]
    return values.some((value) => value.toLocaleLowerCase().includes(normalizedQuery))
  })

  renderBooks(results)
  resultSummary.textContent = results.length
    ? `“${query}” 검색 결과 ${results.length}권`
    : `“${query}”에 해당하는 책을 찾지 못했어요.`
}

function resetSearch() {
  searchInput.value = ''
  searchField.value = 'all'
  renderBooks(books)
}

const viewContainers = {
  home: document.querySelector('#home-container'),
  create: document.querySelector('#create-container'),
}
const navigationButtons = {
  home: document.querySelector('#home-nav'),
  create: document.querySelector('#create-nav'),
}

function switchView(view) {
  Object.entries(viewContainers).forEach(([name, container]) => {
    container.classList.toggle('d-none', name !== view)
  })
  Object.entries(navigationButtons).forEach(([name, button]) => {
    const isActive = name === view
    button.classList.toggle('is-active', isActive)
    if (isActive) button.setAttribute('aria-current', 'page')
    else button.removeAttribute('aria-current')
  })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function showCreateErrors(messages) {
  const errorList = document.querySelector('#create-book-errors')
  const fragment = document.createDocumentFragment()
  messages.forEach((message) => {
    const item = document.createElement('li')
    item.textContent = message
    fragment.append(item)
  })
  errorList.replaceChildren(fragment)
}

function getOrCreateEntry(entries, name) {
  const normalizedName = name.toLocaleLowerCase()
  const existing = entries.find((entry) => entry.name.trim().toLocaleLowerCase() === normalizedName)
  if (existing) return existing

  const nextId = entries.reduce((largestId, entry) => Math.max(largestId, entry.id), 0) + 1
  const entry = { id: nextId, name }
  entries.push(entry)
  return entry
}

function addBook(event) {
  event.preventDefault()
  showCreateErrors([])

  const title = document.querySelector('#title-input').value.trim()
  const authorName = document.querySelector('#author-input').value.trim()
  const coverInput = document.querySelector('#img-input').value.trim()
  const description = document.querySelector('#desc-input').value.trim()
  const categoryName = document.querySelector('#category-input').value.trim()
  const errors = []

  if (!title) errors.push('책 제목을 입력해 주세요.')
  if (!authorName) errors.push('작가 이름을 입력해 주세요.')
  if (!description) errors.push('책 소개를 입력해 주세요.')
  if (!categoryName) errors.push('분야를 입력해 주세요.')
  if (errors.length) {
    showCreateErrors(errors)
    return
  }

  const author = getOrCreateEntry(authors, authorName)
  const category = getOrCreateEntry(categories, categoryName)
  const cover = coverInput.startsWith('http') ? coverInput : ''
  books.unshift({
    title,
    description,
    cover,
    authorId: author.id,
    categoryId: category.id,
  })

  document.querySelector('#hero-book-count').textContent = String(books.length)
  document.querySelector('#hero-category-count').textContent = String(categories.length)
  event.currentTarget.reset()
  resetSearch()
  switchView('home')
}

document.querySelector('#hero-book-count').textContent = String(books.length)
document.querySelector('#hero-category-count').textContent = String(categories.length)
document.querySelector('#search-button').addEventListener('click', searchBooks)
searchInput.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') searchBooks()
})
document.querySelector('#reset-search').addEventListener('click', resetSearch)
navigationButtons.home.addEventListener('click', () => switchView('home'))
navigationButtons.create.addEventListener('click', () => switchView('create'))
document.querySelector('#cancel-create').addEventListener('click', () => switchView('home'))
document.querySelector('#create-form').addEventListener('submit', addBook)
renderBooks(books)
