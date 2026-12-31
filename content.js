// All the words and numbers on the site. Edit this file to change them.
const CONTACT = {
  email: 'mithramedavarapu999@gmail.com', // from the resume
  place: 'Gurugram, India',
  github: 'https://github.com/M-Mithra',
  linkedin: 'https://www.linkedin.com/in/medavarapu-atchutha-rama-murthy-055924244/'
};
const GH = CONTACT.github + '/';

// Which case study to show: the data-case name of a section in index.html, or '' for none. Only 'finance' exists so far.
const CASE_STUDY = 'finance';

// What comes out of the portal at the end: 'core' (the agent as light, with its 15 tools) or 'robot'. Add ?end=robot to the address to compare.
const ENDING = 'core';
// The finance case study. Kinds of question, in plain words, in the order of case-data.js.
const CASE_ROWS = ['Total for a month', 'Two months together', 'A range of months', 'One shop', 'A shop never used', 'One category', 'All categories', 'The N largest', 'The single largest', 'Compare two months', 'Why it changed', 'Compare with a missing month', 'A month with no data', 'An impossible number', 'An impossible month', 'No month given', 'Not its job'];
// Cause, wrong answers before, wrong answers left, what happened, the fix. Which rows each covers is checked in case.js.
const CASE_CAUSES = [ // name, rows of the grid, a real question, what it did before, what it does now (numbers from the recorded replies)
  ['Wrong length of list', [6, 7, 8], 'What was the largest payment in 2025-06?', ['list', 5, 'Listed five'], ['list', 1, 'Shows the one']],
  ['Answered a different question', [2, 4, 5, 10], 'What did I put towards transport in June 2025?', ['part', 1, 'Whole month: 3,173.03'], ['part', 26.36 / 3173.03, 'Transport: 26.36']],
  ['Accepted an impossible number', [13], 'Show -3 of my largest purchases in April 2024', ['list', -5, 'Listed five anyway'], ['asks', 'How many?', 'Asks how many you want']],
  ['Treated missing data as zero', [11], 'How do September 2025 and October 2025 compare?', ['gap', '0.00', 'Called it a decrease'], ['gap', 'No data', 'Asks for the statement']]
];

// August from the finance agent's sample statement (made-up data): day, payment, amount, printed balance, category. Opening balance 2,500.00.
const AUGUST = [
  [1, "Monthly apartment rent", -1450.0, 1050.0, "Housing"],
  [1, "Monthly transit pass", -45.0, 1005.0, "Transport"],
  [2, "Monthly salary deposit", 5200.0, 6205.0, "Salary"],
  [3, "Electricity bill", -88.5, 6116.5, "Utilities"],
  [3, "Water and sewer bill", -41.2, 6075.3, "Utilities"],
  [4, "Internet service", -64.99, 6010.31, "Utilities"],
  [5, "Video streaming subscription", -15.99, 5994.32, "Subscriptions"],
  [5, "Cloud storage subscription", -9.99, 5984.33, "Subscriptions"],
  [6, "Gym membership", -39.0, 5945.33, "Health"],
  [6, "Weekly grocery shopping", -49.43, 5895.9, "Groceries"],
  [7, "Corner store groceries", -24.27, 5871.63, "Groceries"],
  [8, "Coffee and pastry", -5.82, 5865.81, "Dining"],
  [9, "Lunch", -12.9, 5852.91, "Dining"],
  [11, "Fuel fill-up", -48.23, 5804.68, "Transport"],
  [12, "Pharmacy", -39.84, 5764.84, "Health"],
  [13, "Weekly grocery shopping", -84.36, 5680.48, "Groceries"],
  [14, "Corner store groceries", -16.07, 5664.41, "Groceries"],
  [15, "Movie tickets", -14.93, 5649.48, "Entertainment"],
  [16, "Dinner", -60.95, 5588.53, "Dining"],
  [17, "Clothing", -83.92, 5504.61, "Shopping"],
  [18, "Fuel fill-up", -46.8, 5457.81, "Transport"],
  [18, "Round-trip flight", -425.0, 5032.81, "Travel"],
  [19, "Hotel stay", -382.4, 4650.41, "Travel"],
  [20, "Weekly grocery shopping", -58.6, 4591.81, "Groceries"],
  [21, "Corner store groceries", -22.76, 4569.05, "Groceries"],
  [22, "Ride share", -28.3, 4540.75, "Transport"],
  [23, "Books", -22.58, 4518.17, "Shopping"],
  [24, "Fast food", -18.81, 4499.36, "Dining"],
  [25, "Concert tickets", -120.0, 4379.36, "Entertainment"],
  [27, "Weekly grocery shopping", -74.81, 4304.55, "Groceries"],
  [28, "Fuel fill-up", -55.22, 4249.33, "Transport"],
  [29, "Parking", -9.0, 4240.33, "Transport"]
];

