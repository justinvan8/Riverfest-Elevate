/**
 * segmentChatbotKnowledge.js
 * Auto-derived from riverfest_segment_chatbot_knowledge_base.xlsx
 * Source of truth: Exhibit 3 segment rankings (relative, not absolute).
 */

export const segmentRankings = [
  {
    dimension: 'Ride Ticket Purchases',
    abstainers: 'Moderate',
    lite: 'Highest',
    heavy: 'Lowest',
    highest: 'Lite (1–2)',
    lowest: 'Heavy (8–10)',
    interpretation: 'Lite attendees should lead ride/carnival value; Heavy attendees should route toward music/beverage zones rather than rides.',
  },
  {
    dimension: 'Food Spending',
    abstainers: 'Moderate',
    lite: 'Highest',
    heavy: 'Low',
    highest: 'Lite (1–2)',
    lowest: 'Heavy (8–10)',
    interpretation: 'Lite attendees are the strongest food/vendor spend target; Heavy attendees should not be treated as the best food-spend segment.',
  },
  {
    dimension: 'Festival Days Attended',
    abstainers: 'Highest',
    lite: 'Moderate',
    heavy: 'Lowest',
    highest: 'Abstainers',
    lowest: 'Heavy (8–10)',
    interpretation: 'Abstainers appear most likely to attend multiple days, supporting broad civic/family continuity.',
  },
  {
    dimension: 'Concert Attendance',
    abstainers: 'Lowest',
    lite: 'High',
    heavy: 'Highest',
    highest: 'Heavy (8–10)',
    lowest: 'Abstainers',
    interpretation: 'Heavy attendees are the strongest music draw, but this should be separated from food, rides, and shared-experience value.',
  },
  {
    dimension: 'ESS: Social Connectedness',
    abstainers: 'High',
    lite: 'Highest',
    heavy: 'Lowest',
    highest: 'Lite (1–2)',
    lowest: 'Heavy (8–10)',
    interpretation: 'Lite attendees are the strongest social-connection segment and support community experience.',
  },
  {
    dimension: 'ESS: Social Enjoyment',
    abstainers: 'High',
    lite: 'Highest',
    heavy: 'Lowest',
    highest: 'Lite (1–2)',
    lowest: 'Heavy (8–10)',
    interpretation: 'Lite attendees show the strongest social enjoyment, making them important to the balanced festival model.',
  },
  {
    dimension: 'ESS: Shared Experience',
    abstainers: 'Highest',
    lite: 'High',
    heavy: 'Lowest',
    highest: 'Abstainers',
    lowest: 'Heavy (8–10)',
    interpretation: 'Abstainers anchor shared civic experience; Lite still performs high; Heavy performs weakest.',
  },
  {
    dimension: 'Demographic Skew',
    abstainers: 'Mixed; families & older repeat attendees',
    lite: 'Distributed across age',
    heavy: 'Male-skewing, ages 25–40',
    highest: 'Lite (1–2)',
    lowest: 'Heavy (8–10)',
    interpretation: 'Lite is the broadest audience bridge; Heavy skews narrower and should not define the festival identity.',
  },
  {
    dimension: 'Operational Cost Footprint',
    abstainers: 'Low',
    lite: 'Moderate',
    heavy: 'Highest',
    highest: 'Heavy (8–10)',
    lowest: 'Abstainers',
    interpretation: 'Heavy creates the most operational strain; Abstainers create the least operational cost footprint.',
  },
];

