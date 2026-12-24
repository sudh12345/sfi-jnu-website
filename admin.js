/* ==========================================================================
   SFI JNU Unit — Admin Console Client
   Communicates with /api/admin/* using Bearer session tokens
   ========================================================================== */

(() => {
  "use strict";

  const TOKEN_KEY = "sfi_jnu_admin_token";
  let token = sessionStorage.getItem(TOKEN_KEY) || "";
  let currentTab = "overview";
  let membershipFilters = { status: "all", school: "all", q: "" };
  let lastUploadedUrl = "";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function esc(val) {
    return String(val ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  let toastTimer = null;
  function showToast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
  }

  async function api(path, opts = {}) {
    const headers = Object.assign({}, opts.headers || {});
    if (token) headers.Authorization = `Bearer ${token}`;
    if (opts.body && !(opts.body instanceof FormData) && !headers["Content-Type"]) {
      headers["Content-Type"] = "application/json";
    }
    const res = await fetch(path, { ...opts, headers });
    if (res.status === 401 && !path.endsWith("/login")) {
      setToken("");
      showLogin();
      throw new Error("Session expired. Please sign in again.");
    }
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      const msg = Array.isArray(errData.detail)
        ? errData.detail.map((d) => d.msg).join(" ")
        : (errData.detail || `Request failed (${res.status})`);
      throw new Error(msg);
    }
    return res;
  }

  function setToken(nextToken) {
    token = nextToken || "";
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  }

  function showLogin() {
    $("#login-screen").hidden = false;
    $("#admin-shell").hidden = true;
  }

  function showShell(username) {
    $("#login-screen").hidden = true;
    $("#admin-shell").hidden = false;
    $("#admin-user-label").textContent = username || "admin";
  }

  /* ---------------- Modal Editor ---------------- */
  const editorBackdrop = $("#editor-backdrop");
  const editorForm = $("#editor-form");

  function openEditor({ eyebrow, title, html, submitLabel = "Save Changes", onSubmit }) {
    $("#editor-eyebrow").textContent = eyebrow || "Editor";
    $("#editor-title").textContent = title || "Edit";
    editorForm.innerHTML = `${html}<div class="error-banner" id="editor-err" hidden></div>
      <div class="modal-actions">
        <button type="button" class="btn btn-outline btn-sm" id="editor-cancel">Cancel</button>
        <button type="submit" class="btn btn-primary btn-sm">${esc(submitLabel)}</button>
      </div>`;
    $("#editor-cancel").addEventListener("click", closeEditor);
    editorForm.onsubmit = async (e) => {
      e.preventDefault();
      const errEl = $("#editor-err");
      errEl.hidden = true;
      const btn = editorForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      try {
        await onSubmit(new FormData(editorForm));
        closeEditor();
      } catch (err) {
        errEl.textContent = err?.message || "Could not save changes.";
        errEl.hidden = false;
      } finally {
        btn.disabled = false;
      }
    };
    editorBackdrop.hidden = false;
  }

  function closeEditor() {
    editorBackdrop.hidden = true;
    editorForm.innerHTML = "";
  }

  $("#editor-close").addEventListener("click", closeEditor);
  editorBackdrop.addEventListener("click", (e) => {
    if (e.target === editorBackdrop) closeEditor();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !editorBackdrop.hidden) closeEditor();
  });

  /* ---------------- Tab Header Helpers ---------------- */
  function setHeader(eyebrow, titleHTML, actions = []) {
    $("#panel-eyebrow").textContent = eyebrow;
    $("#panel-title").innerHTML = titleHTML;
    const container = $("#header-actions");
    container.innerHTML = "";
    actions.forEach((act) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = act.className || "btn btn-primary btn-sm";
      btn.textContent = act.label;
      btn.addEventListener("click", act.onClick);
      container.appendChild(btn);
    });
  }

  /* ---------------- Tab: Overview ---------------- */
  async function renderOverview() {
    setHeader("Section 01 · Overview", "Movement Desk <em>Snapshot</em>", [
      { label: "Refresh", className: "btn btn-outline btn-sm", onClick: () => renderOverview() }
    ]);
    const body = $("#workspace-body");
    body.innerHTML = `<div class="empty-state">Loading snapshot…</div>`;
    const data = await (await api("/api/admin/overview")).json();

    const newCount = data.memberships.byStatus.new || 0;
    const badge = $("#badge-new");
    badge.textContent = String(newCount);
    badge.hidden = newCount === 0;

    const maxSchool = Math.max(1, ...data.memberships.bySchool.map((s) => s.count));
    const schoolBars = data.memberships.bySchool.length
      ? data.memberships.bySchool.map((s) => `
          <div class="bar-row">
            <div class="bar-meta"><span>${esc(s.school)}</span><strong>${s.count}</strong></div>
            <div class="bar-track"><div class="bar-fill" style="width:${Math.round((s.count / maxSchool) * 100)}%"></div></div>
          </div>`).join("")
      : `<div class="empty-state">No membership submissions yet.</div>`;

    const topEvents = data.rsvps.topEvents.map((ev) => `
      <tr>
        <td><strong>${esc(ev.title)}</strong><br/><span class="mono" style="font-size:0.72rem;color:var(--text-faint);">${esc(ev.organiser)} · ${esc(ev.date)}</span></td>
        <td class="mono">${ev.rsvpCount}</td>
        <td class="mono"><strong>${ev.totalCount}</strong></td>
      </tr>`).join("");

    const recentRows = data.memberships.recent.length
      ? data.memberships.recent.map((m) => `
          <tr>
            <td class="mono">${esc(m.refCode)}</td>
            <td><strong>${esc(m.fullName)}</strong><br/><span style="font-size:0.78rem;color:var(--text-faint);">${esc(m.email)}</span></td>
            <td>${esc(m.programme)} · ${esc(m.school)}</td>
            <td><span class="badge badge-${esc(m.status)}">${esc(m.status)}</span></td>
          </tr>`).join("")
      : `<tr><td colspan="4" class="empty-state">No submissions recorded yet. Submit the form on the main site to see entries here.</td></tr>`;

    body.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card is-accent">
          <span class="kpi-label">New Submissions</span>
          <span class="kpi-value">${newCount}</span>
          <span class="kpi-sub">${data.memberships.total} total received</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Live Event RSVPs</span>
          <span class="kpi-value">${data.rsvps.totalSaved}</span>
          <span class="kpi-sub">Across ${data.content.events} events</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Statements &amp; Parchas</span>
          <span class="kpi-value">${data.content.parchas}</span>
          <span class="kpi-sub">${data.content.campaigns} active campaigns</span>
        </div>
        <div class="kpi-card">
          <span class="kpi-label">Archive Plates</span>
          <span class="kpi-value">${data.content.gallery}</span>
          <span class="kpi-sub">${data.content.history} chronicle chapters</span>
        </div>
      </div>

      <div class="two-col">
        <section class="panel">
          <h3>Top Events by Interest</h3>
          <div class="table-wrap" style="border-width:1px;">
            <table>
              <thead><tr><th>Event</th><th>Live RSVPs</th><th>Total</th></tr></thead>
              <tbody>${topEvents}</tbody>
            </table>
          </div>
        </section>
        <section class="panel">
          <h3>Submissions by School</h3>
          ${schoolBars}
        </section>
      </div>

      <section class="panel">
        <h3>Latest Membership Inquiries</h3>
        <div class="table-wrap" style="border-width:1px;">
          <table>
            <thead><tr><th>Ref</th><th>Applicant</th><th>Academic</th><th>Status</th></tr></thead>
            <tbody>${recentRows}</tbody>
          </table>
        </div>
      </section>
    `;
  }

  /* ---------------- Tab: Memberships ---------------- */
  async function renderMemberships() {
    setHeader("Section 02 · Membership Desk", "Membership <em>Submissions</em>", [
      {
        label: "Export CSV ↓",
        className: "btn btn-outline btn-sm",
        onClick: async () => {
          try {
            const res = await api("/api/admin/memberships/export.csv");
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "sfi-jnu-memberships.csv";
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
            showToast("CSV exported.");
          } catch (err) {
            showToast(err.message);
          }
        }
      }
    ]);

    const qs = new URLSearchParams();
    if (membershipFilters.status !== "all") qs.set("status", membershipFilters.status);
    if (membershipFilters.school !== "all") qs.set("school", membershipFilters.school);
    if (membershipFilters.q.trim()) qs.set("q", membershipFilters.q.trim());

    const items = await (await api(`/api/admin/memberships?${qs.toString()}`)).json();

    const rowsHTML = items.length
      ? items.map((m) => `
          <tr>
            <td class="mono" style="white-space:nowrap;">${esc(m.refCode)}<br/><span style="font-size:0.7rem;color:var(--text-faint);">${esc((m.createdAt || "").slice(0, 10))}</span></td>
            <td><strong>${esc(m.fullName)}</strong><br/><span style="font-size:0.8rem;color:var(--text-muted);">${esc(m.email)}</span>${m.phone ? `<br/><span class="mono" style="font-size:0.75rem;">${esc(m.phone)}</span>` : ""}</td>
            <td>${esc(m.programme)}<br/><span class="mono" style="font-size:0.75rem;color:var(--text-muted);">${esc(m.school)}</span></td>
            <td>${esc((m.interests || []).join(", "))}${m.message ? `<br/><em style="font-size:0.78rem;color:var(--text-faint);">"${esc(m.message.slice(0, 90))}"</em>` : ""}</td>
            <td><span class="badge badge-${esc(m.status)}">${esc(m.status)}</span></td>
            <td>
              <div class="row-actions">
                <button class="btn btn-outline btn-sm" data-edit-member="${m.id}">Review</button>
                <button class="btn btn-danger btn-sm" data-del-member="${m.id}">Delete</button>
              </div>
            </td>
          </tr>`).join("")
      : `<tr><td colspan="6" class="empty-state">No matching submissions found.</td></tr>`;

    $("#workspace-body").innerHTML = `
      <div class="toolbar">
        <div class="toolbar-group">
          <input type="search" id="m-search" placeholder="Search name, email, ref…" value="${esc(membershipFilters.q)}" />
          <select id="m-status">
            ${["all", "new", "contacted", "approved", "archived"].map((s) => `<option value="${s}" ${membershipFilters.status === s ? "selected" : ""}>${s === "all" ? "All Statuses" : s.toUpperCase()}</option>`).join("")}
          </select>
        </div>
        <span class="mono" style="font-size:0.76rem;color:var(--text-muted);">${items.length} record(s)</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Ref / Date</th><th>Applicant</th><th>School / Prog</th><th>Interests &amp; Note</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>${rowsHTML}</tbody>
        </table>
      </div>
    `;

    $("#m-status").addEventListener("change", (e) => {
      membershipFilters.status = e.target.value;
      renderMemberships();
    });
    let searchT;
    $("#m-search").addEventListener("input", (e) => {
      clearTimeout(searchT);
      membershipFilters.q = e.target.value;
      searchT = setTimeout(renderMemberships, 260);
    });

    $$("[data-edit-member]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const m = items.find((x) => x.id === Number(btn.dataset.editMember));
        openEditor({
          eyebrow: `${m.refCode} · Membership Review`,
          title: m.fullName,
          html: `
            <p style="margin-top:0;font-size:0.88rem;color:var(--text-muted);">${esc(m.email)} · ${esc(m.programme)} · ${esc(m.school)}</p>
            ${m.message ? `<p style="padding:0.7rem;background:var(--paper-100);border-left:3px solid var(--crimson);font-size:0.88rem;">${esc(m.message)}</p>` : ""}
            <div class="field">
              <label>Status</label>
              <select name="status">
                ${["new", "contacted", "approved", "archived"].map((s) => `<option value="${s}" ${m.status === s ? "selected" : ""}>${s.toUpperCase()}</option>`).join("")}
              </select>
            </div>
            <div class="field">
              <label>Internal Admin Notes</label>
              <textarea name="admin_notes" placeholder="Follow-up notes, hostel contact, etc.">${esc(m.adminNotes)}</textarea>
            </div>`,
          submitLabel: "Update Record",
          onSubmit: async (fd) => {
            await api(`/api/admin/memberships/${m.id}`, {
              method: "PATCH",
              body: JSON.stringify({ status: fd.get("status"), admin_notes: fd.get("admin_notes") })
            });
            showToast(`Updated ${m.refCode}.`);
            renderMemberships();
          }
        });
      });
    });

    $$("[data-del-member]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = Number(btn.dataset.delMember);
        if (!confirm("Delete this membership submission permanently?")) return;
        await api(`/api/admin/memberships/${id}`, { method: "DELETE" });
        showToast("Submission deleted.");
        renderMemberships();
      });
    });
  }

  /* ---------------- Tab: Events ---------------- */
  async function renderEventsTab() {
    setHeader("Section 03 · Campus Calendar", "Events &amp; <em>RSVPs</em>", [
      { label: "+ Add Event", onClick: () => openEventEditor(null) }
    ]);
    const events = await (await api("/api/events")).json();

    const rows = events.map((ev) => `
      <tr>
        <td class="mono" style="white-space:nowrap;"><strong>${esc(ev.day)} ${esc(ev.month)}</strong><br/>${ev.year}</td>
        <td><strong>${esc(ev.title)}</strong><br/><span style="font-size:0.78rem;color:var(--text-muted);">${esc(ev.venue)}</span></td>
        <td class="mono">${esc(ev.organiser)}</td>
        <td class="mono">${ev.baseCount} + <strong>${ev.rsvpCount}</strong> = ${ev.totalCount}</td>
        <td>
          <div class="row-actions">
            <button class="btn btn-outline btn-sm" data-edit-ev="${esc(ev.id)}">Edit</button>
            <button class="btn btn-danger btn-sm" data-del-ev="${esc(ev.id)}">Delete</button>
          </div>
        </td>
      </tr>`).join("");

    $("#workspace-body").innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Title &amp; Venue</th><th>Organiser</th><th>Base + Live = Total</th><th>Actions</th></tr></thead>
          <tbody>${rows || `<tr><td colspan="5" class="empty-state">No events found.</td></tr>`}</tbody>
        </table>
      </div>
    `;

    $$("[data-edit-ev]").forEach((b) => {
      b.addEventListener("click", () => {
        const ev = events.find((x) => x.id === b.dataset.editEv);
        openEventEditor(ev);
      });
    });
    $$("[data-del-ev]").forEach((b) => {
      b.addEventListener("click", async () => {
        if (!confirm(`Delete event "${b.dataset.delEv}" and its RSVPs?`)) return;
        await api(`/api/admin/events/${encodeURIComponent(b.dataset.delEv)}`, { method: "DELETE" });
        showToast("Event deleted.");
        renderEventsTab();
      });
    });
  }

  function openEventEditor(ev) {
    const isNew = !ev;
    openEditor({
      eyebrow: isNew ? "Create Event" : `Edit Event · ${ev.id}`,
      title: isNew ? "New Campus Event" : ev.title,
      html: `
        <div class="field-row-2">
          <div class="field"><label>Slug ID</label><input name="id" required value="${esc(ev?.id || "")}" ${isNew ? "" : "readonly"} placeholder="ev-public-meeting-jan" /></div>
          <div class="field"><label>Organiser</label><select name="organiser">${["SFI", "JNUSU", "RoSC", "Dastak"].map((o) => `<option ${ev?.organiser === o ? "selected" : ""}>${o}</option>`).join("")}</select></div>
        </div>
        <div class="field"><label>Title</label><input name="title" required value="${esc(ev?.title || "")}" /></div>
        <div class="field-row-2">
          <div class="field"><label>Type Label</label><input name="type" required value="${esc(ev?.type || "SFI JNU · Public Meeting")}" /></div>
          <div class="field"><label>Venue &amp; Time</label><input name="venue" required value="${esc(ev?.venue || "")}" placeholder="Teflas, JNU · 5:00 PM" /></div>
        </div>
        <div class="field-row-2">
          <div class="field"><label>Day / Month / Year</label>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:0.4rem;">
              <input name="day" required value="${esc(ev?.day || "15")}" placeholder="15" />
              <input name="month" required value="${esc(ev?.month || "Jan")}" placeholder="Jan" />
              <input name="year" type="number" required value="${ev?.year || 2027}" />
            </div>
          </div>
          <div class="field"><label>Base Interested Count</label><input name="baseCount" type="number" min="0" value="${ev?.baseCount ?? 0}" /></div>
        </div>
        <div class="field-row-2">
          <div class="field"><label>ICS Start (YYYYMMDDTHHMMSS)</label><input name="isoDate" required value="${esc(ev?.isoDate || "20270115T170000")}" /></div>
          <div class="field"><label>ICS End (YYYYMMDDTHHMMSS)</label><input name="isoEnd" required value="${esc(ev?.isoEnd || "20270115T190000")}" /></div>
        </div>
        <div class="field"><label>Description</label><textarea name="description" required>${esc(ev?.description || "")}</textarea></div>
      `,
      submitLabel: isNew ? "Create Event" : "Save Event",
      onSubmit: async (fd) => {
        const payload = {
          id: fd.get("id").trim().toLowerCase(),
          organiser: fd.get("organiser"),
          day: fd.get("day"),
          month: fd.get("month"),
          year: Number(fd.get("year")),
          isoDate: fd.get("isoDate"),
          isoEnd: fd.get("isoEnd"),
          type: fd.get("type"),
          title: fd.get("title"),
          venue: fd.get("venue"),
          description: fd.get("description"),
          baseCount: Number(fd.get("baseCount") || 0),
          sort_order: ev?.sort_order ?? 0
        };
        await api(isNew ? "/api/admin/events" : `/api/admin/events/${encodeURIComponent(ev.id)}`, {
          method: isNew ? "POST" : "PUT",
          body: JSON.stringify(payload)
        });
        showToast(isNew ? "Event created." : "Event updated.");
        renderEventsTab();
      }
    });
  }

  /* ---------------- Tab: Statements & Parchas ---------------- */
  async function renderParchasTab() {
    setHeader("Section 04 · Reading Room", "Statements &amp; <em>Parchas</em>", [
      { label: "+ Add Statement", onClick: () => openParchaEditor(null) }
    ]);
    const items = await (await api("/api/parchas")).json();

    const rows = items.map((p) => `
      <tr>
        <td class="mono" style="white-space:nowrap;">${esc(p.date)}<br/><span style="font-size:0.7rem;color:var(--crimson);">${esc(p.topic)}</span></td>
        <td><strong>${esc(p.title)}</strong><br/><span style="font-size:0.8rem;color:var(--text-muted);">${esc(p.summary)}</span></td>
        <td>
          <div class="row-actions">
            <button class="btn btn-outline btn-sm" data-edit-p="${esc(p.id)}">Edit</button>
            <button class="btn btn-danger btn-sm" data-del-p="${esc(p.id)}">Delete</button>
          </div>
        </td>
      </tr>`).join("");

    $("#workspace-body").innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>Date / Topic</th><th>Title &amp; Summary</th><th>Actions</th></tr></thead>
          <tbody>${rows || `<tr><td colspan="3" class="empty-state">No statements found.</td></tr>`}</tbody>
        </table>
      </div>
    `;

    $$("[data-edit-p]").forEach((b) => {
      b.addEventListener("click", () => openParchaEditor(items.find((x) => x.id === b.dataset.editP)));
    });
    $$("[data-del-p]").forEach((b) => {
      b.addEventListener("click", async () => {
        if (!confirm(`Delete statement "${b.dataset.delP}"?`)) return;
        await api(`/api/admin/parchas/${encodeURIComponent(b.dataset.delP)}`, { method: "DELETE" });
        showToast("Statement deleted.");
        renderParchasTab();
      });
    });
  }

  function openParchaEditor(p) {
    const isNew = !p;
    openEditor({
      eyebrow: isNew ? "Create Statement" : `Edit Statement · ${p.id}`,
      title: isNew ? "New Statement / Parcha" : p.title,
      html: `
        <div class="field-row-2">
          <div class="field"><label>Slug ID</label><input name="id" required value="${esc(p?.id || "")}" ${isNew ? "" : "readonly"} placeholder="st-jan-statement" /></div>
          <div class="field"><label>Topic</label><select name="topic">${["Statement", "Education", "Primer"].map((t) => `<option ${p?.topic === t ? "selected" : ""}>${t}</option>`).join("")}</select></div>
        </div>
        <div class="field-row-2">
          <div class="field"><label>Date Label</label><input name="date" required value="${esc(p?.date || "")}" placeholder="15 Jan 2027" /></div>
          <div class="field"><label>Image Path (optional)</label><input name="imageSrc" value="${esc(p?.imageSrc || "")}" placeholder="assets/post-statement.jpg" /></div>
        </div>
        <div class="field"><label>Title</label><input name="title" required value="${esc(p?.title || "")}" /></div>
        <div class="field"><label>Summary</label><textarea name="summary" required>${esc(p?.summary || "")}</textarea></div>
        <div class="field"><label>Body Paragraphs (separate with blank line)</label><textarea name="body" required style="min-height:130px;">${esc((p?.body || []).join("\n\n"))}</textarea></div>
        <div class="field-row-2">
          <div class="field"><label>External URL (optional)</label><input name="externalUrl" value="${esc(p?.externalUrl || "")}" /></div>
          <div class="field"><label>External Link Label (optional)</label><input name="externalLabel" value="${esc(p?.externalLabel || "")}" /></div>
        </div>
      `,
      submitLabel: isNew ? "Publish Statement" : "Save Statement",
      onSubmit: async (fd) => {
        const bodyParagraphs = String(fd.get("body") || "").split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
        const payload = {
          id: fd.get("id").trim().toLowerCase(),
          date: fd.get("date"),
          topic: fd.get("topic"),
          title: fd.get("title"),
          summary: fd.get("summary"),
          imageSrc: fd.get("imageSrc") || null,
          body: bodyParagraphs.length ? bodyParagraphs : [fd.get("summary")],
          externalUrl: fd.get("externalUrl") || null,
          externalLabel: fd.get("externalLabel") || null,
          sort_order: p?.sort_order ?? 0
        };
        await api(isNew ? "/api/admin/parchas" : `/api/admin/parchas/${encodeURIComponent(p.id)}`, {
          method: isNew ? "POST" : "PUT",
          body: JSON.stringify(payload)
        });
        showToast(isNew ? "Statement published." : "Statement updated.");
        renderParchasTab();
      }
    });
  }

  /* ---------------- Tab: Gallery ---------------- */
  async function renderGalleryTab() {
    setHeader("Section 05 · Media Archive", "The Poster <em>Wall</em>", [
      { label: "+ Add Plate", onClick: () => openGalleryEditor(null) }
    ]);
    const items = await (await api("/api/gallery")).json();

    const cards = items.map((g) => `
      <article class="g-card">
        <div class="g-card-img"><img src="${esc(g.src)}" alt="${esc(g.title)}" loading="lazy" /></div>
        <div class="g-card-body">
          <span class="mono" style="font-size:0.65rem;color:var(--crimson);text-transform:uppercase;">${esc(g.category)} · ${esc(g.tag)}</span>
          <h4>${esc(g.title)}</h4>
          <p>${esc(g.caption)}</p>
        </div>
        <div class="g-card-foot">
          <button class="btn btn-outline btn-sm" data-edit-g="${g.id}">Edit</button>
          <button class="btn btn-danger btn-sm" data-del-g="${g.id}">Delete</button>
        </div>
      </article>`).join("");

    $("#workspace-body").innerHTML = `
      <div class="upload-strip">
        <strong class="mono" style="font-size:0.75rem;text-transform:uppercase;">Upload Image (max 5 MB):</strong>
        <input type="file" id="upload-file" accept=".jpg,.jpeg,.png,.webp,.gif" />
        <button type="button" class="btn btn-primary btn-sm" id="upload-btn">Upload</button>
        ${lastUploadedUrl ? `<code>${esc(lastUploadedUrl)}</code>` : ""}
      </div>
      <div class="gallery-admin-grid">${cards}</div>
    `;

    $("#upload-btn").addEventListener("click", async () => {
      const input = $("#upload-file");
      if (!input.files?.length) {
        showToast("Choose an image file first.");
        return;
      }
      const fd = new FormData();
      fd.append("file", input.files[0]);
      try {
        const res = await (await api("/api/admin/uploads", { method: "POST", body: fd })).json();
        lastUploadedUrl = res.url;
        showToast(`Uploaded: ${res.url}`);
        openGalleryEditor({ src: res.url, category: "posters", tag: "Upload", title: "", caption: "" });
      } catch (err) {
        showToast(err.message);
      }
    });

    $$("[data-edit-g]").forEach((b) => {
      b.addEventListener("click", () => openGalleryEditor(items.find((x) => x.id === Number(b.dataset.editG))));
    });
    $$("[data-del-g]").forEach((b) => {
      b.addEventListener("click", async () => {
        if (!confirm("Remove this plate from the poster wall?")) return;
        await api(`/api/admin/gallery/${b.dataset.delG}`, { method: "DELETE" });
        showToast("Plate removed.");
        renderGalleryTab();
      });
    });
  }

  function openGalleryEditor(g) {
    const isNew = !g?.id;
    openEditor({
      eyebrow: isNew ? "Add Plate" : `Edit Plate #${g.id}`,
      title: isNew ? "New Gallery Plate" : g.title,
      html: `
        <div class="field"><label>Image Path / URL</label><input name="src" required value="${esc(g?.src || "")}" placeholder="assets/post-join.jpg or uploads/..." /></div>
        <div class="field-row-2">
          <div class="field"><label>Category</label><select name="category">${["marches", "events", "statements", "posters"].map((c) => `<option ${g?.category === c ? "selected" : ""}>${c}</option>`).join("")}</select></div>
          <div class="field"><label>Tag</label><input name="tag" required value="${esc(g?.tag || "")}" placeholder="March · 15 Jan" /></div>
        </div>
        <div class="field"><label>Title</label><input name="title" required value="${esc(g?.title || "")}" /></div>
        <div class="field"><label>Caption</label><textarea name="caption" required>${esc(g?.caption || "")}</textarea></div>
        <div class="field-row-2">
          <div class="field"><label>Source URL (optional)</label><input name="url" value="${esc(g?.url || "")}" /></div>
          <div class="field"><label>Link Label (optional)</label><input name="linkLabel" value="${esc(g?.linkLabel || "")}" /></div>
        </div>
      `,
      submitLabel: isNew ? "Add Plate" : "Save Plate",
      onSubmit: async (fd) => {
        const payload = {
          src: fd.get("src"),
          category: fd.get("category"),
          tag: fd.get("tag"),
          title: fd.get("title"),
          caption: fd.get("caption"),
          url: fd.get("url") || null,
          linkLabel: fd.get("linkLabel") || null,
          sort_order: g?.sort_order ?? 0
        };
        await api(isNew ? "/api/admin/gallery" : `/api/admin/gallery/${g.id}`, {
          method: isNew ? "POST" : "PUT",
          body: JSON.stringify(payload)
        });
        showToast(isNew ? "Plate added." : "Plate updated.");
        renderGalleryTab();
      }
    });
  }

  /* ---------------- Tab: Campaigns ---------------- */
  async function renderCampaignsTab() {
    setHeader("Section 06 · Active Agenda", "Campaigns &amp; <em>Demands</em>", [
      { label: "+ Add Campaign", onClick: () => openCampaignEditor(null) }
    ]);
    const items = await (await api("/api/campaigns")).json();

    const rows = items.map((c) => `
      <tr>
        <td class="mono">${esc(c.index)}</td>
        <td><strong>${esc(c.title)}</strong><br/><span style="font-size:0.8rem;color:var(--text-muted);">${esc(c.summary)}</span></td>
        <td class="mono">${esc(c.categoryLabel)}</td>
        <td class="mono">${(c.details || []).length} demands</td>
        <td>
          <div class="row-actions">
            <button class="btn btn-outline btn-sm" data-edit-c="${esc(c.id)}">Edit</button>
            <button class="btn btn-danger btn-sm" data-del-c="${esc(c.id)}">Delete</button>
          </div>
        </td>
      </tr>`).join("");

    $("#workspace-body").innerHTML = `
      <div class="table-wrap">
        <table>
          <thead><tr><th>#</th><th>Campaign</th><th>Category</th><th>Demands</th><th>Actions</th></tr></thead>
          <tbody>${rows || `<tr><td colspan="5" class="empty-state">No campaigns found.</td></tr>`}</tbody>
        </table>
      </div>
    `;

    $$("[data-edit-c]").forEach((b) => b.addEventListener("click", () => openCampaignEditor(items.find((x) => x.id === b.dataset.editC))));
    $$("[data-del-c]").forEach((b) => b.addEventListener("click", async () => {
      if (!confirm(`Delete campaign "${b.dataset.delC}"?`)) return;
      await api(`/api/admin/campaigns/${encodeURIComponent(b.dataset.delC)}`, { method: "DELETE" });
      showToast("Campaign deleted.");
      renderCampaignsTab();
    }));
  }

  function openCampaignEditor(c) {
    const isNew = !c;
    openEditor({
      eyebrow: isNew ? "Create Campaign" : `Edit Campaign · ${c.id}`,
      title: isNew ? "New Campaign" : c.title,
      html: `
        <div class="field-row-2">
          <div class="field"><label>Slug ID</label><input name="id" required value="${esc(c?.id || "")}" ${isNew ? "" : "readonly"} /></div>
          <div class="field"><label>Display #</label><input name="index" required value="${esc(c?.index || "07")}" /></div>
        </div>
        <div class="field-row-2">
          <div class="field"><label>Category Key</label><select name="category">${["welfare", "academics", "justice", "culture"].map((k) => `<option ${c?.category === k ? "selected" : ""}>${k}</option>`).join("")}</select></div>
          <div class="field"><label>Category Label</label><input name="categoryLabel" required value="${esc(c?.categoryLabel || "Welfare")}" /></div>
        </div>
        <div class="field"><label>Title</label><input name="title" required value="${esc(c?.title || "")}" /></div>
        <div class="field"><label>Thumbnail Path</label><input name="thumb" required value="${esc(c?.thumb || "assets/fb-campus-rally.jpg")}" /></div>
        <div class="field"><label>Summary</label><textarea name="summary" required>${esc(c?.summary || "")}</textarea></div>
        <div class="field"><label>Core Demands (one per line)</label><textarea name="details" required style="min-height:110px;">${esc((c?.details || []).join("\n"))}</textarea></div>
      `,
      submitLabel: isNew ? "Create Campaign" : "Save Campaign",
      onSubmit: async (fd) => {
        const payload = {
          id: fd.get("id").trim().toLowerCase(),
          index: fd.get("index"),
          category: fd.get("category"),
          categoryLabel: fd.get("categoryLabel"),
          thumb: fd.get("thumb"),
          title: fd.get("title"),
          summary: fd.get("summary"),
          details: String(fd.get("details") || "").split("\n").map((s) => s.trim()).filter(Boolean),
          sort_order: c?.sort_order ?? 0
        };
        await api(isNew ? "/api/admin/campaigns" : `/api/admin/campaigns/${encodeURIComponent(c.id)}`, {
          method: isNew ? "POST" : "PUT",
          body: JSON.stringify(payload)
        });
        showToast(isNew ? "Campaign created." : "Campaign updated.");
        renderCampaignsTab();
      }
    });
  }

  /* ---------------- Tab: Settings ---------------- */
  async function renderSettingsTab() {
    setHeader("Section 07 · Administration", "Security &amp; <em>Settings</em>");
    const settings = await (await api("/api/admin/settings")).json();
    const field = (key, label, type = "text", full = false) =>
      `<div class="field" ${full ? 'style="grid-column:1/-1"' : ""}><label for="site-${key}">${esc(label)}</label><input id="site-${key}" name="${key}" type="${type}" value="${esc(settings[key] || "")}" required /></div>`;

    $("#workspace-body").innerHTML = `
      <div class="panel-grid">
        <div class="panel">
          <h3>Public Unit Details</h3>
          <p class="muted">These values update the website contact desk, footer, and membership links.</p>
          <form id="site-settings-form" class="editor-grid">
            ${field("unitName", "Unit Name", "text", true)}
            ${field("presidentName", "President Name")}
            ${field("presidentPhone", "President Phone")}
            ${field("secretaryName", "Secretary Name")}
            ${field("secretaryPhone", "Secretary Phone")}
            ${field("email", "Official Email", "email", true)}
            ${field("address", "Campus Address", "text", true)}
            ${field("membershipUrl", "Membership Form URL", "url", true)}
            ${field("instagramUrl", "SFI Instagram URL", "url", true)}
            ${field("facebookUrl", "SFI Facebook URL", "url", true)}
            ${field("xUrl", "SFI X URL", "url", true)}
            ${field("youtubeUrl", "SFI YouTube URL", "url", true)}
            ${field("whatsappUrl", "SFI WhatsApp URL", "url", true)}
            ${field("roscUrl", "RoSC URL", "url", true)}
            ${field("dastakUrl", "Dastak URL", "url", true)}
            ${field("nationalUrl", "SFI National URL", "url", true)}
            ${field("emblemSrc", "SFI Emblem Image Path", "text", true)}
            ${field("roscLogoSrc", "RoSC Logo Path", "text", true)}
            ${field("dastakLogoSrc", "Dastak Logo Path", "text", true)}
            ${field("bannerSrc", "Banner/Shared Media Path", "text", true)}
            <div class="error-banner" id="site-settings-err" style="grid-column:1/-1" hidden></div>
            <button class="btn btn-primary btn-sm" type="submit" style="grid-column:1/-1">Save Public Details</button>
          </form>
        </div>
        <div class="panel" style="max-width:520px;">
          <h3>Change Admin Password</h3>
          <form id="pw-form">
            <div class="field">
              <label for="cur-pw">Current Password</label>
              <input id="cur-pw" name="current_password" type="password" required />
            </div>
            <div class="field">
              <label for="new-pw">New Password (min 12 chars)</label>
              <input id="new-pw" name="new_password" type="password" minlength="12" required />
            </div>
            <div class="error-banner" id="pw-err" hidden></div>
            <button class="btn btn-primary btn-sm" type="submit">Update Password</button>
          </form>
        </div>
      </div>
    `;
    $("#site-settings-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = $("#site-settings-err");
      errEl.hidden = true;
      const fd = new FormData(e.target);
      const payload = {};
      fd.forEach((value, key) => { payload[key] = String(value).trim(); });
      try {
        await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(payload) });
        showToast("Public unit details updated.");
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
      }
    });
    $("#pw-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = $("#pw-err");
      errEl.hidden = true;
      const fd = new FormData(e.target);
      try {
        const res = await (await api("/api/admin/change-password", {
          method: "POST",
          body: JSON.stringify({
            current_password: fd.get("current_password"),
            new_password: fd.get("new_password")
          })
        })).json();
        setToken(res.token);
        e.target.reset();
        showToast("Password updated and sessions rotated.");
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
      }
    });
  }

  /* ---------------- Router ---------------- */
  const TAB_RENDERERS = {
    overview: renderOverview,
    memberships: renderMemberships,
    events: renderEventsTab,
    parchas: renderParchasTab,
    gallery: renderGalleryTab,
    campaigns: renderCampaignsTab,
    settings: renderSettingsTab
  };

  function switchTab(tab) {
    currentTab = TAB_RENDERERS[tab] ? tab : "overview";
    $$(".sidebar-nav .nav-item").forEach((b) => {
      b.classList.toggle("is-active", b.dataset.tab === currentTab);
    });
    TAB_RENDERERS[currentTab]().catch((err) => {
      $("#workspace-body").innerHTML = `<div class="error-banner">${esc(err.message)}</div>`;
    });
  }

  $$(".sidebar-nav .nav-item").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  $("#login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = $("#login-error");
    errEl.hidden = true;
    const btn = $("#login-submit");
    btn.disabled = true;
    try {
      const res = await (await api("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({
          username: $("#login-username").value.trim(),
          password: $("#login-password").value
        })
      })).json();
      setToken(res.token);
      showShell(res.user.username);
      switchTab("overview");
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  $("#logout-btn").addEventListener("click", async () => {
    try { await api("/api/admin/logout", { method: "POST" }); } catch {}
    setToken("");
    showLogin();
    showToast("Signed out.");
  });

  /* ---------------- Boot ---------------- */
  (async () => {
    if (!token) {
      showLogin();
      return;
    }
    try {
      const me = await (await api("/api/admin/me")).json();
      showShell(me.username);
      switchTab(currentTab);
    } catch {
      setToken("");
      showLogin();
    }
  })();
})();
