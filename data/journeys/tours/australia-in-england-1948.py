"""Australia in England 1948. Arrivals, ships: the tour log. Ways between games: Bradman's and Knox's books, read by full-text search at archive.org."""
LOG = 'https://sportstats.com.au/zArchive/1940s/1948EA/1948EA.htm'
DON = 'https://archive.org/details/farewelltocricke0000brad'     # D. G. Bradman, Farewell to Cricket, 1950
KNOX = 'https://archive.org/details/bradmanswar0000knox'         # Malcolm Knox, Bradman's War, 2012
WIKI = 'https://en.wikipedia.org/wiki/Australian_cricket_team_in_England_in_1948'
LEGS = {
 ('05', '06'): rec('road', note='By the team’s bus. Trevor Bailey, who had played against them for Cambridge University, came along and played against them again for Essex.', src=[KNOX]),
 ('15', '16'): rec('rail', 'Swindon', note='By train on the evening of Friday 2 July. Some of the side had spent the afternoon at Wimbledon, where John Bromwich of Australia lost the final.', src=[KNOX, DON]),
 ('T4', '18'): rec('rail', 'Sheffield', note='The train left within 45 minutes of the last ball. There was no dining car, and they reached their hotel in Derby after eleven at night. Play began there the next morning.', src=[DON, KNOX]),
 ('18', '19'): rec('rail', 'Leicester', 'London', 'Swindon', 'Cardiff', note='A Friday night train by way of London, which Bradman found long and tiresome. It brought them to Swansea just before dawn on the day of the match.', src=[DON, KNOX]),
 ('19', '20'): rec('road', note='By the team’s bus. Lindsay Hassett offered Bill O’Reilly and Jack Fingleton seats among the players, and the pressmen joined in the songs.', src=[KNOX]),
}
OUT = voyage('Strathaird', ['Fremantle', 'Colombo', 'Bombay', 'Suez', 'Port Said', 'Gibraltar', 'Tilbury'], '1948-03-19', '1948-04-16', calls=[('Colombo', '1948-03-27'), ('Bombay', '1948-03-30'), ('Port Said', '')],
 text='The Strathaird sailed from Fremantle on 19 March 1948. The side played Ceylon at Colombo on the way, and signed some five thousand autograph sheets on board. They berthed at Tilbury at about six in the morning on 16 April.', src=[LOG, KNOX, DON])
HOME = voyage('Orontes', ['Tilbury', 'Gibraltar', 'Port Said', 'Suez', 'Colombo', 'Fremantle', 'Melbourne', 'Sydney'], '1948-09-23', '1948-10-29', calls=[('Fremantle', '1948-10-19'), ('Melbourne', '1948-10-25')],
 text='The Orontes sailed from Tilbury on 23 September and came in to Fremantle on 19 October. Neil Harvey turned twenty on board, and the players gave him a party in the dining room.', src=[LOG, KNOX, 'https://en.wikipedia.org/wiki/Neil_Harvey'])
CHAPTERS = [
 ('Before the first Test', '01', 'T1', 'The tour began with three hours in the train from Paddington to Worcester, and Bradman opened letters all the way. Twelve games in six weeks came before the first Test. At Southend they made 721 in a day.', [DON, KNOX, WIKI]),
 ('Between the Tests', '13', 'T5', 'There were ten more games between the first Test and the last. At Leeds Australia made 404 on the last day to win, and within eight days of it they had started games at Derby, Swansea and Birmingham.', [WIKI, LOG]),
 ('After the last Test', '23', '27', 'Australia had won the series by four Tests to none. They played five games in the south and at Scarborough, and two more in Scotland, and spent a Sunday afternoon with the King and Queen at Balmoral. Nobody had beaten them in 34 matches.', [LOG, WIKI, KNOX, DON]),
]