export const segmentProfiles = {
  abstainers: {
    segment: 'Abstainers',
    highest: ['Festival Days Attended', 'ESS: Shared Experience'],
    high: ['ESS: Social Connectedness', 'ESS: Social Enjoyment'],
    moderate: ['Ride Ticket Purchases', 'Food Spending'],
    low: ['Operational Cost Footprint'],
    lowest: ['Concert Attendance'],
    demographic: 'Mixed; families & older repeat attendees',
    summary: 'Abstainers support multi-day attendance, shared experience, lower operational strain, and family/civic identity.',
  },
  lite: {
    segment: 'Lite (1–2)',
    highest: ['Ride Ticket Purchases', 'Food Spending', 'ESS: Social Connectedness', 'ESS: Social Enjoyment'],
    high: ['Concert Attendance', 'ESS: Shared Experience'],
    moderate: ['Festival Days Attended', 'Operational Cost Footprint'],
    low: [],
    lowest: [],
    demographic: 'Distributed across age',
    summary: 'Lite drinkers are the strongest all-around strategic segment: high food spending, rides, social connectedness, and social enjoyment.',
  },
  heavy: {
    segment: 'Heavy (8–10)',
    highest: ['Concert Attendance', 'Operational Cost Footprint'],
    high: [],
    moderate: [],
    low: ['Food Spending'],
    lowest: ['Ride Ticket Purchases', 'Festival Days Attended', 'ESS: Social Connectedness', 'ESS: Social Enjoyment', 'ESS: Shared Experience'],
    demographic: 'Male-skewing, ages 25–40',
    summary: 'Heavy drinkers strongly support concert attendance but are lowest in many shared/community dimensions and highest in operational cost footprint.',
  },
};

export const synonyms = {
  dimensions: {
    'Ride Ticket Purchases': ['rides', 'carnival rides', 'ride tickets', 'attractions', 'ride spend', 'tickets for rides', 'carnival tickets', 'carnival', 'ride'],
    'Food Spending': ['food', 'food spend', 'food vendors', 'concessions', 'meals', 'vendor food', 'spending on food', 'food court', 'eating', 'vendors'],
    'Festival Days Attended': ['days attended', 'multi-day attendance', 'attendance frequency', 'repeat days', 'festival days', 'days', 'how many days', 'attend'],
    'Concert Attendance': ['concerts', 'music', 'main stage', 'stage attendance', 'shows', 'performances', 'entertainment attendance', 'concert', 'show', 'music fans'],
    'ESS: Social Connectedness': ['social connectedness', 'connection', 'social connection', 'community connection', 'connected', 'connectedness'],
    'ESS: Social Enjoyment': ['social enjoyment', 'enjoyment', 'fun socially', 'social fun', 'enjoyable', 'enjoy'],
    'ESS: Shared Experience': ['shared experience', 'community experience', 'togetherness', 'civic experience', 'shared festival', 'shared'],
    'Demographic Skew': ['demographics', 'age', 'audience type', 'who are they', 'skew', 'customer profile', 'demographic', 'who attends'],
    'Operational Cost Footprint': ['operational cost', 'cost footprint', 'strain', 'burden', 'ems burden', 'security burden', 'operating cost', 'operational strain', 'safety cost'],
  },
  segments: {
    abstainers: ['non-drinkers', 'no alcohol', 'sober', 'zero drinks', 'abstainer segment', 'families', 'older repeat attendees', 'abstainer', 'non-drinker'],
    lite: ['lite', 'light drinkers', '1-2 drinks', '1–2 drinks', 'moderate drinkers', 'casual drinkers', 'social drinkers', 'light', 'social drinker'],
    heavy: ['heavy', 'heavy drinkers', '8-10 drinks', '8–10 drinks', 'high-consumption', 'nightlife drinkers', 'heavy drinker'],
  },
};

export const fallbacks = [
  {
    trigger: ['how many', 'what percentage', 'exact', 'count', 'amount', 'number', 'dollars', 'revenue'],
    response: 'The Exhibit 3 table gives relative rankings (Highest/High/Moderate/Low/Lowest), not exact counts or percentages. To quantify that, you\'d need raw survey, ticketing, or sales data.',
  },
  {
    trigger: ['cause', 'causes', 'because of', 'result in', 'leads to', 'prove'],
    response: 'The current evidence supports a directional relationship, not causal proof. These are model assumptions based on survey data unless direct location/time data is added.',
  },
  {
    trigger: ['revenue', '2024', '2023', 'last year', 'ems calls', 'incident', 'ticket sales'],
    response: 'That information is outside the Exhibit 3 segment table. Check the Evidence & Confidence Panel for sourcing notes or add Riverfest operational data directly.',
  },
];

export const quickQuestions = [
  'Who spends most on food?',
  'Which segment is best for rides?',
  'What is Heavy best at?',
  'Who attends the most days?',
  'How does Lite compare overall?',
  'What does shared experience show?',
  'Which segment has lowest operational cost?',
];
