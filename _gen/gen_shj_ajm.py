# Shamiat: Sharjah hub (EN+AR) + Sharjah & Ajman community pages + occasion pages for both, plus wiring.
# Same cloning approach as the RAK build (c199028): copy an existing page of the same "kind", swap strings via tokens.
# Run from anywhere: python3 _gen/gen_shj_ajm.py   (refuses to overwrite existing pages)
import re, os, json, html, urllib.parse, glob
import xml.dom.minidom
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
SITE = 'https://shamiatrestaurant.com/'
LASTMOD = '2026-12-15'

# slug, name, zonekey, kind, landmarks, note, arabic name
SHJ_ZONES = {'centre': 'Sharjah city centre & waterfront', 'inner': 'Sharjah residential districts',
             'suburbs': 'Sharjah suburbs & new communities', 'ind': 'Sharjah industrial & free zones',
             'east': 'Central Sharjah & the east coast'}
SHJ = [
 ('al-majaz','Al Majaz','centre','apartment',['Al Majaz Waterfront','Khalid Lagoon','Al Majaz Park'],"Al Majaz's apartment towers around Khalid Lagoon order party platters, birthday spreads and iftar trays, and the waterfront hosts family evenings.",'المجاز'),
 ('al-taawun','Al Taawun','centre','apartment',['Expo Centre Sharjah','Al Taawun Mall','Al Taawun Road'],"Al Taawun's high-rise towers near Expo Centre Sharjah order home-party platters, and exhibitors order stand lunches.",'التعاون'),
 ('al-khan','Al Khan','centre','beach',['Al Khan Lagoon','Al Khan heritage area','Sharjah Aquarium'],"Al Khan sits on the lagoon by the Dubai border, with sea-view towers and the old Al Khan village, so we cater apartment parties and seaside family gatherings.",'الخان'),
 ('al-qasba','Al Qasba','centre','apartment',['Al Qasba canal','Maraya Art Centre','Khalid Lagoon (nearby)'],"Al Qasba's canal-side apartments and venues host family dinners, birthdays and corporate evenings.",'القصباء'),
 ('maryam-island','Maryam Island','centre','beach',['Maryam Island waterfront','Al Khan (nearby)','Sharjah Corniche'],"Maryam Island's new waterfront apartments host sea-view parties, family dinners and building events.",'جزيرة مريم'),
 ('al-khalidiya','Al Khalidiya','centre','villa',['Al Khalidiya villas','Corniche Street','Al Montazah Parks (nearby)'],"Al Khalidiya's seaside family villas host majlis evenings, Eid lunches and family weddings.",'الخالدية'),
 ('al-layyeh','Al Layyeh','centre','old',['Port Khalid','Al Layyeh waterfront','Khalid Lagoon (nearby)'],"Al Layyeh is an older waterfront district by Port Khalid, and family gatherings and staff meals are the main orders.",'اللية'),
 ('al-heera','Al Heera','centre','beach',['Al Heera Beach','Al Heera corniche','Al Heera villas'],"Al Heera's beach-side family villas host garden barbecues, majlis evenings and weekend gatherings.",'الحيرة'),
 ('al-jubail','Al Jubail','centre','old',['Souq Al Jubail','Al Jubail bus station','Sharjah Corniche'],"Al Jubail is the busy market side of the Corniche, so we cater shop staff lunches and family gatherings here.",'الجبيل'),
 ('al-mujarrah','Al Mujarrah','centre','old',['Heart of Sharjah (nearby)','Corniche Street','Al Mujarrah residential blocks'],"Al Mujarrah's older apartment blocks near the Heart of Sharjah order family platters and Ramadan iftar trays.",'المجرة'),
 ('rolla','Rolla & Al Ghuwair','centre','old',['Rolla Square','Al Ghuwair Market','Rolla Street'],"Rolla and Al Ghuwair are the old shopping heart of Sharjah, and shops, offices and families order staff lunches and iftar trays.",'الرولة والغوير'),
 ('al-nabba','Al Nabba','inner','old',['Al Nabba market streets','Rolla (nearby)','Al Nabba residential blocks'],"Al Nabba's dense apartment streets near Rolla order family platters and Ramadan iftar trays.",'النباعة'),
 ('al-qasimia','Al Qasimia','inner','old',['Al Wahda Street','Al Qasimia market streets','Al Qasimia residential blocks'],"Al Qasimia mixes apartment blocks, shops and clinics along Al Wahda Street, so we cater family gatherings and staff lunches.",'القاسمية'),
 ('al-nud','Al Nud','inner','old',['Al Nud residential blocks','Al Qasimia (nearby)','Al Wahda Street (nearby)'],"Al Nud's apartment blocks beside Al Qasimia order family platters and iftar trays.",'النود'),
 ('abu-shagara','Abu Shagara','inner','old',['Abu Shagara Park','King Faisal Street','Abu Shagara residential blocks'],"Abu Shagara's apartment blocks around the park order family platters, birthday spreads and Ramadan iftar trays.",'أبو شغارة'),
 ('al-mirgab','Al Mirgab','inner','old',['Al Mirgab residential blocks','Al Wahda Street (nearby)','Sharjah city centre'],"Al Mirgab's family homes and apartments order platters for gatherings and Ramadan iftars.",'المرقاب'),
 ('al-musalla','Al Musalla','inner','old',['Al Musalla residential blocks','Heart of Sharjah (nearby)','Sharjah city centre'],"Al Musalla's older family homes in the city centre order platters for gatherings, Eid lunches and iftars.",'المصلى'),
 ('al-fisht','Al Fisht','inner','old',['Al Fisht family homes','Al Heera (nearby)','Sharjah city centre'],"Al Fisht's family homes order mezze and grill platters for gatherings, Eid lunches and aqiqah.",'الفشت'),
 ('al-qadisiya','Al Qadisiya','inner','villa',['Al Qadisiya villas','Al Yarmook (nearby)','Sharjah city centre'],"Al Qadisiya's family villas host majlis evenings, birthdays and Eid lunches.",'القادسية'),
 ('al-yarmook','Al Yarmook','inner','villa',['Al Yarmook family villas','Al Qadisiya (nearby)','Sharjah city centre'],"Al Yarmook's family villas host majlis evenings, aqiqah and garden birthdays.",'اليرموك'),
 ('halwan','Halwan','inner','villa',['Halwan family villas','Al Ghafia (nearby)','Sharjah city centre'],"Halwan is an older Emirati villa district, and majlis gatherings, aqiqah and weddings are common orders.",'حلوان'),
 ('al-ghafia','Al Ghafia','inner','villa',['Al Ghafia villas','Halwan (nearby)','Al Ramtha (nearby)'],"Al Ghafia's family villas host majlis evenings, weddings and Eid lunches.",'الغافية'),
 ('al-ramtha','Al Ramtha','inner','villa',['Al Ramtha villas','Al Azra (nearby)','Al Ghafia (nearby)'],"Al Ramtha's family villas host weddings, aqiqah and garden barbecues.",'الرمثاء'),
 ('al-azra','Al Azra','inner','villa',['Al Azra family villas','Al Ramtha (nearby)','Sharjah city centre'],"Al Azra's family villas host majlis evenings, birthday parties and Eid lunches.",'العزرة'),
 ('al-nahda-sharjah','Al Nahda','suburbs','apartment',['Sahara Centre','Al Nahda Park','Al Nahda Dubai (across the border)'],"Al Nahda sits right on the Dubai border, so it is one of our shortest Sharjah drives for apartment parties and iftar trays.",'النهدة'),
 ('muwaileh','Muwaileh','suburbs','apartment',['Muwaileh Commercial','Al Zahia (nearby)','University City (nearby)'],"Muwaileh's apartment buildings and villas order party platters, iftar trays and birthday spreads.",'مويلح'),
 ('al-mamsha','Al Mamsha','suburbs','apartment',['Al Mamsha boulevard','Muwaileh (nearby)','University City (nearby)'],"Al Mamsha's new walkable apartment community orders platters for home parties and building events.",'الممشى'),
 ('aljada','Aljada','suburbs','apartment',['Madar at Aljada','Aljada apartments','University City (nearby)'],"Aljada is one of Sharjah's biggest new communities, and its apartments order party platters and iftar trays.",'الجادة'),
 ('university-city','University City','suburbs','business',['University of Sharjah','American University of Sharjah','Sharjah Research Technology and Innovation Park'],"University City's campuses, research park and offices order event catering, graduation gatherings and staff lunches.",'المدينة الجامعية'),
 ('al-juraina','Al Juraina','suburbs','villa',['Al Juraina family villas','University City (nearby)','Sharjah suburbs'],"Al Juraina's family villas host majlis evenings, weddings and garden birthdays.",'الجرينة'),
 ('al-badie','Al Badie','suburbs','villa',['Al Badie villas','University City (nearby)','Sharjah suburbs'],"Al Badie's family villas host majlis evenings, aqiqah and Eid lunches.",'البديع'),
 ('hoshi','Hoshi','suburbs','villa',['Hoshi family villas','Al Badie (nearby)','Sharjah suburbs'],"Hoshi's large family plots host weddings, majlis gatherings and garden barbecues.",'الحوشي'),
 ('al-rahmaniya','Al Rahmaniya','suburbs','villa',['Al Rahmaniya villas','Rahmaniya Mall','Emirates Road (E611)'],"Al Rahmaniya is a large Emirati villa district, and weddings, aqiqah and majlis evenings are the big orders.",'الرحمانية'),
 ('al-suyoh','Al Suyoh','suburbs','villa',['Al Suyoh villas','Tilal City (nearby)','Emirates Road (E611)'],"Al Suyoh's new family villas host birthday parties, garden barbecues and majlis evenings.",'السيوح'),
 ('tilal-city','Tilal City','suburbs','villa',['Tilal City villas','Al Suyoh (nearby)','Emirates Road (E611)'],"Tilal City's new villa plots host family weddings, birthdays and garden barbecues.",'تلال سيتي'),
 ('al-tay','Al Tay','suburbs','villa',['Al Tay family villas','Al Tay East','Al Suyoh (nearby)'],"Al Tay's family villas host majlis evenings, Eid lunches and garden parties.",'الطي'),
 ('nasma-residences','Nasma Residences','suburbs','villa',['Nasma Residences townhouses','Al Tay (nearby)','Sharjah suburbs'],"Nasma Residences' family townhouses order birthday spreads and garden barbecue setups.",'نسمة ريزيدنسز'),
 ('al-zahia','Al Zahia','suburbs','villa',['City Centre Al Zahia','Al Zahia villas','Emirates Road (E611)'],"Al Zahia's villas and townhouses near City Centre Al Zahia host birthday parties and garden barbecues.",'الزاهية'),
 ('sharjah-garden-city','Sharjah Garden City','suburbs','villa',['Sharjah Garden City villas','community parks','Sharjah suburbs'],"Sharjah Garden City's family villas host birthday parties, majlis evenings and Eid lunches.",'مدينة الشارقة للحدائق'),
 ('al-barashi','Al Barashi','suburbs','villa',['Al Barashi villas','Sharjah suburbs','Emirates Road (E611)'],"Al Barashi's family villas host weddings, aqiqah and majlis evenings.",'البراشي'),
 ('sharjah-waterfront-city','Sharjah Waterfront City','suburbs','beach',['Sharjah Waterfront City islands','Al Hamriyah (nearby)','Sheikh Mohammed Bin Zayed Road'],"Sharjah Waterfront City's new island plots up the coast host villa parties and family weekends.",'واجهة الشارقة المائية'),
 ('industrial-area','Sharjah Industrial Areas 1 to 18','ind','business',['Industrial Area 1 to 6','Industrial Area 10 to 18','Al Wahda Street (nearby)'],"Sharjah's Industrial Areas 1 to 18 hold workshops, warehouses and factories that order staff lunches, crew meals and staff iftars.",'المناطق الصناعية في الشارقة'),
 ('saif-zone','SAIF Zone (Sharjah Airport Free Zone)','ind','business',['Sharjah International Airport','SAIF Zone offices and warehouses','University City (nearby)'],"SAIF Zone companies beside Sharjah International Airport order team lunches, launches and staff iftars.",'المنطقة الحرة لمطار الشارقة'),
 ('hamriyah-free-zone','Hamriyah Free Zone','ind','business',['Hamriyah Port','Hamriyah Free Zone factories','Al Hamriyah town'],"Hamriyah Free Zone's factories and port teams order staff lunches, crew meals and staff iftars.",'المنطقة الحرة بالحمرية'),
 ('al-sajaa','Al Sajaa','ind','business',['Al Sajaa industrial area','Al Sajaa staff accommodation','Al Dhaid Road (E88)'],"Al Sajaa's industrial yards and staff housing order crew meals, staff lunches and iftar trays.",'الصجعة'),
 ('al-dhaid','Al Dhaid','east','villa',['Al Dhaid Fort','Al Dhaid farms','Al Dhaid Road (E88)'],"Al Dhaid is the farming town of central Sharjah, and farm gatherings, weddings and majlis evenings are the big orders.",'الذيد'),
 ('al-madam','Al Madam','east','villa',['Al Madam town','Al Madam ghost village','Dubai to Hatta Road (E44)'],"Al Madam sits in the desert on the road to Hatta, so we drive out for family gatherings, weddings and desert camp evenings.",'المدام'),
 ('mleiha','Mleiha','east','villa',['Mleiha Archaeological Centre','Fossil Rock','Mleiha desert camps'],"Mleiha's desert camps and farms book live grills and mezze spreads for group weekends and family gatherings.",'مليحة'),
 ('kalba','Kalba','east','beach',['Kalba Corniche','Khor Kalba mangroves','Kalba town'],"Kalba is Sharjah's town on the Gulf of Oman coast, and family gatherings, weddings and beach-side villa parties are the main orders.",'كلباء'),
 ('khor-fakkan','Khor Fakkan','east','beach',['Khor Fakkan Corniche','Khor Fakkan Amphitheatre','Khor Fakkan Port'],"Khor Fakkan's bay-side homes and venues host weddings, family gatherings and company events on the east coast.",'خورفكان'),
 ('dibba-al-hisn','Dibba Al Hisn','east','beach',['Dibba Al Hisn corniche','Dibba Al Hisn harbour','Dibba Al Fujairah (nearby)'],"Dibba Al Hisn is Sharjah's northernmost east coast town, and family gatherings and weddings are the main orders.",'دبا الحصن'),
]
AJM_ZONES = {'city': 'Ajman city & Corniche', 'res': 'Ajman residential districts', 'new': 'Ajman new communities',
             'ind': 'Ajman industrial & free zones', 'inland': 'Masfout & Manama'}
