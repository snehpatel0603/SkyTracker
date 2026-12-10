export const waitForMinimumLoad = async (startedAt, minimumMs = 950) => {
  const elapsed = Date.now() - startedAt
  const remaining = minimumMs - elapsed

  if (remaining > 0) {
    await new Promise((resolve) => window.setTimeout(resolve, remaining))
  }
}
