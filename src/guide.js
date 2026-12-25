// Passenger-facing study notes. All geometry in the rehearsal is schematic.
// Each row carries the same concept in English, Burmese, Korean and Thai.
const term = (en, my, ko, th) => ({ en, my, ko, th })
export const signs = [
  term('Departures', 'လေယာဉ်ထွက်ခွာရာ', '출발', 'ผู้โดยสารขาออก'),
  term('Arrivals', 'လေယာဉ်ဆိုက်ရောက်ရာ', '도착', 'ผู้โดยสารขาเข้า'),
  term('Check-in', 'ခရီးစဉ်စာရင်းသွင်းရန်', '체크인', 'เช็กอิน'),
  term('Bag drop', 'အိတ်အပ်ရန်', '수하물 위탁', 'จุดรับฝากสัมภาระ'),
  term('Security check', 'လုံခြုံရေးစစ်ဆေးရာ', '보안검색', 'จุดตรวจค้น'),
  term('Immigration', 'လူဝင်မှုကြီးကြပ်ရေး', '출입국 심사', 'ตรวจคนเข้าเมือง'),
  term('Passport control', 'နိုင်ငံကူးလက်မှတ် စစ်ဆေးရာ', '여권 심사', 'ตรวจหนังสือเดินทาง'),
  term('Boarding gates', 'လေယာဉ်တက်ရန် ဂိတ်များ', '탑승구', 'ประตูขึ้นเครื่อง'),
  term('Transfer', 'လေယာဉ်ပြောင်းစီးရန်', '환승', 'เปลี่ยนเครื่อง'),
  term('Baggage claim', 'အပ်ထားသောအိတ် ထုတ်ယူရန်', '수하물 찾는 곳', 'รับกระเป๋าสัมภาระ'),
  term('Customs', 'အကောက်ခွန်', '세관', 'ศุลกากร'),
  term('Exit', 'ထွက်ပေါက်', '출구', 'ทางออก'),
  term('Information', 'စုံစမ်းရန်', '안내', 'ประชาสัมพันธ์'),
  term('Elevator', 'ဓာတ်လှေကား', '엘리베이터', 'ลิฟต์'),
  term('Escalator', 'စက်လှေကား', '에스컬레이터', 'บันไดเลื่อน'),
  term('Airport train', 'လေဆိပ်ရထား', '공항철도', 'รถไฟเชื่อมท่าอากาศยาน'),
  term('Taxi', 'တက္ကစီ', '택시', 'แท็กซี่'),
  term('Bus', 'ဘတ်စ်ကား', '버스', 'รถโดยสารประจำทาง'),
  term('Restroom', 'သန့်စင်ခန်း', '화장실', 'ห้องน้ำ'),
]
export const phrases = [
  term(
    'Where do I check in for this flight?',
    'ဒီလေယာဉ်ခရီးစဉ်အတွက် ဘယ်ကောင်တာမှာ စာရင်းသွင်းရမလဲ။',
    '이 항공편 체크인 카운터는 어디예요?',
    'เที่ยวบินนี้ต้องเช็กอินที่เคาน์เตอร์ไหน',
  ),
  term(
    'Where is international departures?',
    'နိုင်ငံတကာ လေယာဉ်ထွက်ခွာရာနေရာက ဘယ်မှာလဲ။',
    '국제선 출발장은 어디예요?',
    'อาคารผู้โดยสารขาออกระหว่างประเทศไปทางไหน',
  ),
  term(
    'Where should I go after check-in?',
    'စာရင်းသွင်းပြီးရင် ဘယ်ကိုသွားရမလဲ။',
    '체크인 후 어디로 가야 하나요?',
    'เช็กอินแล้วต้องไปที่ไหนต่อ',
  ),
  term(
    'Where is my boarding gate?',
    'လေယာဉ်တက်ရမယ့် ဂိတ်က ဘယ်မှာလဲ။',
    '제 탑승구는 어디예요?',
    'ประตูขึ้นเครื่องของเที่ยวบินนี้อยู่ที่ไหน',
  ),
  term(
    'Has my gate changed?',
    'လေယာဉ်တက်ရမယ့် ဂိတ် ပြောင်းသွားပါသလား။',
    '제 탑승구가 바뀌었나요?',
    'เที่ยวบินนี้เปลี่ยนประตูขึ้นเครื่องหรือเปล่า',
  ),
  term(
    'Where can I collect my bag?',
    'အပ်ထားတဲ့အိတ် ဘယ်မှာပြန်ယူရမလဲ။',
    '맡긴 짐은 어디에서 찾나요?',
    'รับกระเป๋าที่โหลดไว้ได้ที่ไหน',
  ),
  term(
    'My bag has not arrived.',
    'အပ်ထားတဲ့အိတ် ရောက်မလာသေးပါဘူး။',
    '맡긴 짐이 아직 안 나왔어요.',
    'กระเป๋าที่โหลดไว้ยังไม่มา',
  ),
  term(
    'Please help me find immigration.',
    'လူဝင်မှုကြီးကြပ်ရေးကို သွားတဲ့လမ်း ပြပေးပါ။',
    '입국 심사대 가는 길을 알려 주세요.',
    'ช่วยบอกทางไปจุดตรวจคนเข้าเมืองหน่อยได้ไหม',
  ),
  term(
    'Where is the airport train station?',
    'လေဆိပ်ရထားဘူတာက ဘယ်မှာလဲ။',
    '공항철도역은 어디예요?',
    'สถานีรถไฟสนามบินอยู่ที่ไหน',
  ),
  term(
    'Can you show me where to go?',
    'ဘယ်ကိုသွားရမလဲ လမ်းပြပေးလို့ရမလား။',
    '어디로 가야 하는지 알려 주시겠어요?',
    'ช่วยชี้ทางให้หน่อยได้ไหม',
  ),
  term(
    'Where is the official taxi queue?',
    'တရားဝင်တက္ကစီ တန်းစီရမယ့်နေရာက ဘယ်မှာလဲ။',
    '공식 택시 승강장은 어디예요?',
    'จุดขึ้นแท็กซี่ของสนามบินอยู่ที่ไหน',
  ),
  term(
    'Is there a route with a lift?',
    'ဓာတ်လှေကားနဲ့ သွားလို့ရတဲ့လမ်း ရှိပါသလား။',
    '엘리베이터로 가는 길이 있나요?',
    'มีทางที่ใช้ลิฟต์ได้ไหม',
  ),
  term(
    'Do I need to take the shuttle train?',
    'အဆောက်အအုံကြား ပြေးဆွဲတဲ့ရထား စီးရမလား။',
    '셔틀트레인을 타야 하나요?',
    'ต้องนั่งรถไฟเชื่อมระหว่างอาคารไหม',
  ),
  term(
    'I need help with a customs declaration.',
    'အကောက်ခွန်ကြေညာဖို့ ကူညီပေးပါ။',
    '세관 신고를 도와주세요.',
    'ช่วยแนะนำวิธีสำแดงสิ่งของที่ศุลกากรหน่อยได้ไหม',
  ),
]
const icn = 'https://www.airport.kr/ap_en/'
const bkk = 'https://suvarnabhumi.airportthai.co.th/service/airport-guide/detail/'
const sources = {
  ICN: {
    departureBoard: icn + '1396/subview.do',
    arrivalBoard: icn + '1399/subview.do',
    depart: icn + '1412/subview.do',
    security: icn + '1432/subview.do',
    arrive: icn + '1439/subview.do',
    transport: icn + '1512/subview.do',
    entry: 'https://www.e-arrivalcard.go.kr/portal/guide/eacGuide.do?locale=E',
  },
  BKK: {
    departureBoard: 'https://suvarnabhumi.airportthai.co.th/flight?type=d',
    arrivalBoard: 'https://suvarnabhumi.airportthai.co.th/flight?type=a',
    depart: bkk + 'Departure_Procedure_MTB',
    security: bkk + 'GuidelinesforLAGs_BKK',
    gate: bkk + 'Dep_Sat1toMTB',
    satellite: bkk + 'Arrival_SAT1toMTB',
    arrive: bkk + 'Arrival_MTB',
    transport: bkk + 'Transportation_BKK?lang=en',
    entry: 'https://tdac.immigration.go.th/manual/en/faq.html',
  },
}