AJM = [
 ('al-nuaimiya','Al Nuaimiya','city','apartment',['Al Nuaimiya 1, 2 and 3','Al Nuaimiya Towers','Ajman Corniche (nearby)'],"Al Nuaimiya's apartment towers order party platters, birthday spreads and iftar trays.",'النعيمية'),
 ('al-rashidiya','Al Rashidiya','city','apartment',['Al Rashidiya 1, 2 and 3','Al Rashidiya apartment towers','Ajman Corniche (nearby)'],"Al Rashidiya's apartment towers near the Corniche order platters for home parties and building events.",'الراشدية'),
 ('al-sawan','Al Sawan','city','apartment',['Ajman One towers','Al Sawan apartments','Ajman Corniche (nearby)'],"Al Sawan's high-rise towers order party platters, iftar trays and building events.",'الصوان'),
 ('ajman-corniche','Ajman Corniche','city','beach',['Ajman Corniche beach','Ajman Corniche promenade','Ajman Museum (nearby)'],"Ajman Corniche's beach-view towers and hotels host sea-view parties, family dinners and company evenings.",'كورنيش عجمان'),
 ('al-rumailah','Al Rumailah','city','old',['Al Rumailah 1, 2 and 3','Ajman Corniche (nearby)','Al Rumailah residential blocks'],"Al Rumailah's older family homes and apartments near the Corniche order family platters and Ramadan iftar trays.",'الرميلة'),
 ('al-bustan','Al Bustan','city','old',['Al Bustan residential blocks','Ajman city centre','Ajman Museum (nearby)'],"Al Bustan's family homes and shops in central Ajman order platters for gatherings and staff meals.",'البستان'),
 ('al-nakhil','Al Nakhil','city','old',['Al Nakhil 1 and 2','Ajman city centre','Al Nakhil market streets'],"Al Nakhil's busy central streets order family platters, staff lunches and Ramadan iftar trays.",'النخيل'),
 ('al-rawda','Al Rawda','res','villa',['Al Rawda 1, 2 and 3','Al Rawda villas','Sheikh Mohammed Bin Zayed Road (E311)'],"Al Rawda is an Emirati family villa area, and weddings, aqiqah and majlis evenings are the big orders.",'الروضة'),
 ('al-mowaihat','Al Mowaihat','res','villa',['Al Mowaihat 1, 2 and 3','Al Mowaihat villas','Ajman Industrial Area (nearby)'],"Al Mowaihat's family villas host majlis evenings, weddings and garden barbecues.",'المويهات'),
 ('al-hamidiya','Al Hamidiya','res','villa',['Al Hamidiya 1 and 2','Al Hamidiya villas','Al Rawda (nearby)'],"Al Hamidiya's family villas host weddings, aqiqah and Eid lunches.",'الحميدية'),
 ('al-jurf','Al Jurf','res','villa',['Al Jurf villas','Ajman University (nearby)','Sheikh Mohammed Bin Zayed Road (E311)'],"Al Jurf mixes family villas and apartment blocks, and birthdays, majlis evenings and iftars are common orders.",'الجرف'),
 ('al-zahra','Al Zahra','res','villa',['Al Zahra villas','Al Zahra residential streets','Ajman city centre'],"Al Zahra's family villas host majlis evenings, birthday parties and Eid lunches.",'الزهراء'),
 ('musheiref','Al Mushairef','res','villa',['Al Mushairef villas','Mushairef Park','Ajman city centre'],"Al Mushairef's family villas near Mushairef Park host garden birthdays and majlis evenings.",'المشيرف'),
 ('al-alia','Al Alia','res','villa',['Al Alia villas','Al Alia residential streets','Ajman suburbs'],"Al Alia's family villas host weddings, aqiqah and majlis gatherings.",'العالية'),
 ('ajman-university-area','Ajman University area','res','business',['Ajman University','University Street','Al Jurf (nearby)'],"The Ajman University area's campus, clinics and offices order event catering, graduation gatherings and staff lunches.",'منطقة جامعة عجمان'),
 ('garden-city-ajman','Garden City','res','apartment',['Garden City towers','Al Jurf (nearby)','Ajman suburbs'],"Garden City's apartment towers order party platters and iftar trays for home gatherings.",'جاردن سيتي'),
 ('al-zorah','Al Zorah','new','beach',['Al Zorah Golf Club','Al Zorah mangroves','Al Zorah beach'],"Al Zorah's golf and beach villas beside the mangroves host garden parties, weddings and family weekends.",'الزوراء'),
 ('emirates-city','Emirates City','new','apartment',['Emirates City towers','Emirates Road (E611)','Al Amerah (nearby)'],"Emirates City's apartment towers order party platters, iftar trays and building events.",'مدينة الإمارات'),
 ('al-yasmeen','Al Yasmeen','new','villa',['Al Yasmeen villas','Al Helio (nearby)','Sheikh Mohammed Bin Zayed Road (E311)'],"Al Yasmeen's new family villas host majlis evenings, birthdays and garden barbecues.",'الياسمين'),
 ('al-helio','Al Helio','new','villa',['Al Helio 1 and 2','Al Helio villas','Emirates Road (E611)'],"Al Helio's new Emirati villa plots host weddings, aqiqah and majlis evenings.",'الحليو'),
 ('al-amerah','Al Amerah','new','villa',['Al Amerah villas','Emirates City (nearby)','Emirates Road (E611)'],"Al Amerah's family villas and gated communities host birthday parties and garden barbecues.",'العامرة'),
 ('al-ameera-village','Al Ameera Village','new','villa',['Al Ameera Village townhouses','Al Amerah (nearby)','Emirates Road (E611)'],"Al Ameera Village's gated family townhouses order birthday spreads and garden barbecue setups.",'قرية الأميرة'),
 ('al-tallah','Al Tallah','new','villa',['Al Tallah 1 and 2','Al Tallah villas','Ajman Uptown (nearby)'],"Al Tallah's family villas host weddings, majlis evenings and Eid lunches.",'التلة'),
 ('ajman-uptown','Ajman Uptown','new','villa',['Ajman Uptown villas','Al Tallah (nearby)','Emirates Road (E611)'],"Ajman Uptown's villas and townhouses host birthday parties, garden barbecues and family weekends.",'عجمان أب تاون'),
 ('al-raqaib','Al Raqaib','new','villa',['Al Raqaib 1 and 2','Al Raqaib villas','Al Tallah (nearby)'],"Al Raqaib's family villas host majlis evenings, aqiqah and weddings.",'الرقيب'),
 ('ajman-free-zone','Ajman Free Zone','ind','business',['Ajman Free Zone offices','Ajman Port','Ajman Creek'],"Ajman Free Zone companies and factories by Ajman Port order team lunches, launches and staff iftars.",'المنطقة الحرة بعجمان'),
 ('ajman-industrial-area','Ajman Industrial Area','ind','business',['Ajman Industrial Area 1 and 2','Ajman Port (nearby)','workshops and warehouses'],"Ajman Industrial Area's workshops, warehouses and factories order staff lunches, crew meals and staff iftars.",'المنطقة الصناعية بعجمان'),
 ('al-jerf-industrial','Al Jerf Industrial','ind','business',['Al Jerf Industrial 1, 2 and 3','Sheikh Mohammed Bin Zayed Road (E311)','Al Jurf (nearby)'],"Al Jerf Industrial's factories and logistics yards order crew meals, staff lunches and iftar trays.",'الجرف الصناعية'),
 ('masfout','Masfout','inland','villa',['Masfout town','Hajar foothills','Hatta (nearby)'],"Masfout is Ajman's mountain town near Hatta, so we drive out for family gatherings, farm weekends and weddings.",'مصفوت'),
 ('manama-ajman','Manama','inland','villa',['Manama town','Manama farms','Al Dhaid (nearby)'],"Manama is Ajman's inland farming town, and farm gatherings, weddings and majlis evenings are the main orders.",'المنامة'),
]
OCC = ['wedding', 'office-party', 'corporate-event', 'iftar', 'birthday-party', 'home-party']
OCC_LB = ['Wedding &amp; walima catering', 'Office party catering', 'Corporate event catering', 'Iftar &amp; suhoor catering', 'Birthday party catering', 'Home party &amp; majlis catering']
TPL = {'villa': 'abu-dhabi-catering/khalifa-city', 'apartment': 'abu-dhabi-catering/al-reem-island',
       'business': 'abu-dhabi-catering/al-maryah-island', 'old': 'abu-dhabi-catering/tourist-club-area',
       'beach': 'abu-dhabi-catering/saadiyat-island'}
