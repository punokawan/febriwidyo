---
title: Safe Read-Only MCP Server to Query Local Sales Reports in SQLite
lead: Build a read-only MCP server for asking questions about sales reports in a local SQLite database, in read-only mode and with no free-form SQL.
heroAlt: A coral mini server with a gold padlock sends data one way through a coral glass tube to a rising bar chart, with a small robot reading a folder and an eye-shaped tile in front.
ctaKicker: // Summary
ctaTitle: Want the short version?
ctaText: Read the quick summary and FAQ on this page.
ctaBtn: Open the FAQ
ctaHref: #faq
nextTitle: Series K complete
nextText: You have covered ten practical recipes. Start again from K1 if you want to try another.
nextBtn: Back to K1
nextHref: slug:usulan-k1
---

:::quick
## Quick summary

1. Open the database in read-only mode, and offer a few fixed tools instead of a free SQL field.
2. Use the MCP v2 SDK: the @modelcontextprotocol/server package (TypeScript) or the MCPServer class (Python).
3. Parameters from the model always go through bound parameters, never pasted into the SQL text.
:::

An MCP server gives a model access to your data. So design it as narrow as possible: read-only, limited tools, no free-form SQL. The SDK version numbers below were checked on Dec 20, 2026 and change quickly, so check the official README before you set up.

## The MCP v2 SDK {#s1}

According to the typescript-sdk README (checked Dec 20, 2026), the main branch is v2, a stable release, with the packages @modelcontextprotocol/server and @modelcontextprotocol/client, following the MCP specification 2026-07-28. v2 was released on Jul 27, 2026, and the latest release checked is v2.6.0 (Dec 17, 2026). Version v1.x (package @modelcontextprotocol/sdk) keeps receiving security fixes for at least six months after v2.

For Python, the latest SDK release checked is v2.4.0 (Dec 18, 2026), which uses the MCPServer class (from mcp.server import MCPServer) and is installed with uv add "mcp[cli]".

![Two small porcelain boxes labeled Client and Server connected by one glass pipe, with a small gold arrow above the pipe pointing to the Server.](resep10-2.webp)

## Read-only and no free-form SQL {#s2}

Open SQLite in read-only mode. An example in Python:

```python
import sqlite3
conn = sqlite3.connect("file:sales.db?mode=ro", uri=True)
total = conn.execute(
    "SELECT SUM(amount) FROM sales WHERE month = ?", (month,)
).fetchone()[0]
```

Then offer a few fixed tools, for example "total sales per month" and "top five products", each with a query you wrote yourself. The model only picks a tool and fills in parameters. It does not write SQL. Parameters always go through the question mark (?), never concatenated into the text.

![A mini server labeled Read-only with a gold padlock, two tool cards labeled Fixed tools, and one crossed-out card labeled No free SQL.](resep10-3.webp)

## How to check your server {#s3}

1. Try to write to the database through the server connection and make sure it fails.
2. Send a parameter containing quotes or an SQL command, then make sure it is treated as plain text.
3. Make sure no tool accepts raw SQL.
4. Check the SDK version against the official README.

![An arched server door labeled Server: a Write card is refused at the gate with a cross labeled Blocked, while a Read card passes with a checkmark labeled OK.](resep10-4.webp)

## Notes that change the decision {#s4}

- SDK versions change fast. Check the README before you set up.
- Sales data can be confidential. Limit the columns each tool exposes.

## Sources and attribution {#s5}

Official documentation (checked Dec 20, 2026).

- [github.com/modelcontextprotocol/typescript-sdk](https://github.com/modelcontextprotocol/typescript-sdk)
- [github.com/modelcontextprotocol/python-sdk](https://github.com/modelcontextprotocol/python-sdk)
- [SQLite: URI and modes](https://www.sqlite.org/uri.html)
- [Python: sqlite3 module documentation](https://docs.python.org/3/library/sqlite3.html)

## FAQ {#faq}

:::faq
? Which package do I use for a TypeScript MCP server?
Use @modelcontextprotocol/server on SDK v2, and @modelcontextprotocol/client for the client side. The older @modelcontextprotocol/sdk package is v1.x, which still receives security fixes for at least six months after v2 (checked Dec 20, 2026).
? Why not give the model free-form SQL access?
Free-form SQL opens the risk of reading tables that are not needed and draining resources. With fixed tools, the model only picks a tool and fills in parameters, so its room to act is narrow and easy for you to review.
? How do I make sure the database cannot be changed?
Open it in read-only mode, for example the URI file:sales.db?mode=ro, then try to write and make sure it fails. Also give the system account that runs the server read-only permission on the database file.
? What is the risk of pasting parameters into SQL text?
It opens an SQL injection hole. Always use bound parameters with a question mark, so values from the model are treated as data, not as part of the SQL command.
:::
