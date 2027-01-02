"""Airports with airline services a touring side could use: Wikipedia article, the town as the journey names it, first and last year of use here (0: open before the first leg by air that needs it; 9999: still open).
Only airports that lie near a ground on a leg by air. Gerald's in Montserrat had helicopters only until its airport opened in 2005. Positions are in towns.json, from Wikidata."""

AIR = [l.split('|') for l in """
Parafield Airport|Adelaide|0|1954
Adelaide Airport|Adelaide|1955|9999
Perth Airport|Perth|0|9999
Essendon Fields Airport|Melbourne|0|1970
Melbourne Airport|Melbourne|1971|9999
Sydney Airport|Sydney|0|9999
Brisbane Airport|Brisbane|0|9999
Cambridge Aerodrome|Hobart|0|1955
Hobart Airport|Hobart|1956|9999
Launceston Airport|Launceston|0|9999
Devonport Airport|Devonport|0|9999
Canberra Airport|Canberra|0|9999
Darwin International Airport|Darwin|0|9999
Cairns Airport|Cairns|0|9999
Townsville Airport|Townsville|0|9999
Rockhampton Airport|Rockhampton|0|9999
Mackay Airport|Mackay|0|9999
Bundaberg Airport|Bundaberg|0|9999
Maryborough Airport (Queensland)|Maryborough|0|9999
Roma Airport|Roma|0|9999
Newcastle Airport (New South Wales)|Newcastle|1948|9999
Gold Coast Airport|Gold Coast|0|9999
Albury Airport|Albury|1963|9999
Wagga Wagga Airport|Wagga Wagga|0|9999
Griffith Airport|Griffith|0|9999
Dubbo Regional Airport|Dubbo|0|9999
Tamworth Regional Airport|Tamworth|0|9999
Coffs Harbour Airport|Coffs Harbour|0|9999
Lismore Airport|Lismore|0|9999
Clarence Valley Regional Airport|Grafton|0|9999
Orange Airport|Orange|0|9999
Bathurst Airport (New South Wales)|Bathurst|0|9999
Parkes Airport|Parkes|0|9999
Cooma–Snowy Mountains Airport|Cooma|0|9999
Mildura Airport|Mildura|0|9999
Mount Gambier Airport|Mount Gambier|0|9999
Port Lincoln Airport|Port Lincoln|0|9999
Whyalla Airport|Whyalla|0|9999
Renmark Airport|Renmark|0|9999
Kalgoorlie–Boulder Airport|Kalgoorlie|0|9999
Geraldton Airport|Geraldton|0|9999
Albany Airport (Western Australia)|Albany|0|9999
Alice Springs Airport|Alice Springs|0|9999
Hamilton Airport (Victoria)|Hamilton|0|9999
RNZAF Base Auckland|Auckland|0|1965
Auckland Airport|Auckland|1966|9999
Kapiti Coast Airport|Paraparaumu|1947|1959
Wellington Airport|Wellington|1960|9999
Christchurch Airport|Christchurch|0|9999
Taieri Aerodrome|Dunedin|0|1961
Dunedin Airport|Dunedin|1962|9999
Invercargill Airport|Invercargill|0|9999
Hamilton Airport (New Zealand)|Hamilton|0|9999
Palmerston North Airport|Palmerston North|0|9999
Hawke's Bay Airport|Napier|0|9999
New Plymouth Airport|New Plymouth|0|9999
Nelson Airport (New Zealand)|Nelson|0|9999
Whanganui Airport|Whanganui|0|9999
Gisborne Airport|Gisborne|0|9999
Queenstown Airport|Queenstown|0|9999
Rotorua Airport|Rotorua|1964|9999
Tauranga Airport|Tauranga|0|9999
Whangarei Airport|Whangarei|0|9999
Richard Pearse Airport|Timaru|0|9999
Palmietfontein Airport|Johannesburg|0|1952
O. R. Tambo International Airport|Johannesburg|1953|9999
Cape Town International Airport|Cape Town|0|9999
Durban International Airport|Durban|0|2009
King Shaka International Airport|Durban|2010|9999
Chief Dawid Stuurman International Airport|Port Elizabeth|0|9999
King Phalo Airport|East London|0|9999
Bram Fischer International Airport|Bloemfontein|0|9999
Kimberley Airport|Kimberley|0|9999
George Airport|George|1977|9999
Kruger Mpumalanga International Airport|Nelspruit|2002|9999
Robert Gabriel Mugabe International Airport|Harare|0|9999
Joshua Mqabuko Nkomo International Airport|Bulawayo|0|9999
V. C. Bird International Airport|St John's|0|9999
Grantley Adams International Airport|Bridgetown|0|9999
Piarco International Airport|Port of Spain|0|9999
A. N. R. Robinson International Airport|Tobago|0|9999
Cheddi Jagan International Airport|Georgetown|0|9999
Norman Manley International Airport|Kingston|0|9999
Sangster International Airport|Montego Bay|0|9999
George F. L. Charles Airport|Castries|0|9999
Pearls Airport|Pearls|0|1984
Maurice Bishop International Airport|St George's|1985|9999
E. T. Joshua Airport|Kingstown|0|2016
Argyle International Airport|Kingstown|2017|9999
Robert L. Bradshaw International Airport|Basseterre|0|9999
Douglas–Charles Airport|Melville Hall|0|9999
W. H. Bramble Airport|Plymouth|0|1997
John A. Osborne Airport|Gerald's|1998|9999
Fort Lauderdale–Hollywood International Airport|Fort Lauderdale|0|9999
Chhatrapati Shivaji Maharaj International Airport|Mumbai|0|9999
Safdarjung Airport|Delhi|0|1961
Indira Gandhi International Airport|Delhi|1962|9999
Netaji Subhas Chandra Bose International Airport|Kolkata|0|9999
Chennai International Airport|Chennai|0|9999
HAL Airport|Bangalore|0|2007
Kempegowda International Airport|Bangalore|2008|9999
Begumpet Airport|Hyderabad|0|2007
Rajiv Gandhi International Airport|Hyderabad|2008|9999
Ahmedabad Airport|Ahmedabad|0|9999
Dr. Babasaheb Ambedkar International Airport|Nagpur|0|9999
Kanpur Airport|Kanpur|0|9999
Chaudhary Charan Singh International Airport|Lucknow|0|9999
Lal Bahadur Shastri Airport|Varanasi|0|9999
Sri Guru Ram Das Ji International Airport|Amritsar|0|9999
Chandigarh Airport|Chandigarh|0|9999
Jammu Airport|Jammu|0|9999
Srinagar Airport|Srinagar|0|9999
Jaipur International Airport|Jaipur|0|9999
Jodhpur Airport|Jodhpur|0|9999
Vadodara Airport|Vadodara|0|9999
Rajkot Airport|Rajkot|0|2022
Rajkot International Airport|Rajkot|2023|9999
Devi Ahilya Bai Holkar Airport|Indore|0|9999
Gwalior Airport|Gwalior|0|9999
Jabalpur Airport|Jabalpur|0|9999
Pune Airport|Pune|0|9999
Dabolim Airport|Goa|0|9999
INS Garuda|Cochin|0|1998
Cochin International Airport|Cochin|1999|9999
Calicut International Airport|Calicut|1988|9999
Thiruvananthapuram International Airport|Trivandrum|0|9999
Biju Patnaik Airport|Bhubaneswar|0|9999
Visakhapatnam Airport|Visakhapatnam|0|9999
Vijayawada Airport|Vijayawada|0|9999
Lokpriya Gopinath Bordoloi International Airport|Guwahati|0|9999
Jorhat Airport|Jorhat|0|9999
Birsa Munda Airport|Ranchi|0|9999
Swami Vivekananda Airport|Raipur|0|9999
Dehradun Airport|Dehradun|0|9999
Kangra Airport|Kangra|0|9999
Kolhapur Airport|Kolhapur|1987|9999
Jinnah International Airport|Karachi|0|9999
Allama Iqbal International Airport|Lahore|0|9999
Benazir Bhutto International Airport|Rawalpindi|0|2017
Islamabad International Airport|Islamabad|2018|9999
Bacha Khan International Airport|Peshawar|0|9999
Multan International Airport|Multan|0|9999
Faisalabad International Airport|Faisalabad|0|9999
Bahawalpur Airport|Bahawalpur|0|9999
Hyderabad Airport (Sindh)|Hyderabad|0|9999
Begum Nusrat Bhutto International Airport|Sukkur|0|9999
Quetta International Airport|Quetta|0|9999
Sialkot International Airport|Sialkot|2007|9999
Tejgaon Airport|Dhaka|0|1980
Hazrat Shahjalal International Airport|Dhaka|1981|9999
Shah Amanat International Airport|Chittagong|0|9999
Osmani International Airport|Sylhet|0|9999
Jashore Airport|Jessore|0|9999
""".strip().split('\n')]
AIR = [(a, t, int(x), int(y)) for a, t, x, y in AIR]
