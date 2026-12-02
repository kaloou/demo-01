// À coller dans l'éditeur du Worker (dashboard → Edit code), à la place de tout le contenu.
// Le binding D1 doit s'appeler DB.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export default {
  async fetch(request, env) {
    if (request.method === "POST") {
      const text = (await request.formData()).get("text");
      if (text) {
        // requête préparée : protège contre l'injection SQL
        await env.DB.prepare("INSERT INTO messages (text) VALUES (?)").bind(text).run();
      }
      return Response.redirect(request.url, 303);
    }

    const { results } = await env.DB.prepare(
      "SELECT text, created_at FROM messages ORDER BY id DESC"
    ).all();
    const items = results
      .map((m) => `<li>${esc(m.text)} <small>${esc(m.created_at)}</small></li>`)
      .join("");

    return new Response(
      `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
       <title>Livre d'or – Demo D1</title>
       <style>body{font:20px system-ui;max-width:40rem;margin:2rem auto;padding:0 1rem}small{color:#888}</style>
       <h1>Livre d'or</h1>
       <form method="post"><input name="text" required placeholder="Ton message"> <button>Ajouter</button></form>
       <ul>${items}</ul>`,
      { headers: { "content-type": "text/html; charset=utf-8" } }
    );
  },
};

// test