// The four project scenes: card id, headline, one line of text, the steps of the animation, and how much scrolling each step gets.
const CHAPTERS = [
  ['finance', 'Personal Finance Agent', 'An agent I built. Ask why your spending changed: it picks a tool, checks the result, and decides whether to look deeper before it answers.', ['Statement', 'Question', 'Agent loop', 'Answer'], [1, 1, 2, 1]],
  ['masters', 'Detect the anomaly', 'Five streams of data look the same, until one breaks away. My master\'s thesis asks how few samples it takes to find it.', ['Streams', 'Samples', 'Compare', 'Evidence'], [1, 1, 1.4, 1.2]],
  // CARNATIC PROJECT, hidden for now. To bring it back, uncomment the lines marked CARNATIC in this file (3 places).
  // ['tala', 'Carnatic rhythm classifier', 'It turns a recording into an image of its sound, and a neural network reads the tala from that image. A tala is the repeating rhythm cycle.', ['Recording', 'Image', 'Network', 'Tala'], [.8, 1.1, 1, 1]],
  ['mmd', 'Kernel two-sample testing', 'Do two sets of data come from the same source? My B.Tech thesis tested that without assuming what the data looks like.', ['Groups', 'Kernel', 'Shuffles', 'Verdict'], [.8, 1.1, 1.3, 1]]
];
const SEASONS = [
  { name: 'IIT Kharagpur', when: '2021 to 2026', cards: ['iit', 'micro', 'mmd', 'anomaly', 'masters', 'ta'] },
  { name: 'Building and testing AI', when: '2024 to 2026', cards: ['finance', 'outlier'] },
  { name: 'Right now', when: '2026', cards: ['blackrock', 'chegg', 'mercor'] }
];
// Skills, shown as a row of covers. Each: picture (drawn in covers.js), name, what I did, and the card to open, if there is one.
const SKILLS = [
  ['build', 'Building AI agents, MCP', 'My finance agent picks its tools and checks its own work. Other apps can use it through MCP.', 'finance'],
  ['rag', 'RAG and LangGraph', 'Agents that look things up first, and work as a team.'],
  ['agent', 'Agent evaluation', '12 agent tasks across 4 models, built to show where and why an agent fails.', 'outlier'],
  ['llm', 'LLM evaluation', '115 AI tasks checked for good reasoning and correct facts.', 'outlier'],
  ['rubric', 'Scoring rubrics', 'Clear rules for scoring an agent. I wrote them for all 12 of my agent tasks.', 'outlier'],
  ['anomaly', 'Anomaly detection', 'Finds the one abnormal data stream, with more than 96% accuracy.', 'anomaly'],
  ['stats', 'Statistical testing', 'Tells whether two sets of data really differ, or it is only luck.', 'mmd'],
  // CARNATIC: to link this skill to the project again, add , 'tala' at the end of the next line.
  ['net', 'Deep learning', 'A PyTorch neural network that names the rhythm of a song.'],
  ['python', 'Python', 'My main language, for agents, simulations and tests.', 'finance'],
  ['java', 'Java and Spring Boot', 'Fixing and testing finance software at BlackRock.', 'blackrock'],
  ['sql', 'SQL', 'Pulling the right rows out of a big table.'],
  ['tools', 'Git and other tools', 'Git, GitHub, Azure DevOps, Maven, JUnit, Postman, Docker and Jupyter.']
];

