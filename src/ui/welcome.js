// The first thing a new player sees: what to call them
export const welcomeHtml=err=>`<div class="screen welcome"><h2>Welcome to The Fifth Shard</h2><p>What should we call you?</p>
<input id="nm" maxlength="12" placeholder="Your name" autocomplete="off" aria-label="Your name"><div class="err">${err||''}</div>
<button class="primary" id="next">Continue</button><small>You can change it later on the Player screen.</small>
<button class="restore" id="wimp">I have a save file</button></div>`;
