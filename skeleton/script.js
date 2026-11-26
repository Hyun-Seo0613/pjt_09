/**
 * 책장 화면의 DOM 렌더링과 사용자 동작을 담당합니다.
 * 제공된 원본 데이터는 categories.js, authors.js, books.js에서 읽습니다.
 */
const categories = categoryRawData
const authors = authorRawData
const books = bookRawData
const favoriteBooks = new Set()
let currentBooks = books.slice()
let currentPage = 1
let showingWholeLibrary = true
const booksPerPage = 12

const fallbackCover = 'stack-of-books.png'
const bookList = document.querySelector('#book-list-row')
const favoritesList = document.querySelector('#favorites-list-row')
const resultSummary = document.querySelector('#result-summary')
const paginationNav = document.querySelector('#paging-nav')
const paginationList = paginationNav.querySelector('.pagination')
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

  const actions = document.createElement('div')
  actions.className = 'book-card-actions'

  const detailsButton = document.createElement('button')
  detailsButton.className = 'details-button'
  detailsButton.type = 'button'
  detailsButton.textContent = '자세히 보기 ↗'
  detailsButton.addEventListener('click', () => openBookDetails(book))

  const favoriteButton = document.createElement('button')
  const isFavorite = favoriteBooks.has(book)
  favoriteButton.className = `favorite-button${isFavorite ? ' is-saved' : ''}`
  favoriteButton.type = 'button'
  favoriteButton.setAttribute('aria-label', isFavorite ? `${book.title} 즐겨찾기에서 제거` : `${book.title} 즐겨찾기에 추가`)
  favoriteButton.setAttribute('aria-pressed', String(isFavorite))
  favoriteButton.textContent = isFavorite ? '♥ 담았어요' : '♡ 책장에 담기'
  favoriteButton.addEventListener('click', () => toggleFavorite(book))
  actions.append(detailsButton, favoriteButton)

  details.append(category, title, author, description, actions)
  card.append(coverFrame, details)
  column.append(card)
  return column
}

function renderBooks(list, summary = `전체 ${list.length}권의 책을 소개해요.`, isWholeLibrary = false) {
  currentBooks = list
  showingWholeLibrary = isWholeLibrary
  const visibleBooks = isWholeLibrary
    ? list.slice((currentPage - 1) * booksPerPage, currentPage * booksPerPage)
    : list
  const fragment = document.createDocumentFragment()
  visibleBooks.forEach((book) => fragment.append(createBookCard(book)))
  bookList.replaceChildren(fragment)
  resultSummary.textContent = summary
  renderPagination(isWholeLibrary ? list.length : 0)
}

function renderPagination(totalBooks) {
  paginationList.replaceChildren()
  const pageCount = Math.ceil(totalBooks / booksPerPage)
  paginationNav.hidden = pageCount <= 1
  if (pageCount <= 1) return

  const addPageButton = ({ label, page, active = false, disabled = false, accessibleLabel = label }) => {
    const item = document.createElement('li')
    item.className = `page-item${active ? ' active' : ''}${disabled ? ' disabled' : ''}`
    const button = document.createElement('button')
    button.className = 'page-link'
    button.type = 'button'
    button.textContent = label
    button.setAttribute('aria-label', accessibleLabel)
    if (active) button.setAttribute('aria-current', 'page')
    button.disabled = disabled
    button.addEventListener('click', () => {
      currentPage = page
      renderBooks(books, `전체 ${books.length}권의 책을 소개해요.`, true)
      document.querySelector('#library-title').scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
    item.append(button)
    paginationList.append(item)
  }

  addPageButton({ label: '‹', page: currentPage - 1, disabled: currentPage === 1, accessibleLabel: '이전 페이지' })
  for (let page = 1; page <= pageCount; page += 1) {
    addPageButton({ label: String(page), page, active: page === currentPage, accessibleLabel: `${page}페이지` })
  }
  addPageButton({ label: '›', page: currentPage + 1, disabled: currentPage === pageCount, accessibleLabel: '다음 페이지' })
}

function renderFavorites() {
  const favoriteList = Array.from(favoriteBooks)
  const emptyMessage = document.querySelector('#favorites-empty')
  emptyMessage.hidden = favoriteList.length > 0

  const fragment = document.createDocumentFragment()
  favoriteList.forEach((book) => fragment.append(createBookCard(book)))
  favoritesList.replaceChildren(fragment)
}

function openBookDetails(book) {
  const modalCover = document.querySelector('#modal-cover')
  modalCover.alt = `${book.title} 표지`
  modalCover.onerror = () => {
    if (!modalCover.src.endsWith(fallbackCover)) modalCover.src = fallbackCover
  }
  modalCover.src = book.cover || fallbackCover
  document.querySelector('#modal-category').textContent = findCategory(book.categoryId)
  document.querySelector('#modal-title').textContent = book.title
  document.querySelector('#modal-author').textContent = findAuthor(book.authorId)
  document.querySelector('#modal-description').textContent = book.description

  const modal = bootstrap.Modal.getOrCreateInstance(document.querySelector('#book-details-modal'))
  modal.show()
}

function toggleFavorite(book) {
  if (favoriteBooks.has(book)) favoriteBooks.delete(book)
  else favoriteBooks.add(book)

  renderBooks(currentBooks, resultSummary.textContent, showingWholeLibrary)
  renderFavorites()

  if (favoriteBooks.size === 0 && !document.querySelector('#favorites-container').classList.contains('d-none')) {
    switchView('home')
  }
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

  const summary = results.length
    ? `“${query}” 검색 결과 ${results.length}권`
    : `“${query}”에 해당하는 책을 찾지 못했어요.`
  currentPage = 1
  renderBooks(results, summary)
}

function resetSearch() {
  searchInput.value = ''
  searchField.value = 'all'
  currentPage = 1
  renderBooks(books, `전체 ${books.length}권의 책을 소개해요.`, true)
}

const viewContainers = {
  home: document.querySelector('#home-container'),
  favorites: document.querySelector('#favorites-container'),
  create: document.querySelector('#create-container'),
}
const navigationButtons = {
  home: document.querySelector('#home-nav'),
  favorites: document.querySelector('#favorites-nav'),
  create: document.querySelector('#create-nav'),
}

function switchView(view) {
  if (view === 'favorites') renderFavorites()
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
navigationButtons.favorites.addEventListener('click', () => switchView('favorites'))
navigationButtons.create.addEventListener('click', () => switchView('create'))
document.querySelector('#cancel-create').addEventListener('click', () => switchView('home'))
document.querySelector('#create-form').addEventListener('submit', addBook)
renderBooks(books, `전체 ${books.length}권의 책을 소개해요.`, true)
