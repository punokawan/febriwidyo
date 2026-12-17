---
title: Skills, Plugins, MCP, and Projects: Which to Use When
lead: These four terms get mixed up all the time. One question tells them apart: what do you want to add to the AI?
heroAlt: A toolbox, plug, connector, and folder are arranged on blue glass tiers.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Continue to C8
nextText: When you are done, continue to C8: Workflows, loops, and AI agents: when to use each and how far.
nextBtn: Back to the first step
nextHref: #s1
---

:::quick
## Quick summary

1. A **project** is a workspace: a place for instructions, files, and chat history you use repeatedly.
2. A **skill** is a packaged set of instructions for one kind of task, like a recipe or SOP.
3. **MCP** is an open standard for connecting AI applications to outside tools and data, like a universal plug.
4. A **plugin** bundles several components (skills, tool connections, and more) so you install them together.
5. These terms change fast and can mean different things across products. Check the official documentation of the product you use (checked Dec 15, 2026).
:::

You can already write a clear prompt (C3) and check an AI answer (C4). Now AI starts to come with "add-ons": workspaces, skills, tool connections, and packages. This article helps you choose the one addition that fits your need, rather than installing all of them.

## Why these terms are confusing {#s1}

AI providers use similar words for different things, and one word can mean something else in another product. For example, the Claude Code documentation defines a plugin as a package of skills, agents, hooks, or MCP servers; other products may use the word "plugin" for something different. The safest way to understand them is one question: **what do I want to add to the AI?** Working context, a way to do a task, access to tools, or a ready-to-install package?

## Four terms, from the easiest {#s2}

### Project: a workspace

