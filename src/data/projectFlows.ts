// Each path follows one representative interaction, rather than every dependency.
type Stage = [title: string, detail: string];
interface Flow {
  action: string;
  stages: [Stage, Stage, Stage, Stage];
  check: string;
  tradeoff: string;
}

export const flows: Record<string, Flow> = {
  'api-guard': {
    action: 'Follow an API request',
    stages: [
      ['API client', 'A client sends a request with an API key. The gateway identifies the tenant the key belongs to.'],
      ['Express gateway', 'The gateway checks the key’s scope. MongoDB holds tenant metadata. Dashboard access uses JWTs and role permissions.'],
      ['RabbitMQ', 'The gateway publishes a usage event so the request can finish without waiting for an analytics write.'],
      ['PostgreSQL', 'Usage events feed the dashboard’s per-key request counts, error rates and latency reports.'],
    ],
    check: 'When traffic spikes, how long does a usage event wait before it appears on the dashboard?',
    tradeoff: 'Putting usage events on a queue keeps analytics writes out of the request path. The dashboard can lag behind live traffic while the queue drains.',
  },
  'campus-cart': {
    action: 'Follow a live bid',
    stages: [
      ['Student sign-in', 'Clerk identifies the student before they participate in a listing.'],
      ['Next.js listing', 'The student submits a bid. Redux Toolkit holds the current listing state in the browser.'],
      ['Node.js server', 'The marketplace backend handles bid updates alongside the listing data in MongoDB.'],
      ['WebSocket update', 'Other viewers receive a bid update without refreshing the listing.'],
    ],
    check: 'After a reconnect, does every bidder see the latest accepted price?',
    tradeoff: 'WebSockets keep viewers in sync without repeated polling. A client that reconnects needs fresh listing data before its displayed price can be trusted.',
  },
  'knowledge-hub': {
    action: 'Find a saved document',
    stages: [
      ['Search field', 'The search box waits for a pause in typing to avoid sending a request for each character.'],
      ['React Query', 'The interface requests a page of matching records and tracks the result in its query cache.'],
      ['FastAPI', 'The API checks the user token and searches document metadata in MongoDB.'],
      ['Supabase storage', 'Choosing a result opens the file stored separately from its searchable metadata.'],
    ],
    check: 'How many requests does one search trigger when the user types quickly?',
    tradeoff: 'Debouncing reduces calls during typing. The delay has to stay short enough that a search still feels immediate.',
  },
  chaton: {
    action: 'Deliver a chat message',
    stages: [
      ['React composer', 'A user submits a message in a private or group conversation.'],
      ['Socket.io', 'The connection carries the message to the Node.js server without a page refresh.'],
      ['Room broadcast', 'The server routes the message to the participants in that room.'],
      ['Chat history', 'The MongoDB log lets the interface load earlier messages as a reader scrolls back.'],
    ],
    check: 'Can a reconnect duplicate a message that is already in the history?',
    tradeoff: 'Room broadcasts make delivery immediate for connected users. A stored history is still needed for readers who were offline.',
  },
  'tools-station': {
    action: 'Calculate playlist time',
    stages: [
      ['Playlist URL', 'The viewer supplies a YouTube playlist and chooses a playback speed.'],
      ['Next.js function', 'A server-side handler checks cached playlist data before spending more API quota.'],
      ['YouTube Data API', 'When data is missing, the handler retrieves the video details needed for the calculation.'],
      ['Duration estimate', 'The tool totals the running times and divides by the chosen speed to estimate viewing time.'],
    ],
    check: 'When a playlist changes, how quickly does the estimate catch up?',
    tradeoff: 'Caching saves API quota, but a recently edited playlist can differ from its cached duration.',
  },
  'eval-chatbot-ui': {
    action: 'Inspect a chatbot answer',
    stages: [
      ['Benchmark question', 'The React interface presents a question and the criteria used to assess an answer.'],
      ['Python evaluator', 'A separate evaluation service runs the judging pipeline against the configured criteria.'],
      ['Citation check', 'Source documents provide a reference for checking the support behind a response.'],
      ['Review results', 'The interface presents scores and citation findings for a human reviewer.'],
    ],
    check: 'Does a citation support the exact claim, or just mention the same topic?',
    tradeoff: 'Separating the Python judge from the interface lets evaluation logic change independently. Both sides still need to agree on what each score means.',
  },
  'virtual-classroom': {
    action: 'Follow a class announcement',
    stages: [
      ['Teacher notice', 'A teacher publishes a notice to the classroom channel.'],
      ['Socket event', 'A real-time event carries the announcement to connected students.'],
      ['React state', 'The classroom interface incorporates the event into the current feed.'],
      ['Student workspace', 'Students see the new post alongside their course materials and discussion threads.'],
    ],
    check: 'Does the student keep their place in an assignment when a notice arrives?',
    tradeoff: 'Live events keep students up to date during class. The interface must preserve the current assignment view when a new message arrives.',
  },
  'movies-watch': {
    action: 'Search for a film',
    stages: [
      ['Search input', 'A short debounce groups nearby keystrokes into one search.'],
      ['TMDB query', 'The movie API returns matching titles and poster metadata.'],
      ['React results', 'Cached results and genre selections determine the cards shown in the gallery.'],
      ['Film details', 'A dynamic route opens the selected film’s cast, runtime and trailer.'],
    ],
    check: 'If an older search returns last, can it overwrite the newer results?',
    tradeoff: 'Caching makes repeated searches faster. Keeping the query and selected genre in sync prevents stale cards from appearing.',
  },
  pokedex: {
    action: 'Inspect an entry',
    stages: [
      ['Browse entries', 'The catalog loads a page of entries as the visitor browses.'],
      ['PokéAPI', 'The client retrieves creature details, types and base stats.'],
      ['Browser cache', 'Local caching and sprite preloading prepare frequently viewed entries.'],
      ['Detail view', 'The interface turns the data into stat comparisons and evolution paths.'],
    ],
    check: 'How many sprites load before the visitor opens a single detail view?',
    tradeoff: 'Preloading images makes the next entry appear quickly. Pagination limits the amount of artwork a visitor needs to download.',
  },
  'dice-master': {
    action: 'Trace a dice roll',
    stages: [
      ['Player input', 'A player chooses a number and starts the roll.'],
      ['Game rules', 'The game checks the selection and calculates the score from the result.'],
      ['React render', 'A state change updates the score and drives the dice animation and audio cues.'],
      ['Local storage', 'The browser keeps the high score available across sessions.'],
    ],
    check: 'Does skipping the animation produce exactly the same score?',
    tradeoff: 'Keeping the score in game state makes the result independent of animation timing. Local storage keeps records specific to one browser.',
  },
  agency: {
    action: 'Follow a scroll transition',
    stages: [
      ['Section layout', 'React renders the studio introduction, services and portfolio.'],
      ['Scroll observer', 'An observer detects when a section enters the viewport.'],
      ['Motion transition', 'Framer Motion runs the entrance sequence for that section.'],
      ['Work gallery', 'The revealed work responds to pointer interactions on individual items.'],
    ],
    check: 'Is every section readable when motion is turned off?',
    tradeoff: 'Section-level triggers keep the choreography modular. Overlapping entrances can compete for attention on short screens.',
  },
  'advanced-rag-chatbot': {
    action: 'Trace a proposed query',
    stages: [
      ['Query expansion', 'The planned pipeline expands a question to explore related terms.'],
      ['Hybrid retrieval', 'Dense vectors find semantic matches while BM25 looks for literal terms.'],
      ['Neural reranking', 'A cross-encoder scores passages against the original question.'],
      ['Cited answer', 'The response stage would connect generated claims to specific source pages.'],
    ],
    check: 'Does reranking improve citation accuracy enough to justify the extra wait?',
    tradeoff: 'Reranking can improve passage selection, but every extra candidate adds inference cost and latency.',
  },
  'automl-platform': {
    action: 'Trace a proposed training run',
    stages: [
      ['Dataset intake', 'The proposed workflow reads a CSV or spreadsheet and profiles missing values and column types.'],
      ['Feature preparation', 'Preprocessing would handle missing values, categories and scale differences.'],
      ['Model comparison', 'Workers would compare candidate models using cross-validation and a shared metric.'],
      ['Model review', 'A leaderboard and SHAP explanations would help the user choose a model for deployment.'],
    ],
    check: 'Are preprocessing steps fitted only on the training portion of each fold?',
    tradeoff: 'Testing more model families improves coverage but raises compute costs. Cross-validation makes comparisons more useful at the cost of extra training runs.',
  },
};
