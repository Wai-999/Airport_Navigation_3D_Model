import React, { useState } from 'react'
import { ChevronDown, ArrowRight } from 'lucide-react'

export default function PracticeStep({ airport, arrival, step }) {
  const bkk = airport === 'BKK',
    flight = bkk ? 'DEMO 2' : 'DEMO 1',
    destination = bkk ? 'Incheon' : 'Bangkok',
    code = bkk ? 'ICN' : 'BKK'
  const [choice, choose] = useState(null),
    [index, select] = useState(0)
  const dep = {
    0: [
      'How will you arrive?',
      ['Rail', 'Taxi / car', 'Bus'],
      [
        bkk
          ? 'At the rail station on B1, follow Departures and take a lift to Level 4.'
          : 'Follow Terminal 1 signs from the transport center, then take a lift to Level 3.',
        bkk
          ? 'Ask for the main terminal departure hall on Level 4.'
          : 'Confirm Terminal 1 with the driver. Follow Departures to Level 3.',
        bkk
          ? 'Follow public signs to the main terminal. Find the Level 4 check-in hall.'
          : 'Follow the signs to Terminal 1. Take an elevator if needed to reach Level 3.',
      ],
    ],
    1: [
      'Find ' + flight + ' to ' + destination + '. Read its check-in row.',
      (bkk ? ['Incheon', 'Hong Kong', 'Taipei'] : ['Bangkok', 'Hong Kong', 'Taipei']).map((city, i) => [
        bkk ? ['20:00', '20:05', '20:15'][i] : ['19:00', '19:05', '19:15'][i],
        'DEMO ' + (i + (bkk ? 2 : 1)),
        city,
        String.fromCharCode((bkk ? 66 : 65) + i),
      ]),
      0,
      'The practice counter is ' + (bkk ? 'B' : 'A') + '. A check-in row and a boarding gate are different.',
    ],
    2: [
      'The agent asks for your documents. What comes first?',
      ['Hand over your suitcase', 'Show your passport and booking'],
      1,
      'The agent checks your documents. Place the checked suitcase on the scale when asked.',
    ],
    3: [
      'You are leaving the screening area. What should you check?',
      ['That you collected all your belongings', 'Only the gate number'],
      0,
      'Check each tray and pocket before moving on.',
    ],
    4: [
      'Can you use an automatic passport gate?',
      ['Always', 'Only if eligible'],
      1,
      'Read the lane signs and ask an officer if you are unsure.',
    ],
    5: [
      'The gate display has changed. What comes first?',
      ['Confirm the new gate for your flight', 'Follow other travelers'],
      0,
      'Confirm the new destination before any train ride. Recheck your boarding time.',
    ],
  }
  const arr = {
    0: [
      'Your journey ends here. Which sign should you follow?',
      ['Transfers', 'Arrivals'],
      1,
      'Follow Arrivals for entry into your destination.',
    ],
    1: [
      'Where did you arrive?',
      bkk ? ['Main terminal', 'SAT-1', 'Unsure'] : ['Terminal 1', 'Concourse', 'Unsure'],
      [
        bkk ? 'Stay in the main terminal and follow Arrivals to Level 2.' : 'Follow Level 2 Arrivals signs.',
        bkk
          ? 'Follow Arrivals from SAT-1 Level 2 to the B2 train. Exit in the main terminal and follow Level 2 immigration signs.'
          : 'Follow the shuttle signs to the main terminal. Recheck Arrivals signs on exit.',
        'Look for a building identifier or show your flight to airport staff before taking the train.',
      ],
    ],
    2: [
      'A lane requires an eligibility check. What should you do?',
      ['Ask an officer before joining', 'Take the shortest line'],
      0,
      'Use the lane indicated for your travel documents.',
    ],
    3: [
      'Your practice receipt ends in 042. Which similar suitcase should you take?',
      ['Navy · 024', 'Navy · 042'],
      1,
      'Check the full tag and personal markings. Ask baggage services if uncertain.',
    ],
    4: [
      'You are unsure if an item must be declared.',
      ['Ask customs before exiting', 'Decide after exiting'],
      0,
      'Ask at the customs area before crossing the exit.',
    ],
    5: [
      'Choose your onward transport.',
      bkk ? ['Train', 'Taxi'] : ['Train', 'Taxi', 'Bus'],
      bkk
        ? [
            'Check Airport Rail Link departures before going to B1. Regular overnight service is limited.',
            'Follow public taxi signs to Level 1, inner curb between doors 4 and 7.',
          ]
        : [
            'Follow Airport Railroad signs to the B1 transport center.',
            'Follow Taxi signs in the public arrivals hall and verify the queue.',
            'Check the stop for your destination at the airport bus information desk.',
          ],
    ],
  }
  const handoff = [
    [
      'The scale reads 13 kg. Your example allowance is 15 kg. Is it within the limit?',
      ['Within the limit', 'Over the limit'],
      0,
      'This practice bag is 2 kg below its example allowance. Now check the tag.',
    ],
    [
      'The agent prints a tag for ' + destination + '. What code should it show?',
      ['ICN', 'BKK'],
      bkk ? 0 : 1,
      'Confirm ' + code + ' on the tag and retain the claim receipt.',
    ],
    [
      'What should you keep after handing over the bag?',
      ['The weight display', 'Boarding pass and bag receipt'],
      1,
      'Keep the receipt until you have retrieved your luggage. Check the flight, date and boarding time.',
    ],
  ]
  const [question, options, correct, note] = index ? handoff[index - 1] : (arrival ? arr : dep)[step]
  const explore = Array.isArray(correct),
    board = !arrival && step === 1
  const hit = choice === correct
  const visualOrder = board ? [2, 0, 1] : options.map((_, i) => i)
  return (
    <details className="activity">
      <summary>
        Practice this step <ChevronDown size={16} />
      </summary>
      <div className="exercise">
        <small>
          {board
            ? 'Fictional departures board'
            : !arrival && step === 2
              ? 'Check-in rehearsal · ' + (index + 1) + ' of 4'
              : 'Practice only'}
        </small>
        <b>{question}</b>
        <div className={board ? 'demoBoard' : 'practiceChoices'}>
          {board && (
            <div>
              <span>Time</span>
              <span>Flight</span>
              <span>To</span>
              <span>Row</span>
            </div>
          )}
          {visualOrder.map((i) => (
            <button key={i} aria-pressed={choice === i} onClick={() => choose(i)}>
              {board ? options[i].map((s, k) => <span key={k}>{s}</span>) : options[i]}
            </button>
          ))}
        </div>
        {choice !== null && (
          <p role="status">
            {explore
              ? correct[choice]
              : hit
                ? note
                : board
                  ? 'Check the flight number and destination on the same row.'
                  : 'Look at the guidance above, then try again.'}
          </p>
        )}
        {hit && !arrival && step === 2 && (
          <button
            className="subbtn"
            onClick={() => {
              select((index + 1) % 4)
              choose(null)
            }}
          >
            {index === 3 ? 'Replay check-in' : 'Continue practice'} <ArrowRight size={16} />
          </button>
        )}
      </div>
    </details>
  )
}
