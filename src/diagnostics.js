// Hosted builds only. Never serialize exceptions, user text, stacks or URLs.
;(() => {
  if (!document.documentElement.hasAttribute('data-accounts') || location.protocol !== 'https:') return
  const version = document.getElementById('gameVersion').textContent
  const seen = new Set()
  function report(kind, line=0, column=0) {
    try {
      const key = [version,kind,line,column].join(':')
      if (seen.size >= 3 || seen.has(key)) return
      seen.add(key)
      fetch('/api/crash', {
        method:'POST', credentials:'omit', referrerPolicy:'no-referrer', redirect:'error',
        keepalive:true, headers:{'X-Crab-Error':key}
      }).catch(()=>{})
    } catch {}
  }
  window.addEventListener('error', event => {
    if (event.filename === location.href) report('error',event.lineno,event.colno)
  })
  window.addEventListener('unhandledrejection', () => report('rejection'))
})()
