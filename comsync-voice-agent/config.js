// PrepTalk config — edit prompts/questions here, no build step needed.
window.PREPTALK_CONFIG = {
  agentName: "PrepTalk",
  greeting:
    "Hi! I am PrepTalk, your interview practice partner. Say 'give me a question' and I will ask you one. Answer out loud, then say 'feedback' for quick tips.",
  voice: { lang: "en-IN", rate: 1.0, pitch: 1.0 },
  questions: {
    interview: [
      "Tell me about yourself in about one minute.",
      "Explain the difference between state and props in React.",
      "How does a REST API work, and what status codes do you use most?",
      "Walk me through a project you built and one hard bug you fixed.",
      "What is the difference between SQL and NoSQL databases?",
      "How would you optimise a slow web page?",
      "Explain how authentication with JWT works.",
      "Why should we hire you for this role?"
    ],
    dsa: [
      "How would you find duplicates in an array efficiently?",
      "Explain binary search and when it fails.",
      "How do you detect a cycle in a linked list?",
      "What is the time complexity of quicksort in the worst case, and why?",
      "How would you reverse a string without extra space?",
      "Explain BFS versus DFS with one use case each."
    ],
    hr: [
      "Tell me about a time you worked in a team under a deadline.",
      "What is your biggest strength, with an example?",
      "Describe a failure and what you learned from it.",
      "Where do you see yourself in two years?",
      "Why do you want to join our company?"
    ]
  },
  knowledge: [
    { keys: ["react hook", "hooks"], reply: "React hooks let function components use state and lifecycle features. useState stores local state, useEffect runs side effects like API calls, and useMemo caches expensive calculations. Hooks must be called at the top level, never inside loops or conditions." },
    { keys: ["rest api", "rest"], reply: "A REST API exposes resources over HTTP. GET reads, POST creates, PUT or PATCH updates, DELETE removes. Common status codes: 200 OK, 201 Created, 400 bad request, 401 unauthorised, 404 not found, and 500 server error." },
    { keys: ["tell me about yourself"], reply: "Use present, past, future: who you are now, your internships and projects, then why this role. Keep it under ninety seconds and end with what you bring to the team." },
    { keys: ["nervous", "scared", "anxious"], reply: "That is completely normal. Breathe in for four counts, out for six, twice. Interviewers want to see how you think, not perfection. Practise one answer out loud with me right now." },
    { keys: ["jwt", "authentication"], reply: "With JWT, the server signs a token after login. The client sends it in the Authorization header. The server verifies the signature on each request without storing session state. Keep tokens short-lived and never store secrets in them." },
    { keys: ["sql", "nosql", "database"], reply: "SQL databases like MySQL store structured data in tables with relations and strong consistency. NoSQL like MongoDB stores flexible documents and scales horizontally. Choose based on your data shape and query patterns." }
  ]
};
