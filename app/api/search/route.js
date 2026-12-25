import { source } from "../../../lib/source.js";
import { createFromSource } from "fumadocs-core/search/server";

const guides = createFromSource(source, {
  language: "english"
});

// Readers often know the task before they know the command. Resolve those
// phrases against real headings so renaming a section cannot leave a dead link.
const phrases = {
  "/#add-bored-to-your-server": ["add bored", "add bored to my server", "invite bored", "invite the bot"],
  "/#find-a-command": ["prefix", "prefix commands", "mention commands", "server commands", "slash commands"],
  "/#example-server-help": ["help", "find commands", "browse commands"],
  "/command-aliases#add-an-alias": ["alias", "aliases", "mention aliases", "use an alias", "prefix aliases", "command shortcuts"],
  "/streaks#member-commands": ["streak", "daily streak", "message streak", "claim streak"],
  "/user-app#example-account-help": ["user apps commands", "user app commands", "my apps commands", "account commands"],
  "/user-app#example-account-actions": ["apps menu", "context menu", "context menus", "message actions", "profile actions"],
  "/media#save-emojis-and-stickers": ["add emojis", "add sticker", "save emojis", "save a sticker"],
  "/moderation#purge-messages": ["purge messages", "delete messages from a user"],
  "/user-app": ["user install", "user apps", "user app", "add to account", "use bored in dms", "my apps", "add to my apps", "is bored free", "dm commands", "group chats"],
  "/user-app#example-repost": ["repost in dms", "repost in dm", "repost in a dm"],
  "/user-app#example-translate-message": ["translate", "translate message", "translate in dms", "translate a message"],
  "/user-app#more-in-the-apps-menu": ["transcribe message", "convert to gif", "quote message"],
  "/booster": ["boost the support server", "booster", "perks", "support server perks"],
  "/user-app#set-your-timezone": ["time zone", "timezone set", "timezone view"],
  "/confessions#check-your-settings": ["confessions config", "confessions settings"],
  "/user-app#play-games-with-a-friend": ["play games with a friend", "play with a friend", "games in dms", "dm games"],
  "/user-app#example-remind-message": ["remind me", "remind me later"],
  "/user-app#come-back-to-a-message": ["message reminder", "cancel a reminder"],
  "/user-app#choose-who-sees-replies": ["private replies", "private mode"],
  "/activity-stats": ["server stats", "server activity", "analytics"],
  "/roles/button-roles": ["self roles", "self assignable roles", "role buttons"],
  "/roles/dropdown-role-menus": ["role menus", "role menu", "dropdown roles"],
  "/ticketing": ["ticketing", "support tickets"],
  "/ticketing/setup#run-quick-setup": ["set up tickets", "support panel", "create a ticket panel"],
  "/ticketing/panels-and-options#resend-a-panel": ["resend panel", "resend ticket panel"],
  "/ticketing/customization#forms": ["ticket form", "ticket forms", "ticket questions", "ticket answers", "form answers"],
  "/ticketing/customization#welcome-messages": ["ticket welcome", "ticket welcome message"],
  "/ticketing/logs": ["ticket log", "ticket logs", "close logs", "close log", "transcript", "transcripts", "ticket transcript", "ticket transcripts"],
  "/ticketing/logs#ratings": ["ticket rating", "ticket ratings", "rate a ticket"],
  "/ticketing/commands#private-staff-notes": ["staff notes", "private notes", "ticket notes"],
  "/ticketing/commands#reopen-or-delete": ["reopen a ticket", "delete a ticket"]
};

function topicIndex() {
  const topics = new Map();
  const pages = new Map(source.getPages().map(page => [page.url, page.data]));
  for (const [url, data] of pages) {
    topics.set(data.title.toLowerCase(), { id: url, url, type: "page", content: data.title });
  }
  for (const [url, terms] of Object.entries(phrases)) {
    const [path, id] = url.split("#");
    const page = pages.get(path);
    const heading = page?.structuredData.headings.find(item => item.id === id)
      ?? page?._exports.guidePreviews?.find(item => item.id === id);
    if (!page || (id && !heading)) continue;
    const result = {
      id: `topic:${url}`, url, type: "page",
      content: heading?.content ?? page.title,
      breadcrumbs: heading ? [page.title] : []
    };
    for (const term of terms) topics.set(term, result);
  }
  return topics;
}

function commandIndex() {
  const entries = new Map();
  for (const { data, url } of source.getPages()) {
    if (url === "/changelog") continue;
    const headings = new Map(data.structuredData.headings.map(({ id, content }) => [id, content]));
    for (const [command, heading, example] of data._exports.guideCommands ?? []) {
      const key = command.toLowerCase().slice(1);
      const ownGuide = url === "/" + key.split(" ")[0];
      const score = (ownGuide ? 4 : 0) + (example ? 2 : 0) + (heading ? 1 : 0);
      if (entries.get(key)?.score >= score) continue;
      entries.set(key, {
        score,
        result: {
          id: `command:${key}`,
          content: command,
          type: "page",
          breadcrumbs: [data.title, headings.get(heading)].filter(Boolean),
          url: heading ? `${url}#${heading}` : url
        }
      });
    }
  }
  const priority = (name) => name.endsWith(" setup") ? 0 : name.split(" ").length;
  return new Map([...entries].sort(([a], [b]) => priority(a) - priority(b) || a.localeCompare(b)));
}

const commands = commandIndex();
const topics = topicIndex();

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const query = params.get("query")?.trim() ?? "";
  if (query.length > 256) return Response.json([]);
  const prefix = /^(?:[,/]|@bored\s+)/i;
  const explicit = prefix.test(query);
  const key = query.replace(prefix, "").trim().toLowerCase().replace(/\s+/g, " ").split(/ \w+:/, 1)[0];
  if (!key || params.has("tag") || params.has("locale")) return guides.GET(request);
  const exact = commands.get(key)?.result;
  const topic = topics.get(key.replace(/^how (?:to|do i|can i) /, "").replace(/\?$/, ""));
  // A named walkthrough is more useful than a passing reference to the same command.
  const matches = [];
  if (exact) {
    matches.push(topic?.url.includes("#example-") ? { ...topic, content: exact.content } : exact);
  }
  const start = explicit && !exact ? key : key + " ";
  for (const [name, { result }] of commands) {
    if (name.startsWith(start)) matches.push(result);
    if (matches.length === (explicit ? 12 : 2)) break;
  }
  if (explicit && matches.length) return Response.json(matches);
  if (topic && !matches.some(match => match.url === topic.url)) matches.unshift(topic);
  if (!matches.length) return guides.GET(request);
  const results = await guides.search(query).catch(() => []);
  const shown = new Set(matches.map(match => match.url));
  return Response.json([...matches, ...results.filter(item => !shown.has(item.url))]);
}