const SHELVES = [
  { id: 'projects', title: 'Projects', cards: [
    { id: 'finance', lab: true, big: 'Off by 41.20', tone: 'coral', wide: true, name: 'Personal Finance Agent', sub: 'Refuses to answer when the numbers don\'t add up',
      about: 'An agent I designed and built. It answers questions about spending from a bank file. Code computes every figure and checks it again before the agent replies.',
      chart: { title: 'Wrong answers on 1,020 test questions', rows: [['Before the fixes', 28.4], ['After four fixes', 6.3], ['Final version', 1.8]],
        note: 'Run without an AI model, 28 Dec 2026. The final version answered 82.6% correctly and declined or asked back on 15.6%. The data is made up, and Claude wrote the questions, the grader and the fixes, so questions from real people would be a fairer test.' },
      points: ['The agent runs in a loop: plan, run a tool, check the result, and decide whether it needs another tool. For "Why did my spending change?" it starts with 1 tool and adds 4 more itself.',
        'I wrote the loop directly in Python, without LangChain. An AI model (Ollama or Gemini) can be switched on to choose the tools, and code still does all the maths and checks it.',
        'It also runs as an MCP server, so Claude Desktop or a LangChain agent can use the same tools.',
        'PDF statements are used only if they match their own printed balances, to the cent.',
        'Teaching it more wordings first made it wrong more often on new questions, because it guessed more. Making it ask when unsure brought that down.',
        '803 automated tests: 801 pass, and 2 are skipped because they need a live model (29 Dec 2026).'],
      links: [['Try it in your browser', 'https://m-mithra.github.io/personal-finance-agent/'], ['See the code', GH + 'personal-finance-agent']] },
    { id: 'mmd', lab: true, big: '18x', tone: 'light', wide: true, name: 'Kernel two-sample testing', sub: 'B.Tech thesis, Jan to Apr 2025',
      about: 'A statistical test that tells whether two sets of data come from the same source, without assuming what the data looks like.',
      points: ['Separated two image sets, MNIST and Fashion-MNIST, at 18 times the detection threshold.',
        'The same idea helps in evaluation, for example to check whether a new model version really behaves differently.'] },
    // CARNATIC: the project card.
    // { id: 'tala', big: '94%', tone: 'teal', name: 'Carnatic rhythm classifier', sub: 'Names the tala from a recording, 2023 to 2024',
    // about: 'Listens to a Carnatic music recording and names its tala, the repeating rhythm cycle.',
    // points: ['The Random Forest model named 17 of 18 test recordings correctly (94%).', 'Compared Random Forest, Decision Tree and neural network models on 118 recordings.', 'Each recording becomes a 40 by 120 image of its sound features, and the neural network classifies that image into one of four talas.', 'Built with PyTorch, scikit-learn and LibROSA.'],
    // links: [['See the code', GH + 'Rhythmic-Beat-Prediction']] }
  ] },
  { id: 'work', title: 'Evaluation work and experience', cards: [
    { id: 'outlier', big: '12 agent tasks', tone: 'coral', name: 'Outlier', sub: 'AI/ML evaluation engineer, Nov 2024 to Jun 2026',
      about: 'Built tests that show where and why AI agents and language models fail.',
      points: ['12 agent tasks across 4 models, each with a scoring rubric.', 'Benchmarks for 6 projects, covering reasoning, factuality and hallucination.', '115 language model tasks evaluated. Quality rating: 4 out of 5.'] },
    { id: 'mercor', big: '~150 reviews', tone: 'mint', name: 'Mercor', sub: 'Workflow reviewer, freelance, since Oct 2026',
      about: 'Reviews recordings of finance and software professionals at work.',
      points: ['Reviewed about 150 expert-recorded workflow tasks.', 'Wrote about 15 workflow tasks.'] },
    { id: 'chegg', big: '~40 questions', tone: 'light', name: 'Chegg AI', sub: 'Consultant, advanced mathematics: linear algebra, probability, statistics and more, since Sep 2026',
      about: 'Advanced mathematics questions and solutions for AI model training, across many topics.',
      points: ['Topics include trigonometry, linear algebra, probability and statistics.', 'Wrote about 40 questions and evaluated the model\'s answers to them.', 'Wrote a full step-by-step solution for each one.'] },
    { id: 'blackrock', big: '15+ issues', tone: 'teal', name: 'BlackRock', sub: 'Analyst, since Jun 2026',
      about: 'Backend work on finance software, in Java and Spring Boot.',
      points: ['Resolved more than 15 production issues for over 200 business users.', 'Fixed bugs that unblocked 3 of 11 teams.'] }] },
  { id: 'research', title: 'Research and teaching', cards: [
    { id: 'masters', lab: true, big: 'Find the anomaly', tone: 'light', wide: true, name: 'Asymptotic analysis of anomaly detection', sub: 'Master\'s thesis, IIT Kharagpur, Jul 2025 to Apr 2026',
      about: 'Extends my internship. Several data streams run at once and one behaves differently. How few samples do you need to find it, when you know nothing about either kind of data?',
      points: ['Compares several detection methods against the best result possible in theory.',
        'Proves why the stopping line should fall like 1/n. The original paper had chosen that from simulations, without a reason.',
        'Every figure can be rebuilt from scripts. All 48 automated tests that can run on a laptop pass, and 1 is skipped (29 Dec 2026).'],
      links: [['See my research page', 'research.html'], ['See the code', GH + 'Asymptotic-Analysis-of-Anomaly-Detection']] },
    { id: 'anomaly', lab: true, big: '40% faster', tone: 'mint', wide: true, name: 'Anomaly detection', sub: 'Project intern, IIT Kharagpur, May to Jul 2025',
      about: 'Watches streams of data and spots the one that stops behaving normally, without assuming how the data is distributed.',
      points: ['More than 96% accuracy, with 5,000 simulated trials for each setting.', 'About 40% fewer samples to reach 95% accuracy than with a slower-shrinking threshold (normally distributed data).', 'Includes a simulator for generating the data streams and analysing stopping times.'],
      links: [['See the code', GH + 'Anomaly-Detection-for-Nonparametric-Data']] },
    { id: 'ta', big: '180 students', tone: 'coral', name: 'Teaching assistant', sub: 'IIT Kharagpur, Jul 2025 to Apr 2026',
      about: 'Guided 180 students through digital communication labs.', points: ['Covered signal modulation, filtering and channel bandwidth.'] }] },
  { id: 'education', title: 'Education', cards: [
    { id: 'iit', big: 'B.Tech + M.Tech', tone: 'teal', name: 'Dual degree in Electronics', sub: 'M.Tech in Vision and Intelligent Systems, 2021 to 2026', about: 'A five-year dual degree at IIT Kharagpur: a B.Tech in Electronics, and an M.Tech specialised in Vision and Intelligent Systems.', points: ['Joined through JEE Advanced, with All India Rank 255.', 'CGPA: 7.64 out of 10.'] },
    { id: 'micro', big: 'Micro-specialisation', tone: 'mint', name: 'Entrepreneurship and Innovation', sub: 'IIT Kharagpur', about: 'A micro-specialisation in Entrepreneurship and Innovation, taken at IIT Kharagpur along with my degree.', points: [] }] }
];
