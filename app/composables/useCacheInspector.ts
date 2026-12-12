export const useCacheInspector = () => {
  const isOpen = useState<boolean>("cache_inspector_open", () => false)
  const isSubmitOpen = useState<boolean>("feed_submit_open", () => false)

  return {
    isOpen,
    open: () => (isOpen.value = true),
    close: () => (isOpen.value = false),
    toggle: () => (isOpen.value = !isOpen.value),
    isSubmitOpen,
    openSubmit: () => (isSubmitOpen.value = true),
    closeSubmit: () => (isSubmitOpen.value = false),
  }
}