EM = {  # emirate config
 'shj': dict(name='Sharjah', ar='الشارقة', ar_to='للشارقة', dir='sharjah-catering', occ='sharjah', geo='AE-SH', data=SHJ, zones=SHJ_ZONES,
             spread='Sharjah city, Al Majaz, Al Khan, Muwaileh, Aljada and the rest of the emirate'),
 'ajm': dict(name='Ajman', ar='عجمان', ar_to='لعجمان', dir='ajman-catering', occ='ajman', geo='AE-AJ', data=AJM, zones=AJM_ZONES,
             spread='Ajman city, Al Nuaimiya, Al Rashidiya, Al Jurf, Al Zorah and the rest of the emirate'),
}
RAK_NAMES = ['Ras Al Khaimah', 'RAKEZ', 'Al Qusaidat', 'Al Hamra', 'Khor Khwair', 'Al Ghail', 'Marjan', 'Mina Al Arab', 'Jebel Jais', 'رأس الخيمة', 'راكز', 'القصيدات', 'الحمراء']
AD_NAMES = ['Abu Dhabi', 'Yas', 'Saadiyat', 'Khalifa City', 'Reem', 'Maryah', 'ADGM', 'Zahiyah', 'Tourist Club', 'AE-AZ', 'أبوظبي']

