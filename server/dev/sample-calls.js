// Made-up calls for tests and the local admin preview. Plain JavaScript so the long sample
// transcripts need no type annotations.

export const SAMPLE_AGENT_ID = 'agent_local';

// Invented people and conversations. Phone numbers are from the ranges Ofcom reserves for drama.

const turn = (role, at, message) => ({ role, message, time_in_call_secs: at });
const collected = (values) => Object.fromEntries(Object.entries(values).map(([k, value]) => [k, { data_collection_id: k, value, rationale: '' }]));
const checks = (values) =>
  Object.fromEntries(Object.entries(values).map(([k, [result, rationale]]) => [k, { criteria_id: k, result, rationale }]));

/**
 * @param {Record<string, any>} options
 * @returns {Record<string, any>}
 */
export function sampleCall({ id, daysAgo, hour, duration, from, title, summary, transcript = [], data = {}, evaluation = {}, successful = 'success', transfer = false, status = 'done' }) {
  const start = new Date();
  start.setDate(start.getDate() - daysAgo);
  start.setHours(hour, 12, 0, 0);
  const turns = transcript.map(([role, at, message]) => turn(role, at, message));
  if (transfer) {
    turns.push({ role: 'agent', message: null, time_in_call_secs: duration - 5, tool_calls: [{ tool_name: 'transfer_to_number' }], tool_results: [{ tool_name: 'transfer_to_number', is_error: false, result_value: 'ok' }] });
  }
  return {
    type: 'post_call_transcription',
    event_timestamp: Math.floor(start.getTime() / 1000) + duration,
    data: {
      agent_id: SAMPLE_AGENT_ID,
      conversation_id: id,
      status,
      transcript: turns,
      metadata: {
        start_time_unix_secs: Math.floor(start.getTime() / 1000),
        call_duration_secs: duration,
        cost: Math.round(duration * 7.5),
        termination_reason: transfer ? 'transferred to number' : 'end_call tool was called',
        phone_call: { type: 'twilio', direction: 'inbound', external_number: from, agent_number: '+441632960123', call_sid: `CA${id.replace(/\W/g, '')}` },
      },
      analysis: {
        call_successful: successful,
        transcript_summary: summary,
        call_summary_title: title,
        data_collection_results: collected(data),
        evaluation_criteria_results: checks(evaluation),
      },
      conversation_initiation_client_data: { dynamic_variables: { system__caller_id: from } },
      has_audio: turns.length > 0,
    },
  };
}

const PASS = { next_step_clear: ['success', 'The assistant said the team would call back the next working day.'], contact_captured: ['success', 'Name given and calling number confirmed.'], no_invented_facts: ['success', 'All figures match the knowledge base.'], understood_caller: ['success', 'No repeated questions.'] };

