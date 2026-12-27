// The run from the garage of chapter 3 in numbers: the guard stands between it and the stop of the trolleybus, so one runs round him through the yard of La Macara. No page or renderer here.
import { along, puddle } from './race-plan.js';

// Out of the garage, past the boiler house, along the pitch, and up to the stop between its shelter and the first kiosk.
export const WAY = [[-26.3,32.8],[-26,28],[-25.4,21.5],[-21.5,18.4],[-12,18.6],[-3,15.9],[5.2,18.6],[8.6,25.5],[12,31.5],[17.9,39.4],[18.1,43.2]];
export const onward = along([WAY]), FROM = { x:-26.3,z:32.8,heading:0 }, WHOLE = onward(FROM).left, PUDDLES = [[WAY,21],[WAY,39],[WAY,56]].map(puddle);
// He counts for `WAIT` seconds, and runs as fast as `PACE`, and so much faster after a full bag. He has whoever is nearer than `CATCH`, and lets go of whoever has only `END` metres left.
export const GUARD = { x:-18.4,z:36.6 }, WAIT = 2, PACE = 3.3, HEAVY = 0.5, CATCH = 0.9, END = 1.5;
// The other two run ahead, and never so far that one loses them: [their name, where they begin].
export const MATES = [['Vadic',{ x:-25.4,z:28.4,heading:0 }],['Jora',{ x:-26.9,z:30,heading:0 }]];