def variants(x):  # raw, html-escaped, url-encoded forms of a string as they appear in pages
    return [x, html.escape(x, quote=False), urllib.parse.quote(x)]

def swap(s, pairs):
    """pairs: [(old, new)] applied via tokens so new text is never re-replaced."""
    toks = []
    for i, (o, n) in enumerate(pairs):
        for v_o, v_n in zip(variants(o), variants(n)):
            t = f'\x00{i}_{len(toks)}\x00'; s = s.replace(v_o, t); toks.append((t, v_n))
    for t, n in toks: s = s.replace(t, n)
    return s

def places(names):
    return ',\n'.join('    {\n     "@type": "Place",\n     "name": %s\n    }' % json.dumps(n, ensure_ascii=False) for n in names)

PLACE_RUN = re.compile(r'\{\s*"@type": "Place",\s*"name": "[^"]*"\s*\}(?:,\s*\{\s*"@type": "Place",\s*"name": "[^"]*"\s*\})*')
CITY_RUN = re.compile(r'("areaServed": ?\[)\s*\{\s*"@type": ?"City",[^\]]*\]')
CITIES = '\n    {"@type": "City", "name": "Dubai"},\n    {"@type": "City", "name": "Abu Dhabi"},\n    {"@type": "City", "name": "Sharjah"},\n    {"@type": "City", "name": "Ajman"},\n    {"@type": "City", "name": "Ras Al Khaimah"}\n   ]'
KITCHEN = ('We cook fresh in our Dubai kitchen and drive it to you, and confirm the delivery slot, minimum order and any delivery charge with your quote.',
           'We cook fresh in our Sheikh Zayed Road kitchen in Dubai and drive it to you, and confirm the lead time, delivery slot, minimum order and any delivery charge with your quote.')