// A row is [title, action, prepare, cue, done, detail]. Airport-specific lines share the same step IDs.
function english(k) {
  return [
    [
      'Entrance',
      k
        ? 'Confirm Terminal 1 on your ticket. Follow Departures to Level 3.'
        : 'Go to Level 4 in the main terminal. Follow the international departures signs.',
      'Passport and booking',
      'Departures',
      'In the departures hall',
      k
        ? 'Arriving by train? Follow Terminal 1 signs from the transport center. From the curb, confirm your terminal before entering.'
        : 'From rail, bus or taxi, follow Departures to the check-in hall. Ask for a lift if you need a step-free route.',
    ],
    [
      'Flight display',
      'Find your flight number. Match the destination and local time, then read the check-in row.',
      'Flight number and time',
      'Departures board',
      'Counter confirmed',
      'The counter and boarding gate are different. If the counter is blank, check again or ask the airline. Never guess from another flight.',
    ],
    [
      'Check-in',
      'Join the correct queue. Show your passport, drop checked bags and keep the receipt.',
      'Passport, booking and entry documents',
      'Check-in or bag drop',
      'Boarding pass in hand',
      'Check the destination code on the bag tag. Confirm the boarding time and ask if any further bag checks or declarations are needed.',
    ],
    [
      'Security',
      'Show your boarding pass and passport. Follow staff instructions for trays and electronics.',
      'Boarding pass and passport',
      'Security check',
      'All belongings collected',
      'For ordinary cabin liquids, use containers of 100 mL or less in one clear, resealable 1 L bag per person. Ask about medicine and infant supplies.',
    ],
    [
      'Passport control',
      'Use the departure lane indicated for your passport. Wait until called forward.',
      'Passport and boarding pass',
      'Departure immigration',
      'Cleared by immigration',
      'Use automatic gates only if eligible. Ask an officer if unsure. Finish landside tasks before entering the controlled area.',
    ],
    [
      'Boarding gate',
      'Recheck the flight and gate on a screen. Match the gate display and listen for your group.',
      'Boarding pass and passport',
      'Boarding gates',
      'Ready to board',
      k
        ? 'Gates 1–50 are in T1. For gates 101–132, confirm before taking the one-way concourse shuttle. Ask staff about any change.'
        : 'Only for gates S101–S128, follow SAT-1 signs to the APM train. At SAT-1, go up to Level 3. Confirm the gate before boarding the train.',
    ],
    [
      'Arrival gate',
      'Check your seat area for belongings. Follow Arrivals if this is your destination.',
      'Passport and cabin bags',
      'Arrivals',
      'Off the aircraft',
      'Transfer signs are for continuing flights. If you have another flight or arrive by bus, ask staff which path to use.',
    ],
    [
      'Arrivals corridor',
      k
        ? 'Follow Arrivals on Level 2. From the separate concourse, take the shuttle to the terminal.'
        : 'Follow Arrivals. From SAT-1, go down to B2 and take the APM train to the main terminal.',
      'Passport and entry documents',
      'Arrivals / Immigration',
      'At the arrival hall',
      k
        ? 'Follow any required health or quarantine checks before immigration. Confirm the terminal with staff.'
        : 'Go to Level 2 in the main terminal for immigration. If you already arrived there, skip the satellite train.',
    ],
    [
      'Immigration',
      k
        ? 'Join the entry lane for your passport and status. Present documents when called.'
        : 'Use the correct passport lane. Complete any required quarantine checks before baggage claim.',
      'Passport and required entry records',
      'Immigration',
      'Cleared for entry',
      k
        ? 'Before travel, check visa, K-ETA and e-Arrival Card requirements for your status. Use an automated lane only if eligible.'
        : 'Before travel, check visa and Thailand Digital Arrival Card (TDAC) requirements. Use the local arrival date. A TDAC does not grant a visa.',
    ],
    [
      'Baggage claim',
      k
        ? 'Go to Level 1. Match the flight to the belt on the screen, then check the tag on your bag.'
        : 'Match your flight number to the carousel on the screen. Check the tag before taking a bag.',
      'Baggage receipt',
      'Baggage claim',
      'Bags collected or reported',
      'If a bag is missing or damaged, report it to your airline before leaving the baggage area. If you checked no bags, continue to customs.',
    ],
    [
      'Customs',
      'Follow customs signs and declare goods as required. If unsure, ask before exiting.',
      'Declaration and receipts if needed',
      'Customs / Exit',
      'In the public hall',
      'Check that you have all your bags and documents. You may be unable to return to the baggage area after leaving.',
    ],
    [
      'Ground transport',
      k
        ? 'For the airport train, follow signs to the B1 transport center. Check taxis and buses in Arrivals.'
        : 'After midnight, follow Taxi to Level 1. Official taxis run 24 hours between doors 4 and 7.',
      'Destination and payment method',
      'Train / Taxi / Bus',
      'Transport confirmed',
      k
        ? 'Check departures for your destination at the time you exit. If a connection is unclear, ask at the airport information desk.'
        : 'The airport lists rail service on B1 from 05:30 to midnight. Check the last departure when you exit. Follow official taxi queue signs at the inner curb.',
    ],
  ]
}

