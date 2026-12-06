export interface GameInfo { id: string; title: string; blurb: string }

/** The games of the menu, in menu order (their icons are drawn in app/Icon.svelte). */
export const games: GameInfo[] = [
  { id: 'solitaire', title: 'Solitaire', blurb: 'Remove free pairs. The classic layout, two players, more layouts, or your own.' },
  { id: 'yumi', title: 'Yumi', blurb: 'Shoot tiles upward: three of a kind pop, loose tiles fall.' },
  { id: 'suiro', title: 'Suiro', blurb: 'Connect equal tiles with at most two turns.' },
  { id: 'memory', title: 'Memory', blurb: 'Find the four of a kind pairs by heart.' },
  { id: 'mure', title: 'Mure', blurb: 'Remove groups of two or more; tiles fall down.' },
  { id: 'suberi', title: 'Suberi', blurb: 'Slide tiles into lines of five.' },
  { id: 'ochimono', title: 'Ochimono', blurb: 'Falling columns: match three or more colours.' },
  { id: 'irekae', title: 'Irekae', blurb: 'Swap neighbours to make lines of three or more.' },
  { id: 'uragaeshi', title: 'Uragaeshi', blurb: 'Turn tiles and their neighbours until all show one colour.' },
  { id: 'sudoku', title: 'Mahjongg Sudoku', blurb: 'Fill the grid so no tile repeats in a row, column or block.' },
]