def tpl_data(path):
    s = open(path + '/index.html').read()
    a = s.split('id="area"')[1]
    p = html.unescape(re.search(r'<p>(.*?)</p>', a, re.S).group(1))
    return dict(s=s, name=html.unescape(re.search(r'<h1>Catering in <em>(.*?)</em>', s).group(1)),
                slug=path.split('/')[1], note=p.split(' We cook fresh')[0],
                lms=[html.unescape(x) for x in re.findall(r'<span class="occ">📍 (.*?)</span>', a)])

def occ_links(prefix, items):
    return ' '.join(f'<a class="occ" href="{prefix}{sl}/">{html.escape(lb, quote=False)} →</a>' for sl, lb in items)

def to_em(s, E, other_link_depth=None):
    """Abu Dhabi page -> emirate E. On Ajman pages the existing 'Ajman' cross-link becomes Sharjah."""
    if E['name'] == 'Ajman':
        s = re.sub(r'href="((?:\.\./)+)ajman-catering/">Ajman</a>', r'href="\1sharjah-catering/">Sharjah</a>', s)
    s = s.replace('abu-dhabi-catering', E['dir']).replace('catering-abu-dhabi', 'catering-' + E['occ'])
    s = s.replace('Abu%20Dhabi', urllib.parse.quote(E['name'])).replace('Abu Dhabi', E['name']).replace('AE-AZ', E['geo'])
    return CITY_RUN.sub(lambda m: m.group(1) + CITIES, s, count=1)