export function getSteps(airport, arrival, lang = 'en') {
  const source = sources[airport]
  if (!source) throw new Error('Unknown airport')
  const content = (translations[lang] || english)(airport === 'ICN')
  const urls = arrival
    ? [
        source.arrive,
        source.satellite || source.arrive,
        source.entry,
        source.arrivalBoard,
        source.arrive,
        source.transport,
      ]
    : [
        source.depart,
        source.departureBoard,
        source.depart,
        source.security,
        source.depart,
        source.gate || source.depart,
      ]
  return (arrival ? content.slice(6) : content.slice(0, 6)).map(
    ([title, action, prepare, cue, done, detail], i) => ({
      title,
      action,
      prepare,
      cue,
      done,
      detail,
      source: urls[i],
    }),
  )
}
const translations = { en: english }

translations.ko = function korean(k) {
  return [
    [
      '터미널 입구',
      k
        ? '항공권에서 제1터미널인지 확인하고 3층 출발장으로 가세요.'
        : '주 터미널 4층의 국제선 출발장으로 가세요.',
      '여권과 예약 내역',
      '출발',
      '출발장 도착',
      k
        ? '공항철도를 이용했다면 교통센터에서 제1터미널 표지판을 따라가세요. 차에서 내렸다면 터미널 번호를 확인하세요.'
        : '기차, 버스 또는 택시에서 내려 출발 표지판을 따라가세요. 계단이 불편하면 엘리베이터 위치를 문의하세요.',
    ],
    [
      '운항 안내판',
      '편명, 목적지, 현지 출발 시각을 대조하고 체크인 카운터를 찾으세요.',
      '편명과 출발 시각',
      '출발편 안내판',
      '카운터 확인',
      '체크인 카운터와 탑승구는 달라요. 카운터가 아직 표시되지 않으면 나중에 다시 확인하거나 항공사에 문의하세요.',
    ],
    [
      '체크인',
      '해당 줄에서 기다린 뒤 여권을 보여 주세요. 짐을 맡기고 수하물 표를 보관하세요.',
      '여권, 예약 내역, 입국 서류',
      '체크인 또는 수하물 위탁',
      '탑승권 수령',
      '수하물 표의 목적지 공항 코드를 확인하세요. 탑승 시각을 확인하고 추가 수하물 검사나 신고가 필요한지 물어보세요.',
    ],
    [
      '보안검색',
      '탑승권과 여권을 제시하고 검색대 직원의 안내에 따라 소지품과 전자기기를 준비하세요.',
      '탑승권과 여권',
      '보안검색',
      '소지품 모두 수령',
      '일반 액체류는 용기당 100mL 이하로 1인당 투명한 1L 지퍼백 한 개에 넣으세요. 의약품이나 유아용품은 직원에게 문의하세요.',
    ],
    [
      '출국 심사',
      '여권에 맞는 출국 심사 줄을 선택하고 순서를 기다리세요.',
      '여권과 탑승권',
      '출국 심사',
      '출국 심사 완료',
      '자동출입국 심사는 이용 대상자만 사용할 수 있어요. 모르면 직원에게 문의하세요. 일반구역에서 할 일은 미리 마치세요.',
    ],
    [
      '탑승구',
      '안내판에서 편명과 탑승구를 다시 확인하세요. 탑승구 화면을 확인하고 탑승 순서를 기다리세요.',
      '탑승권과 여권',
      '탑승구',
      '탑승 준비 완료',
      k
        ? '1~50번은 제1터미널에 있어요. 101~132번은 탑승동행 셔틀트레인을 타세요. 되돌아올 수 없으니 탑승 전에 꼭 확인하세요.'
        : 'S101~S128번일 때만 SAT-1 표지판을 따라 APM 열차를 타고 도착 후 3층으로 올라가세요. 열차를 타기 전에 탑승구를 확인하세요.',
    ],
    [
      '도착 게이트',
      '좌석 주변에 두고 내린 물건이 없는지 확인하세요. 최종 목적지라면 도착 표지판을 따라가세요.',
      '여권과 휴대 수하물',
      '도착',
      '항공기에서 내림',
      '환승 표지판은 다른 항공편으로 갈아타는 승객을 위한 거예요. 연결편이 있거나 버스로 도착했다면 직원에게 길을 물어보세요.',
    ],
    [
      '입국 통로',
      k
        ? '2층 도착 표지판을 따라가세요. 탑승동에 도착했다면 터미널행 셔틀트레인을 타세요.'
        : '도착 표지판을 따라가세요. SAT-1에 도착했다면 지하 2층에서 주 터미널행 APM 열차를 타세요.',
      '여권과 입국 서류',
      '도착 / 입국 심사',
      '입국장 도착',
      k
        ? '입국 심사 전에 필요한 검역 절차를 따르세요. 도착 터미널을 직원에게 확인하세요.'
        : '주 터미널 2층에서 입국 심사를 받으세요. 주 터미널로 바로 도착했다면 APM을 타지 않아도 돼요.',
    ],
    [
      '입국 심사',
      k
        ? '여권과 체류 자격에 맞는 줄에 서서 차례가 되면 서류를 제시하세요.'
        : '여권에 맞는 입국 심사 줄에 서세요. 짐을 찾기 전에 필요한 검역 절차를 따르세요.',
      '여권과 필요한 입국 서류',
      '입국 심사',
      '입국 심사 완료',
      k
        ? '출발 전에 비자, K-ETA, 전자입국신고서가 필요한지 확인하세요. 대상자만 자동출입국 심사를 이용하세요.'
        : '출발 전에 비자와 태국 디지털 입국신고서(TDAC)가 필요한지 확인하세요. 현지 도착일을 입력하세요. TDAC는 비자를 대신하지 않아요.',
    ],
    [
      '수하물 찾기',
      k
        ? '1층으로 이동하세요. 안내판에서 편명과 수하물 수취대 번호를 찾아 짐표를 확인하세요.'
        : '안내판에서 편명에 맞는 수하물 수취대 번호를 찾고 짐표를 확인하세요.',
      '수하물 표',
      '수하물 찾는 곳',
      '수하물 수령 또는 신고',
      '짐이 나오지 않거나 파손됐다면 수하물 구역을 나가기 전에 항공사에 신고하세요. 맡긴 짐이 없으면 세관으로 가세요.',
    ],
    [
      '세관',
      '세관 표지판을 따라가서 신고할 물품이 있으면 신고하세요. 불확실하면 나가기 전에 문의하세요.',
      '필요시 신고서와 영수증',
      '세관 / 출구',
      '일반구역 도착',
      '짐과 서류를 모두 챙겼는지 확인하세요. 밖으로 나가면 수하물 구역에 다시 들어가기 어려울 수 있어요.',
    ],
    [
      '공항 교통',
      k
        ? '공항철도는 교통센터 지하 1층으로 가세요. 택시와 버스는 도착장 안내를 확인하세요.'
        : '자정이 지나면 택시 표지판을 따라 1층으로 가세요. 4~7번 출입구 사이에서 24시간 운영해요.',
      '목적지와 결제 수단',
      '철도 / 택시 / 버스',
      '교통편 확인',
      k
        ? '도착장을 나올 때 목적지로 가는 교통편의 출발 시각을 확인하세요. 잘 모르겠으면 안내 데스크에 문의하세요.'
        : '공항 안내 기준 지하 1층 철도는 05:30~24:00에 운행해요. 막차를 확인하세요. 택시는 안쪽 승차장의 공식 대기 줄을 이용하세요.',
    ],
  ]
}

