import { CATEGORY_PROJECTS } from './projectsData';

// The optional third field points to journal IDs for concepts that aren't named
// literally in the stack (for example, SQL in a PostgreSQL project).
type Tool = [name:string, use:string, journals?:string[]];
type Drawer = {label:string; tools:Tool[]};

export const drawers:Drawer[] = [
  {label:'Frontend',tools:[
    ['React','Compose interfaces from reusable components and keep them in sync with data.'],
    ['Next.js','Combine server-rendered pages and interactive React views in one application.'],
    ['Tailwind CSS','Build responsive layouts with a shared set of spacing, color and type utilities.'],
    ['Responsive UI','Adapt navigation, typography and layout to the space available.',['virtual-classroom','agency','knowledge-hub']],
    ['State management','Keep related views consistent when a user changes data.',['campus-cart','dice-master','virtual-classroom']],
    ['Redux','Share cart and listing updates across components with Redux Toolkit.',['campus-cart']],
  ]},
  {label:'Backend',tools:[
    ['Node.js','Handle requests, background events and live connections in JavaScript.'],
    ['Express','Route HTTP requests through middleware for access checks and data handling.'],
    ['FastAPI','Expose Python application logic through typed HTTP endpoints.'],
    ['REST APIs','Connect the interface to resources through HTTP requests.',['knowledge-hub','movies-watch','automl-platform']],
    ['JWT & sessions','Verify identity and manage access to protected resources.',['api-guard','knowledge-hub']],
    ['API integration','Connect to external services and handle their responses.',['pokedex','movies-watch','tools-station']],
    ['Redis','Keep frequently accessed values in memory with expiration rules.'],
  ]},
  {label:'Languages',tools:[
    ['C++','Practice algorithms, memory management and data structures.'],
    ['Python','Build data workflows, evaluation pipelines and API services.',['eval-chatbot-ui','knowledge-hub','advanced-rag-chatbot','automl-platform']],
    ['JavaScript','Handle browser events, asynchronous data and interface updates.'],
    ['TypeScript','Catch mismatched data shapes at development time.'],
    ['SQL','Query relational data, join tables and aggregate events.',['api-guard','automl-platform']],
    ['HTML5','Structure documents with meaningful elements and browser-native controls.'],
    ['CSS3','Build layouts, transitions and perspective effects in the browser.',['pokedex','agency','dice-master']],
  ]},
  {label:'Databases',tools:[
    ['MongoDB','Store and retrieve documents such as listings, chat history and tenant records.'],
    ['PostgreSQL','Organize structured records and query analytics with SQL.'],
    ['MongoDB Atlas','Run managed MongoDB clusters and configure database access.'],
    ['SQL','Group and filter structured records for reporting.',['api-guard','automl-platform']],
    ['Qdrant','Search for related passages using vectors and metadata filters.',['advanced-rag-chatbot']],
    ['Vector databases','Find semantically related text using embedding similarity.',['advanced-rag-chatbot']],
  ]},
  {label:'GenAI & LLMs',tools:[
    ['LLMs','Generate or assess a response using a language model.',['eval-chatbot-ui','advanced-rag-chatbot']],
    ['RAG','Retrieve source passages before generating a grounded answer.',['advanced-rag-chatbot']],
    ['LangChain','Connect retrieval, prompt templates and model calls.'],
    ['LangGraph','Represent a multi-step AI workflow as a graph with persistent state.',['advanced-rag-chatbot']],
    ['LLM orchestration','Coordinate language model calls with retrieval and evaluation steps.',['advanced-rag-chatbot','eval-chatbot-ui']],
    ['Prompt engineering','Specify tasks, constraints and output formats for a language model.'],
    ['Reranking','Rescore retrieved passages against the original question.',['advanced-rag-chatbot']],
    ['Embeddings','Represent documents and queries as vectors for semantic matching.',['advanced-rag-chatbot']],
    ['RAG evaluation','Check whether retrieved sources support the generated answer.',['advanced-rag-chatbot']],
    ['AI agents','Coordinate tools and model decisions across multiple steps.',['advanced-rag-chatbot']],
  ]},
  {label:'AI & ML',tools:[
    ['Model evaluation','Compare model outputs against a consistent benchmark.',['eval-chatbot-ui','automl-platform']],
    ['NumPy','Work with arrays and vectorized numerical operations.'],
    ['Pandas','Clean, transform and analyze tabular datasets.'],
    ['Scikit-learn','Train and compare estimators using shared evaluation methods.'],
    ['Machine learning','Fit models to data and assess how well they generalize.',['automl-platform']],
    ['Deep learning','Explore neural networks and learned representations.'],
    ['NLP','Analyze natural language and retrieve relevant information from text.',['advanced-rag-chatbot']],
  ]},
  {label:'Developer tools',tools:[
    ['RabbitMQ','Queue events so analytics can run separately from request handling.'],
    ['Docker','Package a service and its runtime dependencies in a container.'],
    ['Git','Track changes and manage separate lines of development.'],
    ['GitHub','Share source code and collaborate on changes.'],
    ['Postman','Send test requests and inspect API responses.'],
    ['VS Code','Edit, navigate and debug a codebase.'],
    ['Chrome DevTools','Inspect layouts, network requests and animation timing.'],
    ['AWS','Work with cloud infrastructure and managed services.'],
    ['CI/CD','Automate checks, builds and deployment steps.'],
  ]},
];

const projects=Object.values(CATEGORY_PROJECTS).flat();
function canonical(name:string) {
  return name.toLowerCase().replace(/\s/g,'').replace(/^tailwindcss$/,'tailwind');
}

export function relatedProjects([name,,ids]:Tool) {
  return projects.filter(p=>ids ? ids.includes(p.id) :
    p.techStack.some(tech=>canonical(tech)===canonical(name)));
}

export const icons:Record<string,string>={
  React:'react','Next.js':'nextjs','Tailwind CSS':'tailwind',Redux:'redux',
  'Node.js':'nodejs',FastAPI:'fastapi',Redis:'redis','C++':'cplusplus',
  Python:'python',JavaScript:'javascript',TypeScript:'typescript',HTML5:'html5',CSS3:'css3',
  MongoDB:'mongodb',PostgreSQL:'postgresql',Docker:'docker',Git:'git',AWS:'aws',
};