pages, new_urls = {}, []

def community(E, c):
    slug, name, zk, kind, lms, note = c[:6]
    zone = E['zones'][zk]
    same = [x for x in E['data'] if x[2] == zk]
    i = same.index(c)
    sib = [(x[0], x[1]) for x in (same[i + 1:] + same[:i])][:8]  # rotate so each page links different neighbours
    T = tpl_data(TPL[kind]); s = T['s']
    s = PLACE_RUN.sub(lambda m: places([name] + lms), s, count=1)
    pairs = [(T['note'], note), (', '.join(T['lms'][:3]), ', '.join(lms[:3]))]
    pairs += [(f'📍 {o}</span>', f'📍 {n}</span>') for o, n in zip(T['lms'], lms + [''] * 9)]
    pairs += [(T['name'], name), (T['slug'] + '/', slug + '/')]
    s = swap(s, pairs)
    s = re.sub(r'<span class="occ">📍 </span>\s*', '', s)
    nb = occ_links('../', sib) + ' <a class="occ" href="../"><b>All Abu Dhabi areas</b> →</a>'
    s = re.sub(r'(Nearby areas · )[^<]*(</span>\s*</div>\s*<div class="occasions">).*?(</div>)',
               lambda m: m.group(1) + html.escape(zone, quote=False) + m.group(2) + ' ' + nb + ' ' + m.group(3), s, count=1, flags=re.S)
    s = to_em(s, E).replace(KITCHEN[0], KITCHEN[1])
    chk = re.sub(r'Nearby areas · .*?</div>\s*<div class="occasions">.*?</div>', '', s, flags=re.S)
    for o in [T['name'], T['note']] + T['lms']:
        if o in lms or o == name: continue
        for v in variants(o): assert v not in chk, (slug, 'leftover', v)
    return s

for key in ('shj', 'ajm'):
    E = EM[key]
    assert len({c[0] for c in E['data']}) == len(E['data'])
    for c in E['data']:
        p = f"{E['dir']}/{c[0]}/index.html"
        assert not os.path.exists(p), ('exists', p)
        pages[p] = community(E, c); new_urls.append(f"{SITE}{E['dir']}/{c[0]}/")

def all_list(names, last_and):
    return ', '.join(names[:-1]) + last_and + names[-1]

# ---------- Sharjah hub EN (from RAK hub)
E = EM['shj']
assert not os.path.exists('sharjah-catering/index.html')
s = open('ras-al-khaimah-catering/index.html').read()
s = PLACE_RUN.sub(lambda m: places([c[1] for c in SHJ]), s, count=1)
links = ' '.join(f'<a class="occ" href="{c[0]}/">📍 {html.escape(c[1], quote=False)}</a>' for c in SHJ)
s, n = re.subn(r'(?:<a class="occ" href="[a-z0-9-]+/">📍 [^<]*</a>\s*)+', links + ' ', s, count=1); assert n == 1
rak_all = re.search(r'All of Ras Al Khaimah, including [^."<]*', s).group(0)
s = swap(s, [
    (rak_all, 'All of Sharjah, including ' + all_list([c[1] for c in SHJ], ' and ')),
    ('From a family majlis in Al Qusaidat to a company iftar in RAKEZ', 'From a family majlis in Al Rahmaniya to a company iftar in SAIF Zone'),
    ('Do you cater offices and companies in RAK Free Zone (RAKEZ)?', 'Do you cater offices and companies in SAIF Zone and Hamriyah Free Zone?'),
    ('offices and factories in RAKEZ, Al Ghail, Khor Khwair and the industrial areas', 'offices, warehouses and factories in SAIF Zone, Hamriyah Free Zone and Sharjah Industrial Areas 1 to 18'),
    ('e.g. Al Qusaidat villa, hall in Al Hamra, RAK Free Zone (RAKEZ) office', 'e.g. Al Rahmaniya villa, hall in Al Majaz, SAIF Zone office'),
    ('Ras Al Khaimah', 'Sharjah'), ('ras-al-khaimah', 'sharjah'), ('AE-RK', 'AE-SH'), ('تموين رأس الخيمة', 'تموين الشارقة'),
])
s = CITY_RUN.sub(lambda m: m.group(1) + CITIES, s, count=1)
pages['sharjah-catering/index.html'] = s; new_urls.append(SITE + 'sharjah-catering/')

# ---------- Sharjah hub AR (from Arabic RAK hub)
s = open('ar/ras-al-khaimah-catering/index.html').read()
s = PLACE_RUN.sub(lambda m: places([c[1] for c in SHJ]), s, count=1)
ar_links = ' '.join(f'<a class="occ" href="../../sharjah-catering/{c[0]}/">📍 {c[6]}</a>' for c in SHJ)
s, n = re.subn(r'(?:<a class="occ" href="\.\./\.\./ras-al-khaimah-catering/[a-z0-9-]+/">📍 [^<]*</a>\s*)+', ar_links + ' ', s, count=1); assert n == 1
s, n = re.subn(r'كل رأس الخيمة، ومنها[^.<"]*', 'كل الشارقة، ومنها ' + '، '.join(c[6] for c in SHJ[:-1]) + ' و' + SHJ[-1][6], s); assert n >= 2
s = swap(s, [('لرأس الخيمة', 'للشارقة'), ('رأس الخيمة', 'الشارقة'), ('Ras Al Khaimah', 'Sharjah'), ('ras-al-khaimah', 'sharjah'), ('AE-RK', 'AE-SH')])
s = CITY_RUN.sub(lambda m: m.group(1) + CITIES, s, count=1)
pages['ar/sharjah-catering/index.html'] = s; new_urls.append(SITE + 'ar/sharjah-catering/')

