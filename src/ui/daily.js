// The daily screen: today's tasks and the shard tracker. OUTLINE, to be written (block C).
// d is what tasks.js daily() returns. Buttons: #back (given), #twist plays today's twist run
export const dailyHtml=({back,d})=>`<div class="screen daily">${back}<h2>Daily tasks</h2><button id="twist">Play today's twist run</button></div>`;
