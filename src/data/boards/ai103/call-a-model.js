export default {
  id: "call-a-model",
  num: 5,
  domain: "genai",
  layout: "code",
  title: "Call a model, no keys",
  tagline: "The six-line Python call every AI-103 question assumes.",
  brief:
    "Contoso's support tool must call its chat model, a deployment named prod-chat. Security has banned API keys, so the app signs in with its own identity.",
  requirements: [
    "Sign in with Microsoft Entra ID, never an API key",
    "Use the OpenAI v1 endpoint of the Foundry resource",
    "Call the deployment named prod-chat",
    "Print the text of the reply",
  ],
  lang: "python",
  code: `# azure.identity and openai are imported

token = get_bearer_token_provider(
    {{cred}}(), "{{scope}}")
client = OpenAI(
    base_url=RESOURCE + "{{path}}",
    api_key=token)

r = client.responses.create(
    model="{{model}}",
    input="Summarize the returns policy.")
print(r.{{out}})`,
  nodes: [
    { id: "cred", role: "Credential", hint: "Finds an identity by itself: managed identity in Azure, your CLI login on a laptop." },
    { id: "scope", role: "Token scope", hint: "The audience the token is requested for when calling models." },
    { id: "path", role: "Endpoint path", hint: "The path that makes the standard OpenAI client work with no API version." },
    { id: "model", role: "Model value", hint: "What Azure expects in the model parameter." },
    { id: "out", role: "Reply text", hint: "The property that holds the whole generated answer as one string." },
  ],
  cards: {
    "default-cred": { short: "DefaultAzureCredential", what: "Tries environment variables, workload identity, managed identity, then developer logins, in that order.", code: true },
    "ai-scope": { short: "https://ai.azure.com/.default", what: "The Entra ID scope for calling Foundry models.", code: true },
    "v1-path": { short: "/openai/v1/", what: "The OpenAI-compatible endpoint. No api-version needed.", code: true },
    "deployment-name": { short: "prod-chat", what: "The name you gave the deployment.", code: true },
    "output-text": { short: "output_text", what: "The Responses API's convenience property with the full reply text.", code: true },
    "key-cred": { short: "AzureKeyCredential", what: "Wraps an API key for Foundry Tools clients.", code: true },
    "arm-scope": { short: "https://management.azure.com/.default", what: "The scope for Azure Resource Manager, the control plane.", code: true },
    "base-model": { short: "gpt-5-mini-2025-08-07", what: "A base model name and version.", code: true },
    "choices-text": { short: "choices[0].text", what: "The reply shape of the legacy Completions API.", code: true },
  },
  slots: { cred: "default-cred", scope: "ai-scope", path: "v1-path", model: "deployment-name", out: "output-text" },
  notes: {
    cred: "DefaultAzureCredential uses the app's managed identity in Azure and your own login locally. Same code in both places.",
    scope: "Model calls ask for a token for https://ai.azure.com/.default. The provider refreshes it for you.",
    path: "The /openai/v1/ path lets the plain OpenAI client talk to Azure with no api-version parameter.",
    model: "For a deployed model, model= is the name of YOUR deployment, not the base model behind it.",
    out: "output_text is the whole reply as a string. The Responses API is the recommended API for new apps.",
  },
  decoys: [
    { card: "key-cred", why: "AzureKeyCredential is key-based sign-in, which the requirement bans. Keys also bypass role-based access." },
    { card: "arm-scope", why: "That scope is for managing Azure resources. A token for it is rejected by the model endpoint." },
    { card: "base-model", why: "This model is deployed, so pass its deployment name: prod-chat. Only instant access (preview) takes a model name with no deployment." },
    { card: "choices-text", why: "choices[0].text belongs to the old Completions API. A Responses result exposes output_text." },
  ],
  trap: "For a deployed model, model= takes the deployment name. Passing the base model name is the classic wrong answer.",
  takeaways: [
    "Keyless = DefaultAzureCredential + a token provider. Pass the provider itself as api_key.",
    "Deployed model: model= is your deployment name, not the base model.",
    "The /openai/v1/ endpoint needs no api-version.",
  ],
  curveballs: [
    {
      twist: "The app now runs in App Service with two identities attached, and must use one specific user-assigned identity.",
      affects: ["cred"],
      answer: "Only the credential changes. Use ManagedIdentityCredential with that identity's client ID (or pass managed_identity_client_id to DefaultAzureCredential). Scope, endpoint and model stay the same.",
    },
    {
      twist: "The team swaps the deployment for a cheaper model but wants no code change in the call.",
      affects: ["model"],
      answer: "Nothing in the code changes if the new model is deployed under the same deployment name. That is why code targets the deployment name: you can change what sits behind it.",
    },
  ],
  review: [
    {
      node: "cred",
      text: "The app passes token_provider() to api_key, so it starts with a valid token.",
      flaw: { why: "Calling the provider once hands over a single token that expires in about an hour.", fix: "Pass the provider itself: api_key=token_provider." },
    },
    { node: "model", text: "The code sets model to the deployment name, which the team also stores in configuration." },
    {
      node: "scope",
      text: "API keys are still enabled on the resource as a fallback in case the token fails.",
      flaw: { why: "Any holder of a key gets full access with no role check, so keys are not really banned.", fix: "Set disableLocalAuth to true on the resource." },
    },
    { node: "cred", text: "The app's managed identity has a role on the Foundry resource that allows model inference." },
    { node: "out", text: "The app reads output_text, and logs the usage numbers from the same response for cost tracking." },
  ],
};