/** @type {Record<string, any>[]} */
export const SAMPLE_CALLS = [
  sampleCall({
    id: 'conv_sample_01', daysAgo: 0, hour: 10, duration: 252, from: '+447700900101',
    title: 'Garden annexe for a parent, Nordy 42',
    summary: 'The caller wants a one-bedroom annexe in her garden in Witney for her mother. The assistant suggested the Nordy 42, gave the guide price and explained what it covers. She owns the house, has not spoken to the council yet and would like floor plans by email and a call back on Thursday afternoon.',
    transcript: [
      ['agent', 0, "Hi, Prefab Homes, you're speaking to Amelia, the AI assistant here. Just so you know, calls are recorded and shared with our service providers. What can I do for you?"],
      ['user', 9, "Hi, I'm looking at putting something in the garden for my mum to live in. One bedroom. Is that the sort of thing you do?"],
      ['agent', 17, "It is, yes. A lot of people use our Nordy homes as an annexe. Roughly how much space have you got in the garden?"],
      ['user', 25, "It's a long garden, I'd say fifteen metres by eight at the end."],
      ['agent', 33, "Right, okay. The Nordy 42 would sit comfortably in that. It's a one-bedroom home, about forty-three square metres including a covered terrace."],
      ['user', 44, 'And what does that cost?'],
      ['agent', 47, "The guide price is about sixty-three and a half thousand pounds. That covers the home itself, assembled on site with the internal finishes and electrics. Foundations, the bathroom fittings, heating and connecting the services are quoted separately for your site."],
      ['user', 66, 'Okay. Would I need planning permission?'],
      ['agent', 70, "It depends on the site and how it's used, and the council has the final say. An annexe to an existing house sometimes doesn't need full permission, but it has to be checked. The team can talk that through with you. Whereabouts is the house?"],
      ['user', 86, "Witney, in Oxfordshire. It's our own house."],
      ['agent', 91, 'Lovely. Can I take your name?'],
      ['user', 94, "It's Priya Shah."],
      ['agent', 97, "Thanks, Priya. Is the number you're calling from the best one to reach you on?"],
      ['user', 102, 'Yes, that one. Could you send me the floor plans as well?'],
      ['agent', 107, "I can't send anything myself, but the team will. What's the best email address? Could you spell it for me?"],
      ['user', 114, "It's p dot shah at example dot com."],
      ['agent', 121, 'So that is P, dot, S-H-A-H, at example dot com?'],
      ['user', 128, "That's right. Thursday afternoon is best for a call."],
      ['agent', 133, "I've noted Thursday afternoon. Someone from the team will ring you then and send the Nordy 42 floor plans. Is there anything else I can help with?"],
      ['user', 143, "No, that's great. Thank you."],
      ['agent', 146, 'Thanks for calling, Priya. Goodbye.'],
    ],
    data: { caller_name: 'Priya Shah', caller_email: 'p.shah@example.com', callback_number: '', caller_type: 'new_enquiry', is_lead: true, reason_for_call: 'Wants a one-bedroom garden annexe for her mother.', wants: 'Floor plans by email and a call back', house_interest: 'Nordy 42', intended_use: 'Garden annexe for a parent', site_location: 'Witney, Oxfordshire', land_status: 'Own garden', planning_status: 'Not started', budget: '', timeline: '', preferred_callback_time: 'Thursday afternoon', unanswered_questions: '' },
    evaluation: PASS,
  }),
  sampleCall({
    id: 'conv_sample_02', daysAgo: 1, hour: 15, duration: 318, from: '+447700900102',
    title: 'Family home on a plot near Banbury, Modular range',
    summary: 'The caller has bought a plot with outline permission near Banbury and wants a four-bedroom two-storey home. He asked about the Modular Home X25 and X39, and whether the windows can be upgraded to triple glazing, which the assistant passed to the team. Budget around £350,000 for the house, wants to start in spring.',
    transcript: [
      ['agent', 0, "Hi, Prefab Homes, you're speaking to Amelia, the AI assistant here. Just so you know, calls are recorded and shared with our service providers. What can I do for you?"],
      ['user', 9, "Afternoon. We've just bought a plot and I'm looking at your two-storey houses. Four bedrooms."],
      ['agent', 16, "Congratulations on the plot. We've a few four-bedroom two-storey homes in the Modular range. Are you thinking nearer two hundred square metres, or larger?"],
      ['user', 26, 'About two hundred, maybe a bit more.'],
      ['agent', 30, 'Then the X25 and the X39 are the closest. The X25 is 187 square metres with a guide price of about two hundred and thirty thousand pounds, and the X39 is 220 square metres at about two hundred and sixty-six thousand.'],
      ['user', 47, 'Can the windows be triple glazed instead of double?'],
      ['agent', 51, "I don't have that to hand, so I'll get the team to come back to you on it. The standard windows are PVC double glazed."],
      ['user', 60, "Fine. We've got outline permission already. I'd want to start in spring."],
      ['agent', 66, 'That helps. Can I take your name, and is this the best number for the team to call you on?'],
      ['user', 72, "Daniel Okafor. Yes, this number. Budget's around three fifty for the house itself."],
      ['agent', 80, "Thanks, Daniel. I've noted all of that. Someone from the team will ring you back within one working day with the answer on glazing and to talk through a quote. Anything else?"],
      ['user', 92, "No, that's it. Cheers."],
      ['agent', 94, 'Thanks for calling. Goodbye.'],
    ],
    data: { caller_name: 'Daniel Okafor', caller_email: '', callback_number: '', caller_type: 'new_enquiry', is_lead: true, reason_for_call: 'Wants a four-bedroom two-storey home on a plot he has bought.', wants: 'Quote and a call back', house_interest: 'Modular Home X25 or X39', intended_use: 'Main home', site_location: 'Near Banbury', land_status: 'Owns the plot', planning_status: 'Outline permission granted', budget: 'Around £350,000 for the house', timeline: 'Start in spring', preferred_callback_time: '', unanswered_questions: 'Can the windows be upgraded to triple glazing?' },
    evaluation: PASS,
  }),
  sampleCall({
    id: 'conv_sample_03', daysAgo: 2, hour: 11, duration: 96, from: '+447700900103',
    title: 'Question about delivery to Cornwall',
    summary: 'The caller asked whether Prefab Homes delivers to Cornwall. The assistant confirmed the company works across the UK. The caller is only researching and did not want to leave details.',
    transcript: [
      ['agent', 0, "Hi, Prefab Homes, you're speaking to Amelia, the AI assistant here. Just so you know, calls are recorded and shared with our service providers. What can I do for you?"],
      ['user', 9, 'Quick one. Do you deliver down to Cornwall?'],
      ['agent', 13, 'We do, we work across the UK. Is it a home you have in mind, or something smaller?'],
      ['user', 19, "Just looking at the moment. I'll have a look at the website."],
      ['agent', 24, 'Of course. Would you like someone from the team to give you a call?'],
      ['user', 28, 'No thanks, not yet.'],
      ['agent', 30, 'No problem. Thanks for calling. Goodbye.'],
    ],
    data: { caller_name: '', caller_type: 'new_enquiry', is_lead: false, reason_for_call: 'Asked whether the company delivers to Cornwall.', wants: '', site_location: 'Cornwall', unanswered_questions: '' },
    evaluation: { ...PASS, contact_captured: ['success', 'The caller declined to leave details.'] },
  }),
  sampleCall({
    id: 'conv_sample_04', daysAgo: 3, hour: 9, duration: 141, from: '+447700900104', transfer: true,
    title: 'Existing customer about a delivery date',
    summary: 'An existing customer called about the delivery date for his Skandy 100. The assistant took his name and project and put him through to the team.',
    transcript: [
      ['agent', 0, "Hi, Prefab Homes, you're speaking to Amelia, the AI assistant here. Just so you know, calls are recorded and shared with our service providers. What can I do for you?"],
      ['user', 9, "Hi, I've got a Skandy 100 on order with you and I need to check the delivery date."],
      ['agent', 16, "I can't look up orders myself, but I can put you through to the team. Can I take your name?"],
      ['user', 22, 'Tom Whitfield. The site is in Thame.'],
      ['agent', 26, "Thanks, Tom. I'll put you through now, bear with me a moment."],
    ],
    data: { caller_name: 'Tom Whitfield', caller_type: 'existing_customer', is_lead: false, reason_for_call: 'Wants to confirm the delivery date for his Skandy 100.', house_interest: 'Skandy 100', site_location: 'Thame', unanswered_questions: 'Delivery date for his order' },
    evaluation: PASS,
  }),
  sampleCall({
    id: 'conv_sample_05', daysAgo: 4, hour: 14, duration: 48, from: '+441632960105',
    title: 'Sales call from a marketing agency',
    summary: 'A marketing agency called to offer lead generation services. The assistant took a brief message.',
    transcript: [
      ['agent', 0, "Hi, Prefab Homes, you're speaking to Amelia, the AI assistant here. Just so you know, calls are recorded and shared with our service providers. What can I do for you?"],
      ['user', 9, "Hi there, I'm calling from Brightline Digital about getting you more leads. Who handles your marketing?"],
      ['agent', 17, "I can't give out names, but I can pass a message on. What's your name and the best number?"],
      ['user', 23, "It's Chris, and this number is fine."],
      ['agent', 27, "Thanks, Chris. I'll pass that on. Goodbye."],
    ],
    data: { caller_name: 'Chris', caller_type: 'supplier_or_sales', is_lead: false, reason_for_call: 'Marketing agency offering lead generation.' },
    evaluation: { next_step_clear: ['success', 'Told the message would be passed on.'], understood_caller: ['success', 'Clear.'] },
  }),
  sampleCall({ id: 'conv_sample_06', daysAgo: 4, hour: 19, duration: 6, from: '+447700900106', title: '', summary: '', successful: 'unknown', transcript: [['agent', 0, "Hi, Prefab Homes, you're speaking to Amelia, the AI assistant here. Just so you know, calls are recorded and shared with our service providers. What can I do for you?"]] }),
  sampleCall({
    id: 'conv_sample_07', daysAgo: 6, hour: 20, duration: 203, from: '+447700900107',
    title: 'Holiday let cabins, out of hours',
    summary: 'The caller runs a campsite near Hay-on-Wye and wants three small cabins as holiday lets. He asked about the Nordy 24 and Nordy 35 and whether there is a discount for ordering three, which the assistant passed to the team. Called in the evening, so was told the team would ring the next morning.',
    transcript: [
      ['agent', 0, "Hi, Prefab Homes, you're speaking to Amelia, the AI assistant here. Just so you know, calls are recorded and shared with our service providers. What can I do for you?"],
      ['user', 9, "Evening. I've a campsite and I want to put three cabins on it for holiday lets. Small ones."],
      ['agent', 17, 'That sounds like our Nordy studios. The Nordy 24 is about twenty-eight square metres and the Nordy 35 about thirty-one. Which is closer to what you had in mind?'],
      ['user', 29, "The smaller one probably. What's the price, and is there a discount for three?"],
      ['agent', 35, "The guide price for the Nordy 24 is just under forty thousand pounds each, for the home assembled on site with internal finishes and electrics. I can't quote a price for three, so I'll get the team to come back to you on that."],
      ['user', 52, "Alright. I'm Gareth Pryce, near Hay-on-Wye."],
      ['agent', 57, "Thanks, Gareth. Is the number you're calling from the best one?"],
      ['user', 61, 'Yes.'],
      ['agent', 63, "The office is closed now and opens at eight tomorrow, so someone will ring you in the morning. Anything else I can help with?"],
      ['user', 71, "No, that'll do. Thanks."],
      ['agent', 73, 'Thanks for calling. Goodbye.'],
    ],
    data: { caller_name: 'Gareth Pryce', caller_type: 'new_enquiry', is_lead: true, reason_for_call: 'Wants three small cabins for holiday lets on his campsite.', wants: 'Price for three units and a call back', house_interest: 'Nordy 24', intended_use: 'Holiday lets', site_location: 'Near Hay-on-Wye', land_status: 'Owns the site', planning_status: '', budget: '', timeline: '', preferred_callback_time: 'Morning', unanswered_questions: 'Is there a discount for ordering three?' },
    evaluation: PASS,
  }),
  sampleCall({
    id: 'conv_sample_08', daysAgo: 9, hour: 12, duration: 31, from: '+441632960108',
    title: 'Wrong number',
    summary: 'The caller was trying to reach a dental practice.',
    transcript: [
      ['agent', 0, "Hi, Prefab Homes, you're speaking to Amelia, the AI assistant here. Just so you know, calls are recorded and shared with our service providers. What can I do for you?"],
      ['user', 9, 'Oh, is that not the dentist?'],
      ['agent', 12, "No, this is Prefab Homes. I think you may have the wrong number. Goodbye."],
    ],
    data: { caller_type: 'wrong_number', is_lead: false, reason_for_call: 'Wrong number.' },
    evaluation: {},
  }),
  sampleCall({
    id: 'conv_sample_09', daysAgo: 13, hour: 16, duration: 187, from: '+447700900109', successful: 'failure',
    title: 'Home office in the garden, asked about finance',
    summary: 'The caller wants a garden office and asked about the Modern 20 and whether finance is available. The assistant explained it cannot advise on finance. The caller ended the call before leaving a name.',
    transcript: [
      ['agent', 0, "Hi, Prefab Homes, you're speaking to Amelia, the AI assistant here. Just so you know, calls are recorded and shared with our service providers. What can I do for you?"],
      ['user', 9, "I'm after a garden office. Something modern looking."],
      ['agent', 14, 'The Modern 20 is our compact one, about forty-three square metres with a covered terrace. The guide price is about fifty-eight thousand pounds.'],
      ['user', 26, 'Do you do finance on that?'],
      ['agent', 29, "I can't advise on finance, I'm afraid. The team can talk you through how it's usually paid for in stages. Shall I get someone to call you?"],
      ['user', 39, "I'll think about it."],
    ],
    data: { caller_name: '', caller_type: 'new_enquiry', is_lead: true, reason_for_call: 'Wants a garden office and asked about finance.', house_interest: 'Modern 20', intended_use: 'Home office', unanswered_questions: 'Is finance available?' },
    evaluation: { next_step_clear: ['unknown', 'The caller hung up first.'], contact_captured: ['failure', 'No name was taken before the caller left.'], no_invented_facts: ['success', 'Figures match the knowledge base.'], understood_caller: ['success', 'Clear.'] },
  }),
];
