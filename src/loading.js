// Loading component: a spinner with a short message. Use it wherever the screen waits for data.
// Put the result inside the element that announces status (role="status").
export function loadingMarkup(message){
 return `<span class="loading-box"><span class="spinner" aria-hidden="true"></span><span class="loading-text">${message}</span></span>`;
}
