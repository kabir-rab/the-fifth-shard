// The story book on screen: a cover, then spreads that turn like pages.
// openBook({pages,art,title,owner,at,onPage,onClose,sound}) -> close()
//   pages    from bookPages(); art(id,{locked}) returns an SVG string
//   title    on the cover; owner  the hero's name, on the cover
//   at       spread to open on: 0 is the cover, then contents, then one per page
//   onPage(n) called on every turn; onClose() once when it shuts; sound() plays a page turn
// The book is a single element #book added to document.body. Calling close() twice is harmless.
export function openBook(){return()=>{}}
