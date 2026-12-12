import { useState } from 'react'
import styles from '../styles/landing.module.css'

const COLS = 30
const ROWS = 3

const INITIAL_BOOKS = [
  // Row 0: Left cluster
  { id: 'r0-1', row: 0, col: 0, span: 1, type: 'upright', h: 156, bg: '#2563eb' },
  { id: 'r0-2', row: 0, col: 1, span: 1, type: 'upright', h: 170, bg: '#c2410c' },
  { id: 'r0-3', row: 0, col: 2, span: 1, type: 'upright', h: 144, bg: '#059669' },
  // Row 0: Center cluster
  {
    id: 'r0-4',
    row: 0,
    col: 11,
    span: 3,
    type: 'stack',
    books: [
      { w: 118, bg: '#be123c' },
      { w: 134, bg: '#1d4ed8' },
    ],
  },
  { id: 'r0-5', row: 0, col: 14, span: 1, type: 'upright', h: 162, bg: '#0d9488' },
  { id: 'r0-6', row: 0, col: 15, span: 1, type: 'upright', h: 150, bg: '#7c3aed' },
  // Row 0: Right cluster
  { id: 'r0-7', row: 0, col: 27, span: 1, type: 'upright', h: 166, bg: '#be123c' },
  { id: 'r0-8', row: 0, col: 28, span: 1, type: 'upright', h: 152, bg: '#d97706' },
  { id: 'r0-9', row: 0, col: 29, span: 1, type: 'upright', h: 174, bg: '#2563eb' },

  // Row 1: Left cluster
  {
    id: 'r1-1',
    row: 1,
    col: 0,
    span: 3,
    type: 'stack',
    books: [
      { w: 114, bg: '#0d9488' },
      { w: 128, bg: '#1d4ed8' },
      { w: 140, bg: '#9a3412' },
    ],
  },
  { id: 'r1-2', row: 1, col: 3, span: 1, type: 'upright', h: 164, bg: '#7c3aed' },
  { id: 'r1-3', row: 1, col: 4, span: 1, type: 'upright', h: 152, bg: '#059669' },
  // Row 1: Right cluster
  { id: 'r1-4', row: 1, col: 26, span: 1, type: 'upright', h: 156, bg: '#d97706' },
  { id: 'r1-5', row: 1, col: 27, span: 1, type: 'upright', h: 168, bg: '#0d9488' },
  { id: 'r1-6', row: 1, col: 28, span: 1, type: 'upright', h: 162, bg: '#2563eb' },
  { id: 'r1-7', row: 1, col: 29, span: 1, type: 'upright', h: 148, bg: '#be123c' },

  // Row 2: Left cluster
  { id: 'r2-1', row: 2, col: 0, span: 1, type: 'upright', h: 162, bg: '#0d9488' },
  { id: 'r2-2', row: 2, col: 1, span: 1, type: 'upright', h: 148, bg: '#7c3aed' },
  { id: 'r2-3', row: 2, col: 2, span: 1, type: 'upright', h: 172, bg: '#c2410c' },
  // Row 2: Center cluster
  { id: 'r2-4', row: 2, col: 12, span: 1, type: 'upright', h: 158, bg: '#059669' },
  {
    id: 'r2-5',
    row: 2,
    col: 13,
    span: 3,
    type: 'stack',
    books: [
      { w: 116, bg: '#9a3412' },
      { w: 130, bg: '#0d9488' },
      { w: 142, bg: '#1d4ed8' },
    ],
  },
  // Row 2: Right cluster
  { id: 'r2-6', row: 2, col: 26, span: 1, type: 'upright', h: 154, bg: '#1d4ed8' },
  { id: 'r2-7', row: 2, col: 27, span: 1, type: 'upright', h: 168, bg: '#0d9488' },
  { id: 'r2-8', row: 2, col: 28, span: 1, type: 'upright', h: 158, bg: '#be123c' },
  { id: 'r2-9', row: 2, col: 29, span: 1, type: 'upright', h: 146, bg: '#d97706' },
]

function canPlace(books, movingId, row, col, span) {
  if (col < 0 || col + span > COLS) return false
  return !books.some((b) => {
    if (b.id === movingId || b.row !== row) return false
    const bEnd = b.col + b.span
    const targetEnd = col + span
    return col < bEnd && targetEnd > b.col
  })
}