Picture a client folder. Inside are a brand guide, writing samples, and meeting notes. According to the [Claude Help Center](https://support.claude.com/en/articles/9517075-what-are-projects), a project is a self-contained workspace (in the classic version; a new beta exists, see Common mistakes) with its own chat history and knowledge base; you can upload documents, add context, and write project instructions. [OpenAI](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) describes the same idea for ChatGPT: a project keeps related chats, files, and instructions together. **The point:** no need to paste the same information into every new chat.

### Skill: a recipe for one kind of task

A skill is written instructions packaged for a particular task, for example "how to write the weekly report in the office format". Per the [Agent Skills documentation](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview), a skill packages instructions, metadata, and optional resources (scripts, templates), and Claude uses it automatically when relevant. Unlike a regular prompt, which applies to one conversation, a skill loads on demand: until it triggers, only its name and description take up context. **The point:** consistent results that do not depend on your memory.

### MCP: a plug to tools and data

The [MCP documentation](https://modelcontextprotocol.io/docs/getting-started/intro) calls it an open-source standard for connecting AI applications to external systems: data sources (such as local files and databases), tools (such as search engines and calculators), and workflows (such as specialized prompts). Its analogy is a USB-C port for AI applications. Claude, ChatGPT, and Visual Studio Code are among the clients that support it. **The point:** AI does not only talk; it can read and, if permitted, change things in other systems.

### Plugin: an add-on package

In Claude Code, a [plugin](https://code.claude.com/docs/en/plugins/overview) is a directory of skills, agents, hooks, MCP servers, or other components that is installed and loaded as one unit. Skills and MCP servers still work on their own without a plugin; a plugin helps when you want several components packaged as one unit you can install with one command. **The point:** install one package instead of assembling each piece yourself.

![Four objects: a folder, a recipe card, a plug, and a package box for project, skill, MCP, and plugin.](c7-2.webp)

## Quick table {#s3}

| You want to add | Use | What it holds | Example |
|---|---|---|---|
| Repeated context | Project | Instructions, files, chat history | A client's brand guide |
| A way to do one kind of task | Skill | Instructions, metadata, optional scripts or templates | Weekly report format |
| Access to a tool or data | MCP | A standard connection to another system | Reading a calendar or database |
| A ready-to-install bundle | Plugin | Several components in one unit (in Claude Code) | One skill plus one tool connection |

## Three real examples {#s4}

All three are illustrations, not cases from a specific user.

**Example 1: consistent complaint replies.** An online shop has an SOP: apologize, offer a tracking number, promise no compensation. The SOP becomes a skill, so every admin gets the same reply style.

**Example 2: a schedule from the calendar.** A consultant wants AI to suggest meeting times without clashes. They connect the calendar through MCP and grant read-only access. The AI can see free slots but cannot delete events.

**Example 3: one project per client.** A small agency creates one project per client with a brand guide and writing samples. A new team member can produce drafts in the right style immediately.

## Security: the part you must not skip {#s5}

Connecting AI to tools means granting access. Hold three rules:

- **Install only from sources you trust.** The Agent Skills documentation advises using skills only from trusted sources (ones you made yourself or got from Anthropic), because a malicious skill can direct Claude to call tools or run code in ways that do not match its stated purpose. For plugins, the Claude Code documentation says a plugin you install can run code with your user privileges, whatever the marketplace tier.
- **Grant the smallest permission possible.** Start with read-only if that is enough.
- **Review before approving any action that changes data.** For MCP, the full guide is [D1: Understand MCP and Limit Tool Permissions](slug:understand-mcp-and-limit-tool-permissions).

![A socket guarded by three gates in a row: trusted source, least access, and review.](c7-3.webp)

## A 30-minute exercise {#s6}

1. Take one repeated task of yours, such as replying to customer emails.
2. Write the context that is always the same: who you are, tone of voice, and what is off limits. That is the **project** content.
3. Write the fixed working steps, such as "read the complaint, apologize, offer a solution". That is the **skill** content.
4. Ask: does the AI need access to another system? If not, do not install MCP. If so, note the minimum permission needed, such as read-only.
5. Test with 3 made-up cases, then compare the result with working without the project or skill.
6. If the result is no better, go back to a regular prompt.

## Common mistakes {#s7}

- **Installing everything at once.** Per the Claude Code documentation, an enabled plugin is part of every session, and the names and descriptions of its skills enter context on every turn even when the plugin is not used. Each addition adds cost and upkeep.
- **Granting write permission when read is enough.**
- **Assuming a plugin or server is safe because it is popular.**
- **Pasting the same context repeatedly** when it could live in a project.
- **Treating terms as identical across products.** Even projects in Claude are changing: a new beta version treats a project as one conversation (checked Dec 15, 2026).

## When you do not need to install anything {#s8}

Often a good prompt already meets your need. If you run this task once a month, pasting the instructions by hand is simpler than building a skill. Add something only when the task repeats, the context stays the same, or you need access to data you cannot paste. A practical rule from the author: if you paste the same thing more than three times, save it as a project or skill.

## How to check {#s9}

- After installing something, open its permission list and make sure you understand each permission.
- Run one test task and see whether the AI uses the addition as you expect.
- Record the install date and source.
- Review monthly: if it is no longer used, turn it off or remove it.

## Key takeaways {#s10}

- Project for context, skill for method, MCP for access, plugin for bundles.
- Start from the need, not from the term.
- Grant the smallest permission and install from trusted sources.
- Rely on your product's official documentation, because the terms change.

## FAQ {#faq}

:::faq
? Which should I learn first?
Start with projects, since they are the easiest and the benefit is felt right away: you save your instructions and files once instead of pasting them into every chat. Then try skills for tasks you repeat. MCP and plugins should follow, once you understand permissions and risks.
? How is a skill different from a regular prompt?
A prompt applies to one conversation, so you paste it again each time. A skill is packaged once and loaded on demand: until it triggers, only its name and description enter context, according to the Agent Skills documentation. That keeps results consistent without filling the context window with instructions you are not using.
? Is MCP safe?
It depends on the server you install and the permissions you grant. Use servers from trusted sources, begin with read-only access, and review actions that change data before approving them. Treat every new connection as access you are handing over, and remove servers you no longer use.
? Do I need a plugin if I already have skills and MCP?
No. According to the Claude Code documentation, skills and MCP servers work on their own without a plugin. A plugin helps when you want several components bundled into one package that is easy to install or share. Without that need, installing skills and MCP servers separately is simpler.
:::

## Related articles {#rel}

- [C6: No-Code Automation: Start with One Task](slug:no-code-automation-start-with-one-task)
- [C8: Workflows, Loops, and AI Agents: When to Use Each and How Far](slug:workflows-loops-ai-agents-when-and-how-far)
- [D1: Understand MCP and Limit Tool Permissions](slug:understand-mcp-and-limit-tool-permissions)
- [A9: Limit AI Agent Permissions and Check Its Security](slug:limit-ai-agent-permissions-and-check-security)

## Sources {#src}

All official sources, read Dec 15, 2026.

- [modelcontextprotocol.io: What is the Model Context Protocol (MCP)?](https://modelcontextprotocol.io/docs/getting-started/intro)
- [Claude Platform Docs: Agent Skills](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview)
- [Claude Help Center: What are projects?](https://support.claude.com/en/articles/9517075-what-are-projects)
- [Claude Code Docs: Plugins overview](https://code.claude.com/docs/en/plugins/overview)
- [OpenAI Help Center: Projects in ChatGPT](https://help.openai.com/en/articles/10169521-projects-in-chatgpt)