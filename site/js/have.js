// Which grounds and tours have a file of each kind, so that the page never asks for one that is not there. Written by data/have.py.
// s: survey, p: spots, d: wind of the match days, r: relief lines.
const grounds = {'arundel-castle-arundel':'spd', 'back-creek-ground-bendigo':'spr', 'boland-park-paarl':'spdr', 'bramall-lane-sheffield':'sp', 'city-oval-pietermaritzburg':'spdr', 'eastern-oval-ballarat':'spdr', 'eden-gardens-kolkata':'spdr', 'jarrett-park-montego-bay':'spr', 'lords-london':'spd', 'melbourne-cricket-ground-melbourne':'spdr', 'north-marine-road-ground-scarborough':'spd', 'old-wanderers-johannesburg':'spr', 'palam-a-stadium-delhi':'spr', 'pukekura-park-new-plymouth':'spd', 'st-lawrence-ground-canterbury':'spd', 'waca-ground-perth':'spdr'};
const having = letter => new Set(Object.keys(grounds).filter(id => grounds[id].includes(letter)));
export const SURVEYS = having('s');
export const SPOTS = having('p');
export const DAYS = having('d');
export const RELIEF = having('r');
export const KEY = true;
export const WICKETS = true;
export const JOURNEYS = new Set('england-in-australia-1932-33 england-in-south-africa-1995-96 england-in-west-indies-1929-30'.split(' '));