# ---------- Occasion pages (from Abu Dhabi occasion pages, as RAK did)
for key in ('shj', 'ajm'):
    E = EM[key]; comm = [(c[0], c[1]) for c in E['data']]
    for o in OCC:
        p = f"{o}-catering-{E['occ']}/index.html"
        if os.path.exists(p): continue  # never overwrite
        s = open(f'{o}-catering-abu-dhabi/index.html').read()
        s = PLACE_RUN.sub(lambda m: places([c[1] for c in E['data'][:8]]), s, count=1)
        s = s.replace('Abu Dhabi, Yas, Saadiyat, Khalifa City and the rest of the city', E['spread'])
        s = to_em(s, E).replace(KITCHEN[0], KITCHEN[1])
        s = s.replace(' and the rest of the emirate. ' + KITCHEN[1][:KITCHEN[1].index(', and confirm')], ' and the rest of the emirate')  # template repeated the kitchen sentence
        s, n = re.subn(r'(?:<a class="occ" href="\.\./%s/[a-z0-9-]+/">[^<]*</a>\s*)+' % E['dir'], occ_links('../%s/' % E['dir'], comm) + ' ', s, count=1)
        assert n == 1, p
        pages[p] = s; new_urls.append(f"{SITE}{o}-catering-{E['occ']}/")

# ---------- Ajman hubs: inject community + occasion links in place of the plain area chips
def edit(f, fn): pages[f] = fn(pages.get(f) or open(f).read())
def ajm_hub_en(s):
    links = ' '.join(f'<a class="occ" href="{c[0]}/">📍 {html.escape(c[1], quote=False)}</a>' for c in AJM)
    occ = ' '.join(f'<a class="occ" href="../{o}-catering-ajman/">{lb} →</a>' for o, lb in zip(OCC, OCC_LB))
    s, n = re.subn(r'(?:<span class="occ">📍 [^<]*</span>\s*)+', links + ' </div> <div class="sec-head" style="margin-top:34px"><span class="kicker">Events we cater in Ajman</span></div> <div class="occasions"> ' + occ + ' ', s, count=1)
    assert n == 1
    return PLACE_RUN.sub(lambda m: places([c[1] for c in AJM]), s, count=1)
def ajm_hub_ar(s):
    links = ' '.join(f'<a class="occ" href="../../ajman-catering/{c[0]}/">📍 {c[6]}</a>' for c in AJM)
    s, n = re.subn(r'(?:<span class="occ">📍 [^<]*</span>\s*)+', links + ' ', s, count=1); assert n == 1
    return PLACE_RUN.sub(lambda m: places([c[1] for c in AJM]), s, count=1)
edit('ajman-catering/index.html', ajm_hub_en)
edit('ar/ajman-catering/index.html', ajm_hub_ar)

# ---------- wiring existing pages
def add_after(anchor, extra):
    def fn(s):
        assert s.count(anchor) == 1, anchor
        return s.replace(anchor, anchor + extra)
    return fn
edit('index.html', add_after('<li><a href="ras-al-khaimah-catering/">Catering in Ras Al Khaimah</a></li>', '\n          <li><a href="sharjah-catering/">Catering in Sharjah</a></li>'))
edit('catering/index.html', add_after('<a class="occ" href="../ras-al-khaimah-catering/"><b>Ras Al Khaimah</b> catering →</a>', '\n      <a class="occ" href="../sharjah-catering/"><b>Sharjah</b> catering →</a>'))
edit('abu-dhabi-catering/index.html', add_after('<a class="occ" href="../ras-al-khaimah-catering/"><b>Ras Al Khaimah catering</b> →</a>', ' <a class="occ" href="../sharjah-catering/"><b>Sharjah catering</b> →</a>'))
edit('dubai-catering-areas/index.html', add_after('· <a href="../ajman-catering/">Ajman</a>', ' · <a href="../sharjah-catering/">Sharjah</a>'))
for f in ('ar/catering/index.html', 'ar/abu-dhabi-catering/index.html', 'ar/ajman-catering/index.html'):
    edit(f, add_after('<a href="../ajman-catering/">تموين عجمان</a>', ' · <a href="../sharjah-catering/">تموين الشارقة</a>'))
for o in OCC:
    edit('catering-occasions/index.html', add_after(f'<a href="../{o}-catering-ras-al-khaimah/">Ras Al Khaimah →</a>',
         f' &nbsp; <a href="../{o}-catering-sharjah/">Sharjah →</a> &nbsp; <a href="../{o}-catering-ajman/">Ajman →</a>'))

# ---------- prune dead relative chip links on NEW pages only (template chips whose target has no Sharjah/Ajman twin)
newset = {p for p in pages if not os.path.exists(p)}
def resolve(page, href):
    h = href.split('#')[0].split('?')[0]
    p = os.path.normpath(h.lstrip('/') if h.startswith('/') else os.path.join(os.path.dirname(page), h))
    return p if '.' in os.path.basename(p) else os.path.join(p, 'index.html')
