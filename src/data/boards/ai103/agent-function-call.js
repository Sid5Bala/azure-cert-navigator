export default {
  id: "agent-function-call",
  num: 8,
  domain: "genai",
  layout: "code",
  title: "Agent function-call loop",
  tagline: "The agent asks. Your code runs it. You send the answer back.",
  brief:
    "Contoso's HR agent has a leave-balance function, and the code must run it itself. Build the agent with the current Foundry SDK, spot the call in the response, then return the result.",
  requirements: [
    "Create the agent as a versioned prompt agent",
    "Find the function call in the response output",
    "Run the function in the app, not in Foundry",
    "Send the result back with the matching call id",
  ],
  lang: "python",
  code: `# project, conv, leave, run() exist. N = "hr"
agent = project.agents.{{create}}(
    agent_name=N,
    definition={{defn}}(
        model="gpt-5-mini", tools=[leave]))
openai = project.get_openai_client(agent_name=N)
r = openai.responses.create(
    conversation=conv.id, input=q)
for item in r.output:
    if item.type == "{{type}}":
        out = {{out}}(
            type="function_call_output",
            {{cid}}=item.call_id,
            output=run(item))
openai.responses.create(
    conversation=conv.id, input=[out])`,
  nodes: [
    { id: "create", role: "Create method", hint: "Makes the agent, or adds a new immutable version of it." },
    { id: "defn", role: "Agent definition", hint: "The class that holds the model, instructions and tools of an agent Foundry runs from config." },
    { id: "type", role: "Output item type", hint: "The type of the item in the response that asks your app to run a function." },
    { id: "out", role: "Result class", hint: "The input item that carries your function's result back to the agent." },
    { id: "cid", role: "Match key", hint: "The argument that ties the result to the call it answers." },
  ],
  cards: {
    "create-version": { short: "create_version", what: "Creates the agent, or adds a new immutable version.", code: true },
    "prompt-def": { short: "PromptAgentDefinition", what: "Config for a prompt agent: model, instructions, tools.", code: true },
    "fn-call": { short: "function_call", what: "The output item type for a function the agent wants run.", code: true },
    "fn-output": { short: "FunctionCallOutput", what: "The input item that returns a function result.", code: true },
    "call-id": { short: "call_id", what: "The id of the call that this output answers.", code: true },
    "create-agent": { short: "create_agent", what: "The classic method that made an agent with threads and runs.", code: true },
    "tool-call-id": { short: "tool_call_id", what: "The classic name for the id of a tool call.", code: true },
    "submit-outputs": { short: "submit_tool_outputs", what: "The classic method that sent tool results to a run.", code: true },
    "requires-action": { short: "requires_action", what: "A classic run status that means it waits for tool outputs.", code: true },
  },
  slots: { create: "create-version", defn: "prompt-def", type: "fn-call", out: "fn-output", cid: "call-id" },
  notes: {
    create: "create_version makes the agent or adds a version. Versions are immutable, and the endpoint uses the latest one unless you pin it.",
    defn: "PromptAgentDefinition holds model, instructions and tools. Foundry runs the agent from this config.",
    type: "The agent only proposes the call. It shows up as a function_call item in response.output.",
    out: "FunctionCallOutput with type function_call_output returns the result as the next input.",
    cid: "call_id links the result to the call it answers. Copy it from the item.",
  },
  decoys: [
    { card: "create-agent", why: "create_agent belongs to the classic API and is gone from the 2.x SDK. Classic agents retire on March 31, 2027." },
    { card: "tool-call-id", why: "tool_call_id is the classic name. Responses outputs use call_id." },
    { card: "submit-outputs", why: "submit_tool_outputs answers a classic run. With responses you send a new input that holds the function output." },
    { card: "requires-action", why: "requires_action is a classic run status. Nothing is polled here: you look for a function_call item in the output." },
  ],
  trap: "Classic names (create_agent, requires_action, tool_call_id) are the wrong answers. The new API says create_version, function_call and call_id.",
  takeaways: [
    "Agent builds are versioned: create_version with a PromptAgentDefinition.",
    "The agent proposes a function_call. Your app runs it.",
    "Reply with FunctionCallOutput and the same call_id.",
  ],
  curveballs: [
    {
      twist: "The solution must also add an MCP tool, and each of its calls needs a person's approval.",
      affects: ["type", "out", "cid"],
      answer: "Look for an item of type mcp_approval_request and answer it with McpApprovalResponse, using approve and approval_request_id=item.id. The create and definition lines stay the same.",
    },
    {
      twist: "Version 2 of the agent has a new instruction, and the app must keep using version 1 until testing ends.",
      affects: ["create"],
      answer: "Calling create_version adds version 2 and the endpoint then uses the latest by default. Pin version 1 in the call that runs the agent until testing is done.",
    },
  ],
  review: [
    { node: "type", text: "The loop checks for function_call items and runs the function in the app." },
    {
      node: "create",
      text: "The app calls create_version on every user request to keep the agent fresh.",
      flaw: { why: "Every call adds another immutable version. Creating on every request piles up versions for nothing.", fix: "Create the version once per release, and only run the agent per request." },
    },
    { node: "cid", text: "The result copies call_id from the function_call item, so the agent matches it to its call." },
    {
      node: "out",
      text: "When the agent asks for three functions, each result goes in a separate follow-up call.",
      flaw: { why: "The agent waits for every result. Sending them one by one leaves the first calls unanswered.", fix: "Collect every FunctionCallOutput and send them in one follow-up call." },
    },
    { node: "defn", text: "The leave tool is declared in PromptAgentDefinition, so the agent knows it exists." },
  ],
};