translations.th = function thai(k) {
  return [
    [
      'ทางเข้า',
      k
        ? 'ตรวจสอบว่าตั๋วระบุอาคาร 1 แล้วตามป้ายขาออกไปชั้น 3'
        : 'ไปชั้น 4 อาคารผู้โดยสารหลัก ตามป้ายขาออกระหว่างประเทศ',
      'หนังสือเดินทางและข้อมูลการจอง',
      'ผู้โดยสารขาออก',
      'ถึงโถงขาออกแล้ว',
      k
        ? 'ถ้ามารถไฟ ให้ตามป้ายอาคาร 1 จากศูนย์การเดินทาง ถ้ามารถยนต์ ให้ดูหมายเลขอาคารก่อนเข้า'
        : 'เมื่อลงจากรถไฟ รถโดยสาร หรือแท็กซี่ ให้ตามป้ายขาออกไปจุดเช็กอิน หากต้องการเลี่ยงบันได ให้ถามหาลิฟต์',
    ],
    [
      'จอเที่ยวบิน',
      'หาเลขเที่ยวบิน ตรวจปลายทางและเวลาท้องถิ่น แล้วดูแถวเคาน์เตอร์เช็กอิน',
      'เลขเที่ยวบินและเวลาออก',
      'จอเที่ยวบินขาออก',
      'ทราบเคาน์เตอร์แล้ว',
      'เคาน์เตอร์เช็กอินกับประตูขึ้นเครื่องอยู่คนละจุด ถ้ายังไม่ขึ้นข้อมูลให้ดูอีกครั้งหรือถามสายการบิน อย่าใช้ข้อมูลของเที่ยวบินอื่น',
    ],
    [
      'เช็กอิน',
      'เข้าแถวให้ถูก ยื่นหนังสือเดินทาง โหลดกระเป๋า และเก็บใบรับสัมภาระไว้',
      'หนังสือเดินทาง ข้อมูลการจอง และเอกสารเข้าประเทศ',
      'เช็กอิน / โหลดกระเป๋า',
      'ได้รับบัตรขึ้นเครื่องแล้ว',
      'ดูรหัสสนามบินปลายทางบนป้ายกระเป๋า ตรวจเวลาขึ้นเครื่อง และถามว่าต้องรอตรวจกระเป๋าหรือสำแดงสิ่งของเพิ่มเติมไหม',
    ],
    [
      'ตรวจความปลอดภัย',
      'แสดงบัตรขึ้นเครื่องและหนังสือเดินทาง ทำตามคำแนะนำเรื่องถาดและอุปกรณ์อิเล็กทรอนิกส์',
      'บัตรขึ้นเครื่องและหนังสือเดินทาง',
      'จุดตรวจค้น',
      'เก็บของครบแล้ว',
      'ของเหลวทั่วไปที่นำขึ้นเครื่องต้องใส่ภาชนะขนาดไม่เกิน 100 มล. ต่อชิ้น รวมในถุงใสปิดซ้ำได้ขนาด 1 ลิตร คนละหนึ่งถุง สอบถามเรื่องยาและของใช้เด็กกับเจ้าหน้าที่',
    ],
    [
      'ตรวจหนังสือเดินทาง',
      'เข้าช่องตรวจขาออกตามประเภทหนังสือเดินทาง แล้วรอเจ้าหน้าที่เรียก',
      'หนังสือเดินทางและบัตรขึ้นเครื่อง',
      'ตรวจคนเข้าเมืองขาออก',
      'ผ่านการตรวจแล้ว',
      'ใช้ช่องอัตโนมัติเมื่อมีสิทธิ์เท่านั้น ถ้าไม่แน่ใจให้ถามเจ้าหน้าที่ ทำธุระในพื้นที่สาธารณะให้เสร็จก่อนเข้าไป',
    ],
    [
      'ประตูขึ้นเครื่อง',
      'ตรวจเที่ยวบินและประตูอีกครั้ง เทียบกับจอหน้าประตู แล้วฟังประกาศเรียกกลุ่มของคุณ',
      'บัตรขึ้นเครื่องและหนังสือเดินทาง',
      'ประตูขึ้นเครื่อง',
      'พร้อมขึ้นเครื่อง',
      k
        ? 'ประตู 1–50 อยู่อาคาร 1 ถ้าเป็นประตู 101–132 ให้ตรวจสอบก่อนขึ้นรถไฟไปอาคารเทียบเครื่องบิน เพราะย้อนกลับไม่ได้'
        : 'เฉพาะประตู S101–S128 ให้ตามป้าย SAT-1 ไปขึ้นรถไฟ APM แล้วขึ้นชั้น 3 เมื่อถึง SAT-1 ยืนยันประตูก่อนขึ้นรถไฟ',
    ],
    [
      'จุดลงเครื่อง',
      'ตรวจของรอบที่นั่ง ถ้าลงที่นี่เป็นจุดหมายสุดท้าย ให้ตามป้ายขาเข้า',
      'หนังสือเดินทางและกระเป๋าถือ',
      'ผู้โดยสารขาเข้า',
      'ลงจากเครื่องแล้ว',
      'ป้ายเปลี่ยนเครื่องสำหรับผู้ที่ต่อเที่ยวบิน หากมีเที่ยวบินต่อหรือนั่งรถบัสมาจากเครื่อง ให้สอบถามทางจากเจ้าหน้าที่',
    ],
    [
      'ทางเดินขาเข้า',
      k
        ? 'ตามป้ายขาเข้าชั้น 2 หากลงที่อาคารเทียบเครื่องบินแยก ให้ขึ้นรถไฟไปอาคารผู้โดยสาร'
        : 'ตามป้ายขาเข้า หากลงที่ SAT-1 ให้ไปชั้น B2 แล้วขึ้นรถไฟ APM ไปอาคารหลัก',
      'หนังสือเดินทางและเอกสารเข้าประเทศ',
      'ขาเข้า / ตรวจคนเข้าเมือง',
      'ถึงโถงขาเข้าแล้ว',
      k
        ? 'ทำตามขั้นตอนตรวจสุขภาพหรือกักกันโรคที่กำหนดก่อนตรวจคนเข้าเมือง สอบถามเจ้าหน้าที่เพื่อยืนยันอาคาร'
        : 'ไปตรวจคนเข้าเมืองที่ชั้น 2 อาคารหลัก หากลงเครื่องที่อาคารหลักอยู่แล้ว ไม่ต้องนั่งรถไฟ APM',
    ],
    [
      'ตรวจคนเข้าเมือง',
      k
        ? 'เลือกช่องตามหนังสือเดินทางและสถานะการเข้าเมือง ยื่นเอกสารเมื่อถึงคิว'
        : 'เลือกช่องตามหนังสือเดินทาง หากต้องผ่านด่านกักกัน ให้ดำเนินการก่อนรับกระเป๋า',
      'หนังสือเดินทางและเอกสารที่จำเป็น',
      'ตรวจคนเข้าเมือง',
      'ผ่านการตรวจเข้าเมืองแล้ว',
      k
        ? 'ก่อนเดินทาง ตรวจว่าต้องใช้วีซ่า K-ETA หรือบัตรขาเข้าอิเล็กทรอนิกส์หรือไม่ ใช้ช่องอัตโนมัติเมื่อมีสิทธิ์เท่านั้น'
        : 'ตรวจว่าต้องมีวีซ่าหรือกรอกบัตรขาเข้าดิจิทัล (TDAC) ก่อนเดินทางหรือไม่ ใช้วันที่ถึงตามเวลาไทย TDAC ใช้แทนวีซ่าไม่ได้',
    ],
    [
      'รับกระเป๋า',
      k
        ? 'ลงชั้น 1 ดูจอหาเลขสายพานตามเที่ยวบิน แล้วตรวจป้ายกระเป๋า'
        : 'ดูจอหาเลขสายพานตามเที่ยวบิน แล้วตรวจป้ายก่อนรับกระเป๋า',
      'ใบรับสัมภาระ',
      'รับกระเป๋าสัมภาระ',
      'รับกระเป๋าหรือแจ้งปัญหาแล้ว',
      'หากกระเป๋าหายหรือเสียหาย ให้แจ้งสายการบินก่อนออกจากพื้นที่รับกระเป๋า ถ้าไม่ได้โหลดกระเป๋าให้ไปศุลกากรได้เลย',
    ],
    [
      'ศุลกากร',
      'ตามป้ายศุลกากรและสำแดงสิ่งของตามที่กำหนด หากไม่แน่ใจให้ถามก่อนออก',
      'ใบสำแดงและใบเสร็จหากจำเป็น',
      'ศุลกากร / ทางออก',
      'ถึงโถงสาธารณะแล้ว',
      'ตรวจว่ามีกระเป๋าและเอกสารครบ ออกจากพื้นที่รับกระเป๋าแล้วอาจกลับเข้าไปไม่ได้',
    ],
    [
      'เดินทางต่อ',
      k
        ? 'รถไฟสนามบินอยู่ชั้น B1 ของศูนย์การเดินทาง ดูป้ายแท็กซี่และรถโดยสารในโถงขาเข้า'
        : 'หลังเที่ยงคืนให้ตามป้ายแท็กซี่ไปชั้น 1 ระหว่างประตู 4–7 มีแท็กซี่สนามบินตลอด 24 ชั่วโมง',
      'จุดหมายและวิธีชำระเงิน',
      'รถไฟ / แท็กซี่ / รถโดยสาร',
      'ยืนยันการเดินทางแล้ว',
      k
        ? 'เมื่อออกมาถึง ให้ตรวจเวลาเที่ยวรถไปยังจุดหมาย หากไม่แน่ใจให้สอบถามประชาสัมพันธ์'
        : 'สนามบินแจ้งเวลารถไฟชั้น B1 ไว้ที่ 05:30–24:00 น. ตรวจเวลาเที่ยวสุดท้ายอีกครั้ง หากใช้แท็กซี่ ให้เข้าคิวที่จุดทางการริมทางด้านใน',
    ],
  ]
}