def exists(p): return os.path.exists(p) or p in pages
pruned = []
for p in newset:
    def keep(m):
        if exists(resolve(p, m.group(1))): return m.group(0)
        pruned.append((p, m.group(1))); return ''
    pages[p] = re.sub(r'<a class="occ" href="(\.\.?/[^"]*)"[^>]*>.*?</a>\s*', keep, pages[p], flags=re.S)

# ---------- self-checks
titles = {}
for p, s in pages.items():
    for blk in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        json.loads(blk)
        if p in newset: assert '&amp;' not in blk, (p, 'amp in json-ld')
    for href in re.findall(r'(?:href|src)="([^"#:][^"]*)"', s):
        if href.startswith(('http', 'mailto', 'tel', 'data:', '//')) or not re.fullmatch(r'[\w./%-]+(?:[?#].*)?', href): continue
        assert exists(resolve(p, href)), (p, 'dead link', href)
    t = re.search(r'<title>(.*?)</title>', s).group(1)
    assert t not in titles, ('dup title', p, titles.get(t)); titles[t] = p
    if p in newset:
        body = s.replace(CITIES, '')
        for bad in RAK_NAMES + ([] if p.endswith('sharjah-catering/index.html') else AD_NAMES):  # hubs link the Abu Dhabi hub on purpose
            assert not re.search(r'(?<![\w-])' + re.escape(bad) + r'(?![\w-])', body), (p, 'leftover', bad)
        ld = [q for blk in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S)
              for node in json.loads(blk)['@graph'] if node.get('@type') == 'FAQPage' for q in node['mainEntity']]
        assert len(ld) == len(re.findall(r'<details', s)) and len(ld) >= 5, (p, 'faq count', len(ld))
        assert 'wa.me/971556492370' in s and 'tel:+971556492370' in s, (p, 'contact')
for f in glob.glob('**/index.html', recursive=True):
    if f not in pages:
        t = re.search(r'<title>(.*?)</title>', open(f).read()).group(1)
        assert t not in titles, ('dup title', f, titles.get(t)); titles[t] = f

# ---------- write pages, sitemap, llms.txt, url list
for p, s in pages.items():
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True); open(p, 'w').write(s)
sm = open('sitemap.xml').read()
for u in (SITE + 'ajman-catering/', SITE + 'ar/ajman-catering/'):  # hubs changed today
    sm = re.sub(r'(<loc>%s</loc>\s*<lastmod>)[^<]*' % re.escape(u), r'\g<1>' + LASTMOD, sm)
add = ''.join(f'  <url>\n    <loc>{u}</loc>\n    <lastmod>{LASTMOD}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>\n' for u in new_urls if f'<loc>{u}</loc>' not in sm)
sm = sm.replace('</urlset>', add + '</urlset>')
xml.dom.minidom.parseString(sm.encode())  # must parse
open('sitemap.xml', 'w').write(sm)

def md_links(E): return ', '.join(f"[{c[1]}]({SITE}{E['dir']}/{c[0]}/)" for c in E['data'])
llms = open('llms.txt').read()
if '## Catering in Sharjah' not in llms:
    shj_sec = ('## Catering in Sharjah\n'
               'Shamiat caters halal Syrian and Levantine food across Sharjah: weddings and walima, majlis gatherings, Ramadan iftar, birthdays, home parties, office lunches and company events in the city centre, the suburbs and new communities (Aljada, Al Zahia, Tilal City, Muwaileh), the industrial areas and free zones (SAIF Zone, Hamriyah) and the central and east coast towns (Al Dhaid, Kalba, Khor Fakkan). Food is cooked fresh in the Sheikh Zayed Road kitchen in Dubai and driven to the venue. Lead time, minimum order and any delivery charge depend on the area and are confirmed with the quote. Catering enquiries: WhatsApp or call +971 55 649 2370.\n'
               f'- Hub (English): {SITE}sharjah-catering/ · Arabic: {SITE}ar/sharjah-catering/\n'
               f'- By occasion: wedding, office party, corporate event, iftar, birthday party, home party, e.g. {SITE}wedding-catering-sharjah/\n'
               f'- Sharjah community pages: {md_links(EM["shj"])}\n\n')
    llms = llms.replace('## Catering in Ajman\n', shj_sec + '## Catering in Ajman\n', 1)
    anchor = f'- English: {SITE}ajman-catering/ · Arabic: {SITE}ar/ajman-catering/\n'
    assert llms.count(anchor) == 1
    llms = llms.replace(anchor, anchor + f'- By occasion: wedding, office party, corporate event, iftar, birthday party, home party, e.g. {SITE}wedding-catering-ajman/\n'
                        f'- Ajman community pages: {md_links(EM["ajm"])}\n', 1)
    open('llms.txt', 'w').write(llms)

open('_gen/new-urls-2026-12-15.txt', 'w').write('\n'.join(new_urls) + '\n')
print('new pages', len(newset), '| sharjah comm', len(SHJ), '| ajman comm', len(AJM),
      '| occasion pages', sum(1 for u in new_urls if re.search(r'-catering-(sharjah|ajman)/$', u)),
      '| existing edited', sorted(set(pages) - newset))
print('pruned dead template chips (no Sharjah/Ajman twin page):', len(pruned))
print('sitemap urls', sm.count('<loc>'), '| new urls', len(new_urls), '| titles checked', len(titles))
print('SELF-CHECK OK')
