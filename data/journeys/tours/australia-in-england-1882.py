"""Australia in England 1882. Ships: books and the cables in New Zealand newspapers (DigitalNZ). Ways between games: Hilton's book, read by full-text search at archive.org."""
HILTON = 'https://archive.org/details/birthofashesamaz0000hilt'        # Christopher Hilton, The Birth of the Ashes, 2006
GIFFEN = 'https://archive.org/details/With_Bat_And_Ball-Giffen'        # George Giffen, With Bat and Ball, 1898
STORIES = 'https://archive.org/details/isbn_9781743460856'             # Great Australian Cricket Stories
PP = 'https://paperspast.natlib.govt.nz/newspapers/'
LEGS = {
 ('01', '02'): rec('rail', note='In the train George Bonnor bet that he would hit Walter Humphreys, the Sussex lob bowler, out of the ground at Hove. Humphreys heard of it, and Bonnor did not manage even a boundary.', src=[HILTON]),
 ('28', 'T1'): rec('rail', note='They caught the 6.40 on the Saturday evening after the game at Clifton, reached Paddington at 10.40 and took carriages to the Tavistock Hotel in Covent Garden. The Test began on the Monday.', src=[HILTON]),
}
OUT = voyage('Assam', ['Melbourne', 'Colombo', 'Suez', 'Port Said', 'Gibraltar', 'Plymouth'], '1882-03-16', '1882-05-03',
 text='The Assam left Melbourne on 16 March 1882 and was 48 days at sea. It was rough as far as Cape Leeuwin, and in the tropics the side gave a minstrel concert. On the day they landed at Plymouth George Bonnor threw a cricket ball 119 yards and won a bet of 100 sovereigns.', src=[STORIES, GIFFEN, HILTON, PP + 'OW18820624.2.54'])
HOME = voyage('Alaska and City of New York', ['Liverpool', 'New York', 'Philadelphia', 'San Francisco', 'Honolulu', 'Auckland', 'Sydney'], '1882-09-29', '1882-11-18',
 calls=[('New York', ''), ('Philadelphia', ''), ('San Francisco', ''), ('Honolulu', ''), ('Auckland', '1882-11-13')],
 parts=[('sea', 'Alaska', ['Liverpool', 'New York']), ('rail', '', ['New York', 'Philadelphia']), ('rail', '', ['Philadelphia', 'Pittsburgh', 'Chicago', 'Omaha', 'Cheyenne', 'Ogden', 'Reno', 'Sacramento', 'San Francisco'], '', 'usual'), ('sea', 'City of New York', ['San Francisco', 'Honolulu', 'Auckland', 'Sydney'])],
 text='They went home by America. The Alaska took them from Liverpool to New York, where they beat eighteen of the local clubs, and they won again at Philadelphia. The City of New York brought them from San Francisco by Honolulu and Auckland to a warm welcome at Sydney, and the side had been round the world.', src=[HILTON, GIFFEN, PP + 'MEX18821002.2.11', PP + 'WC18821116.2.13', PP + 'TH18821016.2.21', PP + 'TC18821114.2.4', PP + 'EP18821120.2.15'])
CHAPTERS = [
 ('Before the first Test', '01', 'T1', 'There was one Test that summer, and 28 games came before it in 15 weeks. The side lodged at the Tavistock Hotel in Covent Garden when in London, and drove away from a game at the Oval in June by coach and four, past windows full of waving handkerchiefs.', [HILTON, PP + 'ODT18820815.2.26']),
 ('After the last Test', '29', '35', 'England needed 85 to win the Test and were all out seven runs short. A London paper printed a mock obituary of English cricket, and its ashes were said to be going to Australia. The side had seven more games to play, from Tunbridge Wells to Harrogate.', ['https://en.wikipedia.org/wiki/The_Ashes']),
]
