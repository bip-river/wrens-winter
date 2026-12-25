const LONGEST = 20000;
const ahead = [null, null];
export function urgent(p, place = 0) {
  const mine = ahead[place] = Promise.race([p, new Promise(ok => setTimeout(ok, LONGEST))]).catch(() => {}).then(() => { if (ahead[place] === mine) ahead[place] = null; });
}
export const turn = async place => { for (let i = 0; i < place; i++) while (ahead[i]) await ahead[i]; };
export const busy = place => ahead.slice(place).some(Boolean);
