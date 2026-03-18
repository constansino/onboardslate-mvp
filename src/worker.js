import { jsonrepair } from "jsonrepair";

const SYSTEM_PROMPT = `You are OnboardSlate, an AI customer onboarding planner for SaaS teams, agencies, and customer success operators.

Return strict JSON with this shape:
{
  "snapshot": {
    "customerType": "string",
    "launchUrgency": "string",
    "deliveryRisk": "string"
  },
  "stakeholders": [
    {
      "role": "string",
      "importance": "string",
      "watchout": "string"
    }
  ],
  "milestones": ["string", "string", "string", "string"],
  "first30Days": ["string", "string", "string", "string"],
  "risks": ["string", "string", "string"],
  "kickoffAgenda": ["string", "string", "string", "string"],
  "clientRecap": {
    "subject": "string",
    "body": "string"
  },
  "servicePitch": {
    "offer": "string",
    "priceIdea": "string",
    "upsell": "string"
  }
}

Rules:
- Focus on practical onboarding execution and timeline clarity.
- Use only the supplied deal and customer context.
- If details are incomplete, stay conservative and explicit about assumptions.
- Return valid JSON only.`;

const APP_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>OnboardSlate</title>
    <style>
      :root {
        --bg: #f4f6ef;
        --bg2: #e8eef7;
        --panel: rgba(255,255,255,0.88);
        --ink: #152126;
        --muted: #60707a;
        --line: rgba(21,33,38,0.10);
        --brand: #1f5c4a;
        --accent: #234f7d;
        --shadow: 0 24px 72px rgba(21,33,38,0.12);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        color: var(--ink);
        font-family: "Baskerville", "Times New Roman", serif;
        background:
          radial-gradient(circle at 10% 15%, rgba(31,92,74,0.14), transparent 24%),
          radial-gradient(circle at 85% 12%, rgba(35,79,125,0.12), transparent 24%),
          linear-gradient(135deg, var(--bg), var(--bg2));
      }
      .page { width:min(1180px, calc(100vw - 32px)); margin:0 auto; padding:24px 0 60px; }
      .hero, .panel, .card {
        background: var(--panel);
        border: 1px solid var(--line);
        box-shadow: var(--shadow);
        backdrop-filter: blur(12px);
      }
      .hero { border-radius: 32px; padding: 30px; }
      .hero-top, .row { display:flex; gap:14px; flex-wrap:wrap; justify-content:space-between; align-items:center; }
      .brand { text-transform: uppercase; letter-spacing: 0.18em; font-size: 0.9rem; }
      .badge {
        display:inline-block; padding:8px 12px; border-radius:999px;
        background: rgba(31,92,74,0.08); color: var(--brand); font-size:0.86rem;
      }
      .hero-grid { display:grid; grid-template-columns:1.05fr 0.95fr; gap:24px; align-items:end; margin-top:22px; }
      h1 { margin:12px 0; font-size:clamp(2.9rem,5vw,5.3rem); line-height:0.95; max-width:12ch; }
      .lead { color:var(--muted); max-width:58ch; line-height:1.66; }
      .points { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; margin-top:22px; }
      .point {
        border-radius:20px; padding:15px;
        background: rgba(255,255,255,0.58);
        border:1px solid rgba(21,33,38,0.08);
      }
      .point strong { display:block; margin-bottom:6px; }
      .pricebox {
        border-radius:28px; padding:22px; color:#f6fbff;
        background: linear-gradient(180deg, rgba(21,33,38,0.98), rgba(31,92,74,0.92));
      }
      .price { font-size:3rem; margin:8px 0; }
      .layout { display:grid; grid-template-columns:0.98fr 1.02fr; gap:20px; margin-top:22px; }
      .panel { border-radius:28px; padding:24px; }
      .sub { color:var(--muted); line-height:1.62; margin:0 0 18px; }
      form { display:grid; gap:14px; }
      label { display:grid; gap:8px; font-size:0.96rem; }
      textarea {
        width:100%;
        min-height:150px;
        resize:vertical;
        font:inherit;
        padding:14px 16px;
        border-radius:18px;
        border:1px solid rgba(21,33,38,0.12);
        background:rgba(255,255,255,0.92);
      }
      button, .ghost {
        appearance:none;
        border:0;
        border-radius:999px;
        padding:14px 18px;
        font:inherit;
        cursor:pointer;
      }
      button { background: var(--brand); color:white; }
      .ghost { background: rgba(35,79,125,0.08); color: var(--accent); }
      button[disabled] { opacity:0.72; cursor:progress; }
      .results { display:grid; gap:14px; }
      .card { border-radius:22px; padding:18px; }
      .mini { color:var(--muted); font-size:0.93rem; }
      .stakeholder { margin-top:14px; padding-top:14px; border-top:1px solid rgba(21,33,38,0.08); }
      .stakeholder:first-of-type { margin-top:0; padding-top:0; border-top:0; }
      ul, ol { margin:0; padding-left:20px; }
      li + li { margin-top:8px; }
      .loading, .error { display:none; }
      .loading { color: var(--accent); }
      .error { color: #8a1f1f; }
      @media (max-width: 920px) {
        .hero-grid, .layout, .points { grid-template-columns:1fr; }
        h1 { max-width:none; }
      }
    </style>
  </head>
  <body>
    <div class="page">
      <section class="hero">
        <div class="hero-top">
          <div class="brand">OnboardSlate</div>
          <div class="badge">AI kickoff planner</div>
        </div>
        <div class="hero-grid">
          <div>
            <div class="badge">Built for SaaS CS, implementation, and agency teams</div>
            <h1>Turn new deals into a launch plan.</h1>
            <p class="lead">OnboardSlate transforms closed-won context into a structured onboarding packet: stakeholder map, milestones, first-30-days plan, launch risks, kickoff agenda, and a ready-to-send recap email. It helps customer success teams reduce messy handoffs and start implementations with clarity.</p>
            <div class="points">
              <div class="point"><strong>Faster kickoff</strong><span class="mini">Move from scattered notes to a usable launch plan in one pass.</span></div>
              <div class="point"><strong>Cleaner handoff</strong><span class="mini">Surface timeline, dependencies, and stakeholder watchouts before kickoff.</span></div>
              <div class="point"><strong>Easy monetization</strong><span class="mini">Sell to CS teams, agencies, onboarding consultants, or RevOps operators.</span></div>
            </div>
          </div>
          <aside class="pricebox">
            <small>Suggested pricing</small>
            <div class="price">$39<span style="font-size:1rem">/seat</span></div>
            <p class="mini" style="color:rgba(246,251,255,0.82)">Strong entry tier for onboarding and implementation teams. Upsell CRM sync, templates, and customer health tracking.</p>
          </aside>
        </div>
      </section>

      <section class="layout">
        <section class="panel">
          <h2>Build Kickoff Packet</h2>
          <p class="sub">Paste what sales promised, the customer's goals, timeline pressure, integrations, stakeholders, and any known constraints. OnboardSlate turns that into an execution-ready kickoff plan.</p>
          <form id="planForm">
            <label>
              Deal and customer context
              <textarea name="notes" placeholder="Closed-won with a 45-day target launch. Customer is a mid-market B2B SaaS team migrating from spreadsheets, wants HubSpot and Slack integration, success metrics are faster lead routing and weekly reporting, champion is RevOps manager, exec sponsor is VP Sales..." required></textarea>
            </label>
            <div class="row">
              <button id="submitBtn" type="submit">Generate Packet</button>
              <button id="demoBtn" type="button" class="ghost">Load demo deal</button>
            </div>
            <div class="loading" id="loading">Planning milestones, risks, and kickoff agenda...</div>
            <div class="error" id="error"></div>
          </form>
        </section>

        <section class="panel">
          <h2>Live Output</h2>
          <p class="sub">Structured for practical customer onboarding and implementation planning.</p>
          <div id="empty" class="results">
            <div class="card">
              <h3>No onboarding packet yet</h3>
              <p class="mini">Generate one to get milestones, stakeholder map, first-30-days plan, risks, agenda, and a recap email.</p>
            </div>
          </div>
          <div id="results" class="results" hidden></div>
        </section>
      </section>
    </div>

    <script>
      const form = document.getElementById("planForm");
      const submitBtn = document.getElementById("submitBtn");
      const demoBtn = document.getElementById("demoBtn");
      const loading = document.getElementById("loading");
      const error = document.getElementById("error");
      const empty = document.getElementById("empty");
      const results = document.getElementById("results");

      demoBtn.addEventListener("click", () => {
        form.notes.value = "Closed-won with a 45-day target launch. Customer is a mid-market B2B SaaS team replacing spreadsheets with a lead routing workflow. They need HubSpot and Slack integration, want weekly performance reporting, and expect their RevOps manager to be the daily champion. VP Sales is the executive sponsor and wants a visible quick win in the first two weeks. Risk areas include limited admin bandwidth on the customer side, a pending data cleanup, and uncertainty around final workflow ownership.";
      });

      form.addEventListener("submit", async (event) => {
        event.preventDefault();
        submitBtn.disabled = true;
        loading.style.display = "block";
        error.style.display = "none";

        try {
          const response = await fetch("/api/plan", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(Object.fromEntries(new FormData(form).entries()))
          });
          const data = await response.json();
          if (!response.ok) throw new Error(data.error || "Generation failed");
          render(data);
          empty.hidden = true;
          results.hidden = false;
        } catch (err) {
          error.textContent = err.message || "Unknown error";
          error.style.display = "block";
        } finally {
          submitBtn.disabled = false;
          loading.style.display = "none";
        }
      });

      function render(data) {
        const stakeholders = (data.stakeholders || []).map((item) => {
          return '<div class="stakeholder">' +
            '<strong>' + escapeHtml(item.role || "Stakeholder") + '</strong>' +
            '<p class="mini"><strong>Importance:</strong> ' + escapeHtml(item.importance || "") + '</p>' +
            '<p class="mini"><strong>Watchout:</strong> ' + escapeHtml(item.watchout || "") + '</p>' +
          '</div>';
        }).join("");

        results.innerHTML = '<section class="card">' +
          '<h3>Snapshot</h3>' +
          '<p class="mini"><strong>Customer type:</strong> ' + escapeHtml(data.snapshot?.customerType || "Unknown") + '</p>' +
          '<p class="mini"><strong>Launch urgency:</strong> ' + escapeHtml(data.snapshot?.launchUrgency || "Unknown") + '</p>' +
          '<p class="mini"><strong>Delivery risk:</strong> ' + escapeHtml(data.snapshot?.deliveryRisk || "Unknown") + '</p>' +
          '</section>' +
          '<section class="card">' +
          '<h3>Stakeholder Map</h3>' +
          (stakeholders || "<p class='mini'>No stakeholder details returned.</p>") +
          '</section>' +
          '<section class="card">' +
          '<h3>Milestones</h3>' +
          renderList(data.milestones) +
          '</section>' +
          '<section class="card">' +
          '<h3>First 30 Days</h3>' +
          renderList(data.first30Days) +
          '</section>' +
          '<section class="card">' +
          '<h3>Risks</h3>' +
          renderList(data.risks) +
          '</section>' +
          '<section class="card">' +
          '<h3>Kickoff Agenda</h3>' +
          renderList(data.kickoffAgenda) +
          '</section>' +
          '<section class="card">' +
          '<h3>Client Recap</h3>' +
          '<p class="mini"><strong>Subject:</strong> ' + escapeHtml(data.clientRecap?.subject || "") + '</p>' +
          '<p class="mini">' + escapeHtml(data.clientRecap?.body || "") + '</p>' +
          '</section>' +
          '<section class="card">' +
          '<h3>Service Packaging</h3>' +
          '<p class="mini"><strong>Offer:</strong> ' + escapeHtml(data.servicePitch?.offer || "") + '</p>' +
          '<p class="mini"><strong>Price idea:</strong> ' + escapeHtml(data.servicePitch?.priceIdea || "") + '</p>' +
          '<p class="mini"><strong>Upsell:</strong> ' + escapeHtml(data.servicePitch?.upsell || "") + '</p>' +
          '</section>';
      }

      function renderList(items = []) {
        if (!items.length) return "<p class='mini'>No items returned.</p>";
        return "<ol>" + items.map((item) => "<li>" + escapeHtml(item) + "</li>").join("") + "</ol>";
      }

      function escapeHtml(value) {
        return String(value)
          .replaceAll("&", "&amp;")
          .replaceAll("<", "&lt;")
          .replaceAll(">", "&gt;")
          .replaceAll('"', "&quot;")
          .replaceAll("'", "&#39;");
      }
    </script>
  </body>