translations.my = function burmese(k) {
  return [
    [
      'အဝင်ပေါက်',
      k
        ? 'လက်မှတ်မှာ Terminal 1 လို့ ရေးထားတာ သေချာရင် Departures ဆိုင်းဘုတ်အတိုင်း ၃ ထပ်ကို သွားပါ။'
        : 'ပင်မအဆောက်အအုံ ၄ ထပ်က နိုင်ငံတကာ လေယာဉ်ထွက်ခွာရာကို သွားပါ။',
      'နိုင်ငံကူးလက်မှတ်နဲ့ လေယာဉ်လက်မှတ်',
      'လေယာဉ်ထွက်ခွာရာ',
      'ထွက်ခွာခန်းမကို ရောက်ပြီ',
      k
        ? 'ရထားနဲ့လာရင် ဘူတာကနေ Terminal 1 ဆိုင်းဘုတ်အတိုင်း သွားပါ။ ကားနဲ့လာရင် အထဲမဝင်ခင် အဆောက်အအုံနံပါတ်ကို စစ်ပါ။'
        : 'ရထား၊ ဘတ်စ်ကား၊ တက္ကစီပေါ်က ဆင်းပြီးရင် Departures ဆိုင်းဘုတ်အတိုင်း သွားပါ။ လှေကားမတက်ချင်ရင် ဓာတ်လှေကားရှိတဲ့နေရာကို မေးပါ။',
    ],
    [
      'ခရီးစဉ်ပြဘုတ်',
      'ခရီးစဉ်နံပါတ်ကို ရှာပါ။ သွားမယ့်မြို့နဲ့ ဒေသစံတော်ချိန်ကို တိုက်စစ်ပြီး ကောင်တာအတန်းကို ကြည့်ပါ။',
      'ခရီးစဉ်နံပါတ်နဲ့ ထွက်ခွာချိန်',
      'ထွက်ခွာမယ့် ခရီးစဉ်ပြဘုတ်',
      'ကောင်တာသိပြီ',
      'စာရင်းသွင်းရမယ့် ကောင်တာနဲ့ လေယာဉ်တက်ရမယ့် ဂိတ်က မတူပါဘူး။ ကောင်တာမပြသေးရင် ခဏနေ ပြန်ကြည့်ပါ ဒါမှမဟုတ် လေကြောင်းလိုင်းဝန်ထမ်းကို မေးပါ။',
    ],
    [
      'စာရင်းသွင်းရန်',
      'ကိုယ့်ကောင်တာမှာ တန်းစီပြီး နိုင်ငံကူးလက်မှတ်ပြပါ။ အိတ်အပ်ပြီးရင် ပြေစာသိမ်းထားပါ။',
      'နိုင်ငံကူးလက်မှတ်၊ လေယာဉ်လက်မှတ်နဲ့ ပြည်ဝင်ခွင့်စာရွက်စာတမ်းတွေ',
      'စာရင်းသွင်းရန် / အိတ်အပ်ရန်',
      'လေယာဉ်တက်ခွင့်ကတ် ရပြီ',
      'အိတ်တံဆိပ်ပေါ်က ခရီးဆုံးလေဆိပ်ကုဒ်ကို စစ်ပါ။ လေယာဉ်တက်ရမယ့်အချိန်၊ အိတ်ထပ်စစ်ဖို့နဲ့ အကောက်ခွန်ကြေညာဖို့ လိုမလို မေးပါ။',
    ],
    [
      'လုံခြုံရေးစစ်ဆေးရန်',
      'လေယာဉ်တက်ခွင့်ကတ်နဲ့ နိုင်ငံကူးလက်မှတ်ပြပါ။ ပစ္စည်းတွေကို ဝန်ထမ်းပြောတဲ့အတိုင်း ဗန်းထဲထည့်ပါ။',
      'လေယာဉ်တက်ခွင့်ကတ်နဲ့ နိုင်ငံကူးလက်မှတ်',
      'လုံခြုံရေးစစ်ဆေးရာ',
      'ပစ္စည်းအားလုံး ပြန်ယူပြီးပြီ',
      'ပုံမှန်အရည်တွေကို တစ်ဘူး 100 mL ထက်မကြီးတဲ့ဘူးတွေမှာ ထည့်ပါ။ တစ်ယောက်ကို ဇစ်ပိတ်လို့ရတဲ့ 1 L အကြည်အိတ်တစ်လုံးထဲ စုပြီးထည့်ပါ။ ဆေးနဲ့ ကလေးသုံးပစ္စည်းတွေအတွက် ဝန်ထမ်းကို မေးပါ။',
    ],
    [
      'အထွက် လဝက',
      'ကိုယ့်နိုင်ငံကူးလက်မှတ်အတွက် သတ်မှတ်ထားတဲ့အတန်းမှာ တန်းစီပါ။ ခေါ်တဲ့အထိ စောင့်ပါ။',
      'နိုင်ငံကူးလက်မှတ်နဲ့ လေယာဉ်တက်ခွင့်ကတ်',
      'ပြည်ပထွက်ခွာခွင့် စစ်ဆေးရာ',
      'အထွက် စစ်ဆေးပြီးပြီ',
      'အသုံးပြုခွင့်ရှိမှ အလိုအလျောက်စစ်ဆေးတဲ့ဂိတ်ကို သုံးပါ။ မသေချာရင် ဝန်ထမ်းကို မေးပါ။ အပြင်ဘက်မှာ လုပ်စရာရှိတာ အရင်လုပ်ထားပါ။',
    ],
    [
      'လေယာဉ်တက်ဂိတ်',
      'ဘုတ်ပေါ်က ခရီးစဉ်နံပါတ်နဲ့ ဂိတ်ကို ထပ်စစ်ပါ။ ဂိတ်ရှေ့က စာနဲ့တိုက်ကြည့်ပြီး ကိုယ့်အဖွဲ့ကိုခေါ်တဲ့အခါ တန်းစီပါ။',
      'လေယာဉ်တက်ခွင့်ကတ်နဲ့ နိုင်ငံကူးလက်မှတ်',
      'လေယာဉ်တက်ဂိတ်များ',
      'လေယာဉ်တက်ဖို့ အသင့်ဖြစ်ပြီ',
      k
        ? 'ဂိတ် 1–50 က T1 မှာပါ။ 101–132 ဆိုရင် ဂိတ်ကို အတည်ပြုပြီးမှ တခြားဂိတ်ဆောင်ကိုသွားတဲ့ ရထားစီးပါ။ စီးပြီးရင် ပြန်လာလို့မရပါဘူး။'
        : 'ဂိတ် S101–S128 ဆိုမှ SAT-1 ဆိုင်းဘုတ်အတိုင်းသွားပြီး APM ရထားစီးပါ။ SAT-1 ရောက်ရင် ၃ ထပ်ကို တက်ပါ။ ရထားမစီးခင် ဂိတ်အတည်ပြုပါ။',
    ],
    [
      'လေယာဉ်ဆင်းဂိတ်',
      'ထိုင်ခုံနားမှာ ပစ္စည်းမကျန်ခဲ့အောင် စစ်ပါ။ ဒီမှာခရီးဆုံးရင် Arrivals ဆိုင်းဘုတ်အတိုင်း သွားပါ။',
      'နိုင်ငံကူးလက်မှတ်နဲ့ လက်ဆွဲအိတ်',
      'ဆိုက်ရောက်ရာ',
      'လေယာဉ်ပေါ်က ဆင်းပြီးပြီ',
      'Transfer က လေယာဉ်ပြောင်းစီးမယ့်သူတွေအတွက်ပါ။ လေယာဉ်ဆက်စီးဖို့ရှိရင် ဒါမှမဟုတ် ဘတ်စ်ကားနဲ့ ရောက်လာရင် ဝန်ထမ်းကို လမ်းမေးပါ။',
    ],
    [
      'အဝင်လမ်း',
      k
        ? '၂ ထပ်က Arrivals ဆိုင်းဘုတ်အတိုင်း သွားပါ။ သီးခြားဂိတ်ဆောင်မှာ ဆင်းရင် ပင်မအဆောက်အအုံကို ရထားစီးပါ။'
        : 'Arrivals ဆိုင်းဘုတ်အတိုင်း သွားပါ။ SAT-1 မှာ ဆင်းရင် B2 ကိုဆင်းပြီး ပင်မအဆောက်အအုံကို APM ရထားစီးပါ။',
      'နိုင်ငံကူးလက်မှတ်နဲ့ ပြည်ဝင်ခွင့်စာရွက်စာတမ်းတွေ',
      'ဆိုက်ရောက်ရာ / လူဝင်မှုကြီးကြပ်ရေး',
      'အဝင်ခန်းမကို ရောက်ပြီ',
      k
        ? 'လူဝင်မှုကြီးကြပ်ရေး မရောက်ခင် လိုအပ်တဲ့ ကျန်းမာရေးစစ်ဆေးမှုတွေကို ခံယူပါ။ ဘယ်အဆောက်အအုံလဲ ဝန်ထမ်းကို မေးပါ။'
        : 'ပင်မအဆောက်အအုံ ၂ ထပ်က လူဝင်မှုကြီးကြပ်ရေးကို သွားပါ။ အစကတည်းက ပင်မအဆောက်အအုံမှာ ရှိနေရင် ရထားစီးစရာ မလိုပါဘူး။',
    ],
    [
      'အဝင် လဝက',
      k
        ? 'ကိုယ့်နိုင်ငံကူးလက်မှတ်နဲ့ နေထိုင်ခွင့်အလိုက် တန်းစီပါ။ ခေါ်တဲ့အခါ စာရွက်စာတမ်းတွေ ပြပါ။'
        : 'ကိုယ့်နိုင်ငံကူးလက်မှတ်အလိုက် တန်းစီပါ။ အိတ်မထုတ်ခင် လိုအပ်တဲ့ ကျန်းမာရေးစစ်ဆေးမှုတွေကို ခံယူပါ။',
      'နိုင်ငံကူးလက်မှတ်နဲ့ လိုအပ်တဲ့ ပြည်ဝင်ခွင့်စာရွက်စာတမ်းတွေ',
      'လူဝင်မှုကြီးကြပ်ရေး',
      'အဝင် စစ်ဆေးပြီးပြီ',
      k
        ? 'မသွားခင် ဗီဇာ၊ K-ETA နဲ့ e-Arrival Card လိုမလို စစ်ပါ။ အလိုအလျောက် စစ်ဆေးတဲ့ဂိတ်ကို အသုံးပြုခွင့်ရှိမှ သုံးပါ။'
        : 'မသွားခင် ဗီဇာနဲ့ ထိုင်းနိုင်ငံအဝင်ကတ် (TDAC) လိုမလို စစ်ပါ။ ထိုင်းအချိန်အရ ရောက်မယ့်ရက်ကို ထည့်ပါ။ TDAC ကို ဗီဇာအစား သုံးလို့မရပါဘူး။',
    ],
    [
      'အိတ်ထုတ်ရန်',
      k
        ? '၁ ထပ်ကို ဆင်းပါ။ ဘုတ်မှာ ခရီးစဉ်နံပါတ်နဲ့ အိတ်ပို့စက်ခါးပတ်နံပါတ်ကို တိုက်ကြည့်ပြီး အိတ်တံဆိပ်ကို စစ်ပါ။'
        : 'ဘုတ်မှာ ကိုယ့်ခရီးစဉ်အတွက် အိတ်ပို့စက်ခါးပတ်နံပါတ်ကို ရှာပါ။ အိတ်မယူခင် တံဆိပ်ကို စစ်ပါ။',
      'အိတ်အပ်ပြေစာ',
      'အိတ်ထုတ်ယူရာ',
      'အိတ်ရပြီ သို့မဟုတ် အကြောင်းကြားပြီးပြီ',
      'အိတ်မရောက်ရင် ဒါမှမဟုတ် ပျက်စီးနေရင် အိတ်ထုတ်ရာနေရာက မထွက်ခင် လေကြောင်းလိုင်းကို ပြောပါ။ အိတ်မအပ်ထားရင် အကောက်ခွန်ကို ဆက်သွားပါ။',
    ],
    [
      'အကောက်ခွန်',
      'အကောက်ခွန် ဆိုင်းဘုတ်အတိုင်း သွားပါ။ ကြေညာဖို့လိုတဲ့ပစ္စည်းတွေကို ကြေညာပါ။ မသေချာရင် မထွက်ခင် မေးပါ။',
      'လိုအပ်ရင် ကြေညာချက်နဲ့ ပြေစာတွေ',
      'အကောက်ခွန် / ထွက်ပေါက်',
      'အများပြည်သူသုံး ခန်းမကို ရောက်ပြီ',
      'အိတ်တွေနဲ့ စာရွက်စာတမ်းတွေ စုံမစုံ စစ်ပါ။ အပြင်ထွက်ပြီးရင် အိတ်ထုတ်တဲ့နေရာကို ပြန်ဝင်ဖို့ ခက်နိုင်ပါတယ်။',
    ],
    [
      'မြို့ထဲသွားရန်',
      k
        ? 'ရထားစီးဖို့ သယ်ယူပို့ဆောင်ရေးစင်တာ B1 ကို သွားပါ။ အဝင်ခန်းမမှာ တက္ကစီနဲ့ ဘတ်စ်ကားဆိုင်းဘုတ်တွေကို ကြည့်ပါ။'
        : 'သန်းခေါင်ကျော်ရင် Taxi ဆိုင်းဘုတ်အတိုင်း ၁ ထပ်ကို သွားပါ။ အပေါက် 4 နဲ့ 7 ကြားမှာ တက္ကစီ ၂၄ နာရီ ရပါတယ်။',
      'သွားမယ့်လိပ်စာနဲ့ ခရီးစရိတ်',
      'ရထား / တက္ကစီ / ဘတ်စ်ကား',
      'စီးမယ့်ယာဉ် သေချာပြီ',
      k
        ? 'အပြင်ရောက်ချိန်မှာ ကိုယ်သွားမယ့်နေရာအတွက် ယာဉ်ထွက်ချိန်ကို စစ်ပါ။ မသိရင် စုံစမ်းရေးကောင်တာမှာ မေးပါ။'
        : 'လေဆိပ်အရ B1 က ရထားဟာ 05:30–24:00 အတွင်း ပြေးဆွဲပါတယ်။ နောက်ဆုံးရထားချိန်ကို ထပ်စစ်ပါ။ တက္ကစီစီးရင် အတွင်းဘက်လမ်းက တရားဝင်တန်းစီရာကို သွားပါ။',
    ],
  ]
}