export default function AuthBookshelf() {
  const [books, setBooks] = useState(INITIAL_BOOKS)
  const [dragId, setDragId] = useState(null)
  const [hoverCell, setHoverCell] = useState(null)
  const [justMovedId, setJustMovedId] = useState(null)

  const draggedBook = books.find((b) => b.id === dragId) || null

  const handleDropOnCell = (e, targetRow, targetCol) => {
    e.preventDefault()
    if (!draggedBook) {
      setDragId(null)
      setHoverCell(null)
      return
    }

    const span = draggedBook.span
    const clampedCol = Math.min(targetCol, COLS - span)

    if (canPlace(books, draggedBook.id, targetRow, clampedCol, span)) {
      setBooks((prev) =>
        prev.map((b) =>
          b.id === draggedBook.id ? { ...b, row: targetRow, col: clampedCol } : b
        )
      )
      setJustMovedId(draggedBook.id)
      setTimeout(() => setJustMovedId(null), 400)
    }

    setDragId(null)
    setHoverCell(null)
  }

  return (
    <div className={styles.authBookshelf} aria-label="Estante interativa de livros">
      {Array.from({ length: ROWS }).map((_, rowIdx) => {
        const rowBooks = books.filter((b) => b.row === rowIdx)

        return (
          <div key={rowIdx} className={styles.shelfRow}>
            <div className={styles.shelfGrid}>
              {/* Invisible fine snap-grid cells */}
              {Array.from({ length: COLS }).map((__, colIdx) => {
                const isHovered =
                  hoverCell &&
                  draggedBook &&
                  hoverCell.row === rowIdx &&
                  colIdx >= Math.min(hoverCell.col, COLS - draggedBook.span) &&
                  colIdx < Math.min(hoverCell.col, COLS - draggedBook.span) + draggedBook.span

                const isValid =
                  isHovered &&
                  canPlace(
                    books,
                    draggedBook.id,
                    rowIdx,
                    Math.min(hoverCell.col, COLS - draggedBook.span),
                    draggedBook.span
                  )

                return (
                  <div
                    key={`cell-${rowIdx}-${colIdx}`}
                    className={`${styles.shelfCell} ${
                      isHovered ? (isValid ? styles.shelfSlotOver : styles.shelfSlotBlocked) : ''
                    }`}
                    style={{ gridRow: 1, gridColumn: colIdx + 1 }}
                    onDragOver={(e) => {
                      e.preventDefault()
                      if (!hoverCell || hoverCell.row !== rowIdx || hoverCell.col !== colIdx) {
                        setHoverCell({ row: rowIdx, col: colIdx })
                      }
                    }}
                    onDrop={(e) => handleDropOnCell(e, rowIdx, colIdx)}
                  />
                )
              })}

              {/* Individual draggable books aligned strictly to the grid */}
              {rowBooks.map((book) => {
                const isDragging = dragId === book.id
                const isPopping = justMovedId === book.id

                return (
                  <div
                    key={book.id}
                    draggable
                    onDragStart={() => setDragId(book.id)}
                    onDragEnd={() => {
                      setDragId(null)
                      setHoverCell(null)
                    }}
                    onDragOver={(e) => e.preventDefault()}
                    className={`${styles.shelfItemWrap} ${styles.shelfDraggable} ${
                      isDragging ? styles.shelfDragging : ''
                    } ${isPopping ? styles.shelfPop : ''}`}
                    style={{
                      gridRow: 1,
                      gridColumn: `${book.col + 1} / span ${book.span}`,
                    }}
                    title="Arraste este livro para outra posição da estante"
                  >
                    {book.type === 'stack' ? (
                      <div className={styles.shelfStack}>
                        {book.books.map((b, cIdx) => (
                          <span
                            key={cIdx}
                            className={styles.shelfBookHorizontal}
                            style={{
                              width: `${b.w}px`,
                              background: `linear-gradient(180deg, rgba(255,255,255,0.22) 0%, ${b.bg} 28%, ${b.bg} 78%, rgba(0,0,0,0.4) 100%)`,
                            }}
                          />
                        ))}
                      </div>
                    ) : (
                      <div
                        className={styles.shelfBook}
                        style={{
                          height: `${book.h}px`,
                          background: `linear-gradient(90deg, rgba(255,255,255,0.22) 0%, ${book.bg} 24%, ${book.bg} 80%, rgba(0,0,0,0.42) 100%)`,
                        }}
                      >
                        <span className={styles.shelfBookFoil} />
                        <span className={styles.shelfBookLabel} />
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
            <div className={styles.shelfPlank} />
          </div>
        )
      })}
    </div>
  )
}