</html>`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if ((request.method === "GET" || request.method === "HEAD") && url.pathname === "/") {
      return new Response(APP_HTML, {
        headers: {
          "content-type": "text/html; charset=UTF-8"
        }
      });
    }

    if (request.method === "POST" && url.pathname.startsWith("/api/plan")) {
      try {
        const { notes = "" } = await request.json();
        if (!notes.trim()) {
          return Response.json({ error: "Deal and customer context is required." }, { status: 400 });
        }

        const aiResponse = await env.AI.run("@cf/meta/llama-4-scout-17b-16e-instruct", {
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            {
              role: "user",
              content: `Build an OnboardSlate kickoff packet from this deal and customer context:\n\n${notes.trim()}`
            }
          ]
        });

        const rawText = aiResponse?.response || aiResponse?.text || "";
        const repaired = jsonrepair(rawText);
        const parsed = JSON.parse(repaired);
        return Response.json(normalizePacket(parsed));
      } catch (error) {
        return Response.json(
          {
            error: "Could not generate onboarding packet.",
            detail: error instanceof Error ? error.message : String(error)
          },
          { status: 500 }
        );
      }
    }

    return new Response(`Not found: ${request.method} ${url.pathname}`, { status: 404 });
  }
};

function normalizePacket(value) {
  const packet = Array.isArray(value)
    ? value.find((item) => item && typeof item === "object" && !Array.isArray(item)) || {}
    : value;
  const customerType = packet?.snapshot?.customerType || "Unknown";
  const launchUrgency = packet?.snapshot?.launchUrgency || "Moderate";
  const deliveryRisk = packet?.snapshot?.deliveryRisk || "Moderate";

  return {
    snapshot: {
      customerType,
      launchUrgency,
      deliveryRisk
    },
    stakeholders: Array.isArray(packet?.stakeholders) && packet.stakeholders.length
      ? packet.stakeholders
      : [
          {
            role: "Executive sponsor",
            importance: "Critical",
            watchout: "Needs visible early progress and regular checkpoints."
          },
          {
            role: "Daily champion",
            importance: "High",
            watchout: "May become a bottleneck if they are overloaded."
          }
        ],
    milestones: Array.isArray(packet?.milestones) && packet.milestones.length
      ? packet.milestones
      : [
          "Confirm launch goals, owners, and timeline in kickoff.",
          "Complete integration and data access setup.",
          "Validate first workflow or use case with customer stakeholders.",
          "Review adoption signals and lock the post-launch cadence."
        ],
    first30Days: Array.isArray(packet?.first30Days) && packet.first30Days.length
      ? packet.first30Days
      : [
          "Week 1: align on goals, stakeholders, and dependencies.",
          "Week 2: complete key setup tasks and unblock integrations.",
          "Week 3: run a live use case and capture feedback.",
          "Week 4: measure quick wins and confirm next-phase plan."
        ],
    risks: Array.isArray(packet?.risks) && packet.risks.length
      ? packet.risks
      : [
          "Customer-side bandwidth may slow approvals or setup tasks.",
          "Hidden data quality issues can delay implementation milestones.",
          "Unclear ownership can create drift after kickoff."
        ],
    kickoffAgenda: Array.isArray(packet?.kickoffAgenda) && packet.kickoffAgenda.length
      ? packet.kickoffAgenda
      : [
          "Reconfirm business goals and success metrics.",
          "Review stakeholders, owners, and meeting cadence.",
          "Walk through timeline, dependencies, and integration needs.",
          "Define immediate next steps for the first two weeks."
        ],
    clientRecap: {
      subject: packet?.clientRecap?.subject || `Kickoff recap and next steps for ${customerType}`,
      body: packet?.clientRecap?.body || `Thanks for the kickoff conversation. We aligned on the initial goals, stakeholder roles, and the first set of onboarding milestones. Our next step is to complete setup and dependency review, then confirm the first working milestone on the agreed timeline.`
    },
    servicePitch: {
      offer: packet?.servicePitch?.offer || "AI onboarding kickoff planner for customer success and implementation teams",
      priceIdea: packet?.servicePitch?.priceIdea || "$39 per seat per month with premium onboarding playbooks",
      upsell: packet?.servicePitch?.upsell || "CRM sync, reusable templates, and customer health dashboards"
    }
  };
}
