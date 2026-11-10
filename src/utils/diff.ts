export interface DiffLine {
  type: 'ctx' | 'del' | 'add'
  text: string
}

export interface DiffResult {
  lines: DiffLine[]
  added: number
  removed: number
}

/**
 * 行级 diff（纯函数、零依赖）：手写 LCS——先裁剪公共前后缀，再对中段做
 * Int32Array DP 回溯；删除行排在新增行之前（del 在前 / add 在后），与常见
 * 代码审查视图一致。输入按 '\n' 切分，空串视为 0 行。
 */
export function diffLines(a: string, b: string): DiffResult {
  const aLines = a === '' ? [] : a.split('\n')
  const bLines = b === '' ? [] : b.split('\n')

  let prefix = 0
  while (prefix < aLines.length && prefix < bLines.length && aLines[prefix] === bLines[prefix]) {
    prefix++
  }
  let suffix = 0
  while (
    suffix < aLines.length - prefix &&
    suffix < bLines.length - prefix &&
    aLines[aLines.length - 1 - suffix] === bLines[bLines.length - 1 - suffix]
  ) {
    suffix++
  }

  const lines: DiffLine[] = []
  let added = 0
  let removed = 0

  for (let i = 0; i < prefix; i++) {
    lines.push({ type: 'ctx', text: aLines[i] })
  }

  const startA = prefix
  const endA = aLines.length - suffix
  const startB = prefix
  const endB = bLines.length - suffix
  const rows = endA - startA
  const cols = endB - startB
  const width = cols + 1

  const dp = new Int32Array((rows + 1) * width)
  for (let i = rows - 1; i >= 0; i--) {
    for (let j = cols - 1; j >= 0; j--) {
      const index = i * width + j
      dp[index] =
        aLines[startA + i] === bLines[startB + j]
          ? dp[(i + 1) * width + j + 1] + 1
          : Math.max(dp[(i + 1) * width + j], dp[i * width + j + 1])
    }
  }

  let i = 0
  let j = 0
  while (i < rows && j < cols) {
    if (aLines[startA + i] === bLines[startB + j]) {
      lines.push({ type: 'ctx', text: aLines[startA + i] })
      i++
      j++
    } else if (dp[(i + 1) * width + j] >= dp[i * width + j + 1]) {
      lines.push({ type: 'del', text: aLines[startA + i] })
      removed++
      i++
    } else {
      lines.push({ type: 'add', text: bLines[startB + j] })
      added++
      j++
    }
  }
  while (i < rows) {
    lines.push({ type: 'del', text: aLines[startA + i] })
    removed++
    i++
  }
  while (j < cols) {
    lines.push({ type: 'add', text: bLines[startB + j] })
    added++
    j++
  }

  for (let k = suffix; k > 0; k--) {
    lines.push({ type: 'ctx', text: aLines[aLines.length - k] })
  }

  return { lines, added, removed }
}
