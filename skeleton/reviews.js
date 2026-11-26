/** 도서별 독자 감상과 별점을 같은 서버의 JSON 저장소에 기록합니다. */
function makeReviewElement(tagName, className = '', text = '') {
  const element = document.createElement(tagName)
  if (className) element.className = className
  if (text) element.textContent = text
  return element
}

function getBookKey(book) {
  return JSON.stringify([book.title, book.authorId])
}

function renderReviewList(reviews) {
  const list = document.querySelector('#review-list')
  const empty = document.querySelector('#reviews-empty')
  const average = document.querySelector('#review-average')
  empty.hidden = reviews.length > 0
  average.textContent = reviews.length
    ? `★ ${(reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)} · ${reviews.length}개의 감상`
    : '첫 감상을 기다리고 있어요'

  const fragment = document.createDocumentFragment()
  reviews.forEach((review) => {
    const card = makeReviewElement('article', 'review-card')
    const top = makeReviewElement('div', 'review-card-top')
    const identity = makeReviewElement('div')
    const name = makeReviewElement('span', 'review-name', review.name)
    const rating = makeReviewElement('span', 'review-stars', `${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}`)
    identity.append(name, document.createTextNode('  '), rating)

    const date = makeReviewElement('time', 'review-date')
    date.dateTime = review.created_at
    const parsedDate = new Date(review.created_at)
    date.textContent = Number.isNaN(parsedDate.getTime()) ? '' : parsedDate.toLocaleDateString('ko-KR')
    top.append(identity, date)

    const text = makeReviewElement('p', 'review-content', review.text)
    card.append(top, text)
    fragment.append(card)
  })
  list.replaceChildren(fragment)
}

async function loadBookReviews(book) {
  const bookId = getBookKey(book)
  const query = new URLSearchParams({ bookId })
  try {
    const response = await fetch(`/api/reviews?${query}`)
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || '감상평을 불러오지 못했습니다.')
    if (!activeBook || getBookKey(activeBook) !== bookId) return
    renderReviewList(result.reviews)
  } catch {
    if (!activeBook || getBookKey(activeBook) !== bookId) return
    renderReviewList([])
    setAIStatus('#review-status', '리뷰 서버에 연결되지 않았어요. server.py로 앱을 실행해 주세요.', 'error')
  }
}

async function submitBookReview(event) {
  event.preventDefault()
  if (!activeBook) return

  const name = document.querySelector('#review-name').value.trim()
  const text = document.querySelector('#review-text').value.trim()
  const rating = Number(document.querySelector('#review-rating').value)
  if (!name || text.length < 5) {
    setAIStatus('#review-status', '이름과 5자 이상의 감상평을 입력해 주세요.', 'error')
    return
  }

  const submitButton = document.querySelector('#review-submit')
  submitButton.disabled = true
  setAIStatus('#review-status', '감상을 책장에 남기는 중이에요.')
  try {
    const response = await fetch('/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ bookId: getBookKey(activeBook), name, rating, text }),
    })
    const result = await response.json()
    if (!response.ok) throw new Error(result.error || '감상을 저장하지 못했습니다.')
    try { localStorage.setItem('chaekjang-review-name', name) } catch { /* optional convenience */ }
    document.querySelector('#review-text').value = ''
    await loadBookReviews(activeBook)
    setAIStatus('#review-status', '감상을 남겼어요. 고맙습니다.', 'success')
  } catch (error) {
    setAIStatus('#review-status', error.message || '감상을 저장하지 못했습니다.', 'error')
  } finally {
    submitButton.disabled = false
  }
}

function initializeReviewUI() {
  const section = document.querySelector('#community-section')
  const heading = makeReviewElement('div', 'community-heading')
  const headingCopy = makeReviewElement('div')
  headingCopy.append(
    makeReviewElement('p', 'eyebrow section-eyebrow', "READERS' NOTES"),
    makeReviewElement('h3', '', '독자의 감상'),
  )
  const average = makeReviewElement('p', 'review-average')
  average.id = 'review-average'
  heading.append(headingCopy, average)

  const status = makeReviewElement('p', 'ai-status')
  status.id = 'review-status'
  status.setAttribute('role', 'status')
  const empty = makeReviewElement('p', 'empty-state', '첫 번째 감상을 남겨 이 책의 이야기를 이어가 보세요.')
  empty.id = 'reviews-empty'
  empty.hidden = true
  const list = makeReviewElement('div', 'review-list')
  list.id = 'review-list'
  list.setAttribute('aria-live', 'polite')

  const form = document.createElement('form')
  form.id = 'review-form'
  form.className = 'review-form'
  const formHeading = makeReviewElement('div', 'review-form-heading', '당신의 감상을 나눠주세요')
  const grid = makeReviewElement('div', 'review-form-grid')

  const nameGroup = makeReviewElement('div', 'field-group')
  const nameLabel = makeReviewElement('label', '', '이름')
  nameLabel.htmlFor = 'review-name'
  const nameInput = document.createElement('input')
  nameInput.id = 'review-name'
  nameInput.name = 'name'
  nameInput.type = 'text'
  nameInput.maxLength = 40
  nameInput.placeholder = '표시할 이름'
  nameInput.required = true
  nameGroup.append(nameLabel, nameInput)

  const ratingGroup = makeReviewElement('div', 'field-group')
  const ratingLabel = makeReviewElement('label', '', '별점')
  ratingLabel.htmlFor = 'review-rating'
  const ratingSelect = document.createElement('select')
  ratingSelect.id = 'review-rating'
  ratingSelect.name = 'rating'
  const ratingOptions = [
    ['5', '★★★★★ · 오래 기억할 책'],
    ['4', '★★★★☆ · 좋았어요'],
    ['3', '★★★☆☆ · 괜찮았어요'],
    ['2', '★★☆☆☆ · 아쉬웠어요'],
    ['1', '★☆☆☆☆ · 기대와 달랐어요'],
  ]
  ratingOptions.forEach(([value, text]) => {
    const option = makeReviewElement('option', '', text)
    option.value = value
    ratingSelect.append(option)
  })
  ratingGroup.append(ratingLabel, ratingSelect)

  const textGroup = makeReviewElement('div', 'field-group review-text-field')
  const textLabel = makeReviewElement('label', '', '감상평')
  textLabel.htmlFor = 'review-text'
  const reviewText = document.createElement('textarea')
  reviewText.id = 'review-text'
  reviewText.name = 'text'
  reviewText.rows = 3
  reviewText.minLength = 5
  reviewText.maxLength = 800
  reviewText.placeholder = '이 책이 어떤 장면이나 생각을 남겼나요?'
  reviewText.required = true
  textGroup.append(textLabel, reviewText)
  grid.append(nameGroup, ratingGroup, textGroup)

  const actions = makeReviewElement('div', 'form-actions')
  const submit = makeReviewElement('button', 'button-primary', '감상 남기기 ↗')
  submit.id = 'review-submit'
  submit.type = 'submit'
  actions.append(submit)
  form.append(formHeading, grid, actions)

  section.replaceChildren(heading, status, empty, list, form)
  form.addEventListener('submit', submitBookReview)
  try { nameInput.value = localStorage.getItem('chaekjang-review-name') || '' } catch { /* optional convenience */ }
}

initializeReviewUI()